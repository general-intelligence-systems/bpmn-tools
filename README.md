# bpmn-tools

[![Ask DeepWiki](https://deepwiki.com/badge.svg)](https://deepwiki.com/general-intelligence-systems/bpmn-tools)

Minimal Electron wrapper for [bpmn-js](https://github.com/bpmn-io/bpmn-js). Edit and view BPMN diagrams from the command line.

## Install

```bash
npm install -g bpmn-tools
```

Or clone and link locally:

```bash
git clone https://github.com/general-intelligence-systems/bpmn-tools.git
cd bpmn-tools
npm install
npm link
```

## Usage

```bash
# Open the modeler with a blank diagram
bpmn edit

# Open an existing file for editing
bpmn edit process.bpmn

# View a file read-only
bpmn view process.bpmn
```

### Commands

| Command | Description |
|---------|-------------|
| `bpmn edit [file]` | Open the full BPMN modeler. Optionally load a `.bpmn`/`.xml` file. |
| `bpmn view <file>` | Open a BPMN file in a read-only navigable viewer. |

## Architecture

The Electron shell stays thin. Three clean boundaries:

```
bin/bpmn.js        CLI entry point — parses subcommand, spawns Electron
main.js            Main process — window lifecycle, file dialogs, IPC
preload.js         Narrow contextBridge API (openFile, saveFile, getInit)
renderer.js        bpmn-js Modeler or NavigatedViewer, canvas, UI events
index.html         Toolbar + canvas container
```

- **Context isolation** is enabled, **node integration** is off.
- The renderer can only reach Node through the `window.bpmnApi` bridge.
- `esbuild` bundles the renderer (bpmn-js + app code) into a single IIFE.

### Data flow

```
CLI: bpmn edit diagram.bpmn
 |
 +-- spawns electron with --mode=edit --file=/abs/path/diagram.bpmn
      |
      main.js reads file, creates BrowserWindow
      |
      preload.js exposes bpmnApi via contextBridge
      |
      renderer.js calls getInit() -> { mode: "edit", initialFile: {...} }
      |
      instantiates BpmnModeler, imports XML, renders canvas
```

## Development

```bash
# Build the renderer bundle
npm run build

# Build and launch Electron directly (defaults to edit mode)
npm start
```

The `postinstall` script runs `npm run build` automatically so the bundle is ready after `npm install`.

## Key files

| File | Role |
|------|------|
| `bin/bpmn.js` | CLI — parses `edit`/`view` + optional file path, resolves electron binary, spawns child process |
| `main.js` | Electron main process — parses `--mode`/`--file` from argv, manages window, handles `open-file`/`save-file`/`get-init` IPC |
| `preload.js` | Exposes `getInit()`, `openFile()`, `saveFile()` to renderer via `contextBridge` |
| `renderer.js` | Imports `BpmnModeler` and `NavigatedViewer` from bpmn-js, picks one based on mode, wires up toolbar buttons |
| `index.html` | Toolbar (New / Open / Save) and full-height canvas div |

## Extending

**Properties panel** — Add `bpmn-js-properties-panel` and a provider (Camunda or Zeebe) for element attribute editing in a side panel.

**Native menus** — Replace the HTML toolbar with an Electron `Menu` for native Open/Save/Save As/Export shortcuts.

**Auto-save** — Listen to `commandStack.changed` on the modeler to detect unsaved changes and prompt before closing.

**Export** — Add SVG/PNG export by calling `modeler.saveSVG()` and writing to disk via a new IPC handler.

## License

ISC
