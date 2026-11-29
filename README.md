# External Nova plugin example

An independent repo with no Nova source imports. Its pinned SDK archive is a
development dependency; emitted JavaScript does not import the SDK at runtime.

## Build and test

Use Node 22.18 or newer and Python 3. Run `npm ci` and `npm test`.
The test builds the installable `dist/` directory and exercises decoding through
an injected Python service, including invalid input and raw metadata.
Use NOVA_TEST_PYTHON to select a specific Python interpreter for unit tests.

A sample example.sdkdemo contains:

    {"title":"External example","value":42}

## Run in Nova

After `npm run build`, run these commands in the adjacent Nova checkout:

    NOVA_DEV_PLUGINS_DIRECTORY=../nova-plugin-example/dist npm run dev

The directory is a single built plugin containing plugin.json and index.js.
Nova uses an isolated Nova-development profile. Set NOVA_DEV_PROFILE to override
that development-only profile. Restart Nova after rebuilding plugin modules.
`npm run watch` rebuilds TypeScript; changes to reader.py or plugin.json require
another `npm run build` to copy resources.

Run Electron integration from the Nova checkout:

    NOVA_EXTERNAL_PLUGIN=../nova-plugin-example/dist npm run test:e2e -- tests/e2e/plugins/external-sdk.spec.ts

The fixture installs the built artifact into a temporary profile. It verifies
real host Python execution, image discovery, and raw metadata presentation.

The checked-in SDK archive permits standalone installs without a sibling SDK
checkout or a registry release. For SDK development, install a fresh archive with
`npm install --save-dev /path/to/nova-plugin-sdk-<version>.tgz`. Bump SDK versions
when refreshing an artifact. No package or repository has been published.
