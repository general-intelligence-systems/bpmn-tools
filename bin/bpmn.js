#!/usr/bin/env node

const { spawn } = require('child_process');
const path = require('path');

const args = process.argv.slice(2);
const command = args[0];
const file = args[1];

if (!command || !['edit', 'view'].includes(command)) {
  console.log('Usage: bpmn <edit|view> [file.bpmn]');
  console.log('');
  console.log('Commands:');
  console.log('  edit [file]   Open the BPMN modeler (full editing)');
  console.log('  view <file>   Open a BPMN file in read-only viewer');
  process.exit(command ? 1 : 0);
}

if (command === 'view' && !file) {
  console.error('Error: bpmn view requires a file argument');
  console.log('Usage: bpmn view <file.bpmn>');
  process.exit(1);
}

// Resolve electron binary from our own dependency
let electron;
try {
  electron = require('electron');
} catch {
  console.error('Error: electron not found. Run: npm install');
  process.exit(1);
}

const appPath = path.resolve(__dirname, '..');
const childArgs = [
  appPath,
  `--mode=${command}`,
];

if (file) {
  childArgs.push(`--file=${path.resolve(file)}`);
}

const child = spawn(String(electron), childArgs, {
  stdio: 'inherit',
  windowsHide: false,
});

child.on('close', (code) => process.exit(code ?? 0));
