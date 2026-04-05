// main.js
const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const fs = require('fs');
const path = require('path');

// Parse --mode=edit|view and --file=<path> from argv
function parseArgs() {
  const argv = process.argv;
  let mode = 'edit';
  let file = null;

  for (const arg of argv) {
    if (arg.startsWith('--mode=')) mode = arg.slice(7);
    if (arg.startsWith('--file=')) file = arg.slice(7);
  }

  return { mode, file };
}

const { mode, file } = parseArgs();

// If a file was passed, read it up-front so the renderer gets it immediately
let initialFile = null;
if (file) {
  try {
    const content = fs.readFileSync(file, 'utf-8');
    initialFile = { filePath: file, content };
  } catch (err) {
    console.error(`Failed to read ${file}: ${err.message}`);
  }
}

let mainWindow;

app.whenReady().then(() => {
  const title = mode === 'view' ? 'BPMN Viewer' : 'BPMN Editor';

  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    title,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  mainWindow.loadFile('index.html');
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

// Renderer asks for startup config (mode + optional pre-loaded file)
ipcMain.handle('get-init', () => {
  return { mode, initialFile };
});

ipcMain.handle('open-file', async () => {
  const { canceled, filePaths } = await dialog.showOpenDialog(mainWindow, {
    filters: [{ name: 'BPMN', extensions: ['bpmn', 'xml'] }],
  });
  if (canceled || filePaths.length === 0) return null;
  const content = fs.readFileSync(filePaths[0], 'utf-8');
  return { filePath: filePaths[0], content };
});

ipcMain.handle('save-file', async (_event, { filePath, xml }) => {
  let target = filePath;
  if (!target) {
    const { canceled, filePath: chosen } = await dialog.showSaveDialog(mainWindow, {
      filters: [{ name: 'BPMN', extensions: ['bpmn', 'xml'] }],
    });
    if (canceled) return null;
    target = chosen;
  }
  fs.writeFileSync(target, xml, 'utf-8');
  return target;
});
