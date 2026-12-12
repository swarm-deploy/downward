# @swarm-deploy/downward

Read [Docker Swarm Downward metadata](https://github.com/swarm-deploy/downward#environment-contract)
from the application environment.

```sh
npm install @swarm-deploy/downward
```

```js
const { load, shortServiceName, toMap } = require('@swarm-deploy/downward');

try {
  const info = load();
  console.log(shortServiceName(info.stack.name, info.service.name));
  console.log(toMap(info));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
```

- `load(env = process.env)` reads the eight Downward variables and returns
  `stack`, `service`, `task`, and `node`. Unset strings default to `''` and an
  unset slot defaults to `null`. These defaults also apply outside Swarm.
- `shortServiceName(stackName, fullName)` removes one leading `<stackName>_`
  when the stack name is nonempty.
- `toMap(info)` returns the eight environment keys with their values. The
  service name stays fully qualified and the slot stays a number or `null`.

A present slot accepts a decimal integer with an optional sign and leading
zeros. JavaScript numbers are exact for integers from `-9007199254740991`
through `9007199254740991`. A slot outside this range or with invalid syntax
throws a `RangeError` that names `SWARM_TASK_SLOT` without its value.

The package includes TypeScript declarations and has no runtime dependencies.

## Checks

Run the unit tests and verify installation from the npm archive from the
repository root.

```sh
docker run --rm -v "$PWD:/src:ro" -w /src/node node:24-alpine sh -ec '
  env -i PATH="$PATH" npm test
  npm run test:package
'
```

Run the Go unit tests with `cd go && go test ./...`.

## npm releases

The `node-publish.yml` workflow tests and publishes on Git tags matching
`node/v*`. The tag must match the version in `node/package.json`. Stable
versions go to `latest` and prereleases go to `next`. Publish this package
before a detector version that depends on it.

An npm maintainer must create the package entry before adding a trusted
publisher. To release the first intended version through OIDC, bootstrap
the entry with a separate version so the intended version remains available
for the tag. Configure the GitHub Actions trusted publisher for
`swarm-deploy/downward` with workflow filename `node-publish.yml` and direct
`npm publish` permission. Publish the tagged version within two days of
creating the trust configuration.
[npm Trusted Publishing](https://docs.npmjs.com/trusted-publishers/).
