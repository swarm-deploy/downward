'use strict';

function parseSlot(value) {
  if (value === undefined) {
    return null;
  }

  const slot = /^[+-]?[0-9]+$/.test(value) ? Number(value) : NaN;
  if (!Number.isSafeInteger(slot)) {
    throw new RangeError('SWARM_TASK_SLOT must be a safe decimal integer');
  }

  return slot === 0 ? 0 : slot;
}

function load(env = process.env) {
  return {
    stack: {
      name: env.SWARM_STACK_NAME ?? '',
    },
    service: {
      id: env.SWARM_SERVICE_ID ?? '',
      name: env.SWARM_SERVICE_NAME ?? '',
    },
    task: {
      id: env.SWARM_TASK_ID ?? '',
      name: env.SWARM_TASK_NAME ?? '',
      slot: parseSlot(env.SWARM_TASK_SLOT),
    },
    node: {
      id: env.SWARM_NODE_ID ?? '',
      name: env.SWARM_NODE_NAME ?? '',
    },
  };
}

function shortServiceName(stackName, fullName) {
  const prefix = `${stackName}_`;
  if (stackName !== '' && fullName.startsWith(prefix)) {
    return fullName.slice(prefix.length);
  }
  return fullName;
}

function toMap(info) {
  return {
    SWARM_STACK_NAME: info.stack.name,
    SWARM_SERVICE_ID: info.service.id,
    SWARM_SERVICE_NAME: info.service.name,
    SWARM_TASK_ID: info.task.id,
    SWARM_TASK_NAME: info.task.name,
    SWARM_TASK_SLOT: info.task.slot,
    SWARM_NODE_ID: info.node.id,
    SWARM_NODE_NAME: info.node.name,
  };
}

module.exports = { load, shortServiceName, toMap };
