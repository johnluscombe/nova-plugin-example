<img src="public/icons/nova.png" alt="Nova icon" width="96" height="96" />

# Nova plugin example

**A small, complete plugin you can understand end to end.**

Build an independent [Nova](https://github.com/johnluscombe/nova) reader without
importing the application's source. This example connects a TypeScript entry
point to a Python reader using the
[Nova Plugin SDK](https://github.com/johnluscombe/nova-plugin-sdk).

It opens a deliberately simple `.sdkdemo` JSON document, returning a one-pixel
PNG, structured metadata, and a full raw-metadata view. The focus is the plugin
boundary, not a production image format.

## How the pieces fit

```mermaid
flowchart LR
    SDK["Vendored SDK archive<br/>Development types only"]
    Source["src/index.ts<br/>Plugin entry point"]
    Manifest["plugin.json<br/>Identity and extensions"]
    Reader["reader.py<br/>Decode and metadata"]
    Build["npm run build"]
    Dist["dist/<br/>Installable plugin"]
    Nova["Nova plugin loader"]
    SDK -. "type checks" .-> Source
    Source --> Build
    Manifest --> Build
    Reader --> Build
    Build --> Dist
    Dist --> Nova
```

The SDK disappears from runtime imports. `dist/` contains the manifest, compiled
entry point, and Python reader, so the whole directory can be installed without
the source checkout or a sibling SDK repo.

## What happens when a file opens

```mermaid
sequenceDiagram
    participant User
    participant Nova
    participant Plugin as TypeScript plugin
    participant Python as Host Python service
    participant Reader as reader.py
    Nova->>Plugin: initialize(context)
    Note over Plugin: Retain context.python
    User->>Nova: Open example.sdkdemo
    Nova->>Plugin: open(filePath)
    Plugin->>Python: run("reader.py", [filePath])
    Python->>Reader: Execute with managed interpreter
    Reader-->>Python: JSON containing image and metadata
    Python-->>Plugin: stdout and stderr
    Plugin-->>Nova: ImagePluginResult
    Nova-->>User: Image widget and metadata panel
    User->>Nova: View raw metadata
    Nova->>Plugin: readMetadata(filePath)
    Plugin->>Python: run("reader.py", [filePath, "--metadata"])
    Python->>Reader: Execute metadata request
    Reader-->>Python: Formatted JSON
    Python-->>Plugin: stdout and stderr
    Plugin-->>Nova: Raw metadata result
    Nova-->>User: Readable metadata dialog
```

## Build and test

Use Node.js 22.18 or newer and Python 3 for development:

```sh
npm ci
npm test
```

The test builds `dist/` and exercises the Python boundary, invalid input, and raw
metadata. Set `NOVA_TEST_PYTHON` to choose a particular test interpreter. The reader
uses Python's standard library; it needs no third-party Python packages.

The included [`example.sdkdemo`](example.sdkdemo) contains:

```json
{
    "title": "External example",
    "value": 42
}
```

## Try it in Nova

After building, run this from an adjacent Nova checkout:

```sh
NOVA_DEV_PLUGINS_DIRECTORY=../nova-plugin-example/dist npm run dev
```

Choose **Add Image** and open `example.sdkdemo`. Open **Image → Metadata** to
inspect the values and raw JSON.

Nova uses an isolated development profile. `NOVA_DEV_PROFILE` overrides its
location. Restart Nova after rebuilding plugin modules. `npm run watch` rebuilds
TypeScript; changes to `reader.py` or `plugin.json` need another `npm run build`
to copy those resources.

For a normal installation, use Nova's **Settings → Plugins → Open Plugins
Directory**, copy the entire built directory into its own subdirectory, and
restart Nova.

## Test against the real GUI

From Nova's checkout:

```sh
NOVA_EXTERNAL_PLUGIN=../nova-plugin-example/dist npm run test:e2e -- tests/e2e/plugins/external-sdk.spec.ts
```

That opt-in test installs the artifact in a temporary profile and verifies host
Python execution, image discovery, and raw metadata presentation.

## Make it your own

| File                           | What to change                                           |
| ------------------------------ | -------------------------------------------------------- |
| [`plugin.json`](plugin.json)   | Unique plugin identity and supported extensions.         |
| [`src/index.ts`](src/index.ts) | Initialization, open, and metadata handlers.             |
| [`reader.py`](reader.py)       | Format validation, decoding, and metadata extraction.    |
| [`tests/`](tests/)             | Valid and invalid input cases and host-service behavior. |

Add scientific capabilities or ribbon actions through the SDK contracts, keeping
format-specific logic in the plugin. See the
[SDK runtime guide](https://github.com/johnluscombe/nova-plugin-sdk/blob/main/docs/contracts.md)
and [Nova plugin guide](https://github.com/johnluscombe/nova/blob/main/docs/image-plugins.md).

The pinned archive in `vendor/` permits standalone installs. Until the first SDK
release, keep version `0.1.0` and refresh the archive plus lockfile together;
Nova's `npm run sdk:refresh` can update adjacent consumers.
