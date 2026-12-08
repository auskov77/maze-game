#!/usr/bin/env node
'use strict';
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const pairs = [
  ['data/difficulty-moves.json', 'data/difficulty-moves.js', 'DIFFICULTY_MOVES_DATA'],
  ['assets/enemies/mummy/manifest.json', 'assets/enemies/mummy/manifest-data.js', 'MUMMY_MANIFEST_DATA']
];
const checkOnly = process.argv.includes('--check');
let failed = false;
for (const [source, output, globalName] of pairs) {
  const data = JSON.parse(fs.readFileSync(path.join(root, source), 'utf8'));
  const expected = '/* Generated from ' + source + ' by tools/generate-file-protocol-data.js. Do not edit directly. */\n' +
    'window.' + globalName + ' = ' + JSON.stringify(data, null, 2) + ';\n';
  const outputPath = path.join(root, output);
  if (checkOnly) {
    if (!fs.existsSync(outputPath) || fs.readFileSync(outputPath, 'utf8') !== expected) {
      console.error('Out of date: ' + output);
      failed = true;
    } else {
      console.log('OK: ' + output + ' matches ' + source);
    }
  } else {
    fs.writeFileSync(outputPath, expected, 'utf8');
    console.log('Generated: ' + output + ' from ' + source);
  }
}
if (failed) process.exitCode = 1;
