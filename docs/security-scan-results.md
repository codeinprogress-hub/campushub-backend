npm warn Unknown env config "devdir". This will stop working in the next major version of npm. See `npm help npmrc` for supported config options.
# npm audit report

glob  <=14.0.5
Severity: moderate
Glob: Absolute `ignore` pattern silently bypassed when `root`/`cwd` path contains braces - https://github.com/advisories/GHSA-c6wh-w8c3-cv3g
fix available via `npm audit fix --force`
Will install jest@19.0.2, which is a breaking change
node_modules/glob
  @jest/reporters  *
  Depends on vulnerable versions of @jest/transform
  Depends on vulnerable versions of glob
  node_modules/@jest/reporters
    @jest/core  *
    Depends on vulnerable versions of @jest/reporters
    Depends on vulnerable versions of @jest/transform
    Depends on vulnerable versions of jest-config
    Depends on vulnerable versions of jest-resolve-dependencies
    Depends on vulnerable versions of jest-runner
    Depends on vulnerable versions of jest-runtime
    Depends on vulnerable versions of jest-snapshot
    node_modules/@jest/core
      jest  >=19.1.0-alpha.eed82034
      Depends on vulnerable versions of @jest/core
      Depends on vulnerable versions of jest-cli
      node_modules/jest
        ts-jest  >=20.0.0
        Depends on vulnerable versions of @jest/transform
        Depends on vulnerable versions of babel-jest
        Depends on vulnerable versions of jest
        node_modules/ts-jest
      jest-cli  >=19.1.0-alpha.eed82034
      Depends on vulnerable versions of @jest/core
      Depends on vulnerable versions of create-jest
      Depends on vulnerable versions of jest-config
      node_modules/jest-cli
  jest-config  >=19.1.0-alpha.eed82034
  Depends on vulnerable versions of babel-jest
  Depends on vulnerable versions of glob
  Depends on vulnerable versions of jest-circus
  Depends on vulnerable versions of jest-runner
  node_modules/jest-config
    create-jest  >=29.7.0
    Depends on vulnerable versions of jest-config
    node_modules/create-jest
  jest-runtime  >=24.0.0-alpha.0
  Depends on vulnerable versions of @jest/globals
  Depends on vulnerable versions of @jest/transform
  Depends on vulnerable versions of glob
  Depends on vulnerable versions of jest-snapshot
  node_modules/jest-runtime
    jest-circus  >=25.2.4
    Depends on vulnerable versions of @jest/expect
    Depends on vulnerable versions of jest-runtime
    Depends on vulnerable versions of jest-snapshot
    node_modules/jest-circus
    jest-runner  >=24.0.0-alpha.0
    Depends on vulnerable versions of @jest/transform
    Depends on vulnerable versions of jest-runtime
    node_modules/jest-runner
  test-exclude  >=5.2.0
  Depends on vulnerable versions of glob
  node_modules/test-exclude
    babel-plugin-istanbul  >=5.1.2
    Depends on vulnerable versions of test-exclude
    node_modules/babel-plugin-istanbul
      @jest/transform  >=25.1.0
      Depends on vulnerable versions of babel-plugin-istanbul
      node_modules/@jest/transform
        babel-jest  >=25.1.0
        Depends on vulnerable versions of @jest/transform
        Depends on vulnerable versions of babel-plugin-istanbul
        node_modules/babel-jest
        jest-snapshot  >=27.0.0-next.0
        Depends on vulnerable versions of @jest/transform
        node_modules/jest-snapshot
          @jest/expect  *
          Depends on vulnerable versions of jest-snapshot
          node_modules/@jest/expect
            @jest/globals  >=28.0.0-alpha.0
            Depends on vulnerable versions of @jest/expect
            node_modules/@jest/globals
          jest-resolve-dependencies  >=27.0.0-next.0
          Depends on vulnerable versions of jest-snapshot
          node_modules/jest-resolve-dependencies

19 moderate severity vulnerabilities

To address all issues (including breaking changes), run:
  npm audit fix --force


## Notes

- `npm audit --audit-level=high` passes (no high/critical).
- Remaining findings are moderate (mostly Jest tooling) and do not fail the Lab 10 CI gate.
- Root runtime no longer depends on `mongoose`; Mongo schemas remain under `src/models/` / `lab3/` for coursework reference.
