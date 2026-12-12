'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const envBeforeImport = { ...process.env };
const { load, shortServiceName, toMap } = require('@swarm-deploy/downward');
const envAfterImport = { ...process.env };

const fullEnv = Object.freeze({
  SWARM_STACK_NAME: 'billing',
  SWARM_SERVICE_ID: 'service-id',
  SWARM_SERVICE_NAME: 'billing_api',
  SWARM_TASK_ID: 'task-id',
  SWARM_TASK_NAME: 'billing_api.2.task-id',
  SWARM_TASK_SLOT: '2',
  SWARM_NODE_ID: 'node-id',
  SWARM_NODE_NAME: 'worker-02',
});

test('load and toMap preserve all eight Swarm values with their expected types', () => {
  const info = load(Object.freeze({ ...fullEnv, UNRELATED: 'synthetic-control' }));
  assert.deepEqual(info, {
    stack: { name: 'billing' },
    service: { id: 'service-id', name: 'billing_api' },
    task: { id: 'task-id', name: 'billing_api.2.task-id', slot: 2 },
    node: { id: 'node-id', name: 'worker-02' },
  });
  assert.deepEqual(toMap(info), {
    SWARM_STACK_NAME: 'billing',
    SWARM_SERVICE_ID: 'service-id',
    SWARM_SERVICE_NAME: 'billing_api',
    SWARM_TASK_ID: 'task-id',
    SWARM_TASK_NAME: 'billing_api.2.task-id',
    SWARM_TASK_SLOT: 2,
    SWARM_NODE_ID: 'node-id',
    SWARM_NODE_NAME: 'worker-02',
  });
  assert.equal(shortServiceName(info.stack.name, info.service.name), 'api');
});

test('empty and partial environments return the same shape', () => {
  assert.deepEqual(load({}), {
    stack: { name: '' },
    service: { id: '', name: '' },
    task: { id: '', name: '', slot: null },
    node: { id: '', name: '' },
  });
  const partial = load({ SWARM_NODE_NAME: 'worker-02', SWARM_SERVICE_ID: '' });
  assert.deepEqual(partial, {
    stack: { name: '' },
    service: { id: '', name: '' },
    task: { id: '', name: '', slot: null },
    node: { id: '', name: 'worker-02' },
  });
  assert.deepEqual(toMap(partial), {
    SWARM_STACK_NAME: '',
    SWARM_SERVICE_ID: '',
    SWARM_SERVICE_NAME: '',
    SWARM_TASK_ID: '',
    SWARM_TASK_NAME: '',
    SWARM_TASK_SLOT: null,
    SWARM_NODE_ID: '',
    SWARM_NODE_NAME: 'worker-02',
  });
});

test('load reads process.env again and leaves it intact', (t) => {
  assert.deepEqual(envAfterImport, envBeforeImport);
  for (const key of Object.keys(fullEnv)) {
    const original = process.env[key];
    t.after(() => {
      if (original === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = original;
      }
    });
    delete process.env[key];
  }

  process.env.SWARM_TASK_SLOT = '0';
  const beforeFirst = { ...process.env };
  const first = load();
  assert.deepEqual({ ...process.env }, beforeFirst);

  process.env.SWARM_TASK_SLOT = '+2';
  process.env.SWARM_SERVICE_NAME = 'billing_api';
  const beforeSecond = { ...process.env };
  const second = load();
  assert.deepEqual({ ...process.env }, beforeSecond);
  assert.equal(first.task.slot, 0);
  assert.equal(first.service.name, '');
  assert.equal(second.task.slot, 2);
  assert.equal(second.service.name, 'billing_api');
});

test('shortServiceName strips one leading prefix only for a named stack', () => {
  assert.equal(shortServiceName('', '_api'), '_api');
  assert.equal(shortServiceName('', 'billing_api'), 'billing_api');
  assert.equal(shortServiceName('billing', 'other_api'), 'other_api');
  assert.equal(shortServiceName('billing', 'other_billing_api'), 'other_billing_api');
  assert.equal(shortServiceName('billing', 'billing_billing_api'), 'billing_api');
  assert.equal(shortServiceName('billing', 'billing_'), '');
});

test('slots accept whole signed decimals within the safe integer range', () => {
  for (const [value, expected] of [
    ['0', 0], ['+0', 0], ['-0', 0], ['+2', 2], ['-1', -1],
    ['00042', 42], ['-00042', -42], ['+00042', 42],
    ['9007199254740991', Number.MAX_SAFE_INTEGER],
    ['-9007199254740991', Number.MIN_SAFE_INTEGER],
  ]) {
    const info = load({ SWARM_TASK_SLOT: value });
    assert.equal(info.task.slot, expected, value);
    assert.equal(toMap(info).SWARM_TASK_SLOT, expected, value);
  }
});

test('invalid slots throw without including environment values', () => {
  for (const value of [
    '', ' ', ' 2', '2 ', '2\n', '\t2', '2suffix', '2.0', '2e1', '0x2',
    '0b10', '0o2', '+', '-', '++2', '２', '9007199254740992',
    '-9007199254740992', '9007199254740993', '-9007199254740993',
  ]) {
    assert.throws(
      () => load({ SWARM_TASK_SLOT: value, UNRELATED: 'synthetic-control' }),
      { name: 'RangeError', message: 'SWARM_TASK_SLOT must be a safe decimal integer' },
      JSON.stringify(value),
    );
  }
});
