#!/bin/sh
set -eu

cd "$(dirname "$0")/.."
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT

npm pack --ignore-scripts --json --pack-destination "$work" > "$work/pack.json"
archive=$(node - "$work/pack.json" <<'NODE'
const assert = require('node:assert/strict');
const [pack] = require(process.argv[2]);
assert.deepEqual(pack.files.map(file => file.path).sort(), [
  'README.md', 'index.d.ts', 'index.js', 'package.json',
]);
console.log(pack.filename);
NODE
)
cp test/info.test.cjs "$work/"

cd "$work"
printf '%s\n' '{"name":"downward-check","private":true,"type":"commonjs"}' > package.json
npm install --package-lock-only --ignore-scripts --no-audit --no-fund "./$archive"
npm ci --omit=dev --ignore-scripts --no-audit --no-fund
env -i PATH="$PATH" node --test info.test.cjs
tar -tzf "$archive"
