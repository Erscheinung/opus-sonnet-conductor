#!/usr/bin/env node
// Builds dist/ for GitHub Pages:
//   dist/index.html   the installer GUI in mock-play mode (installer/gui.html)
//   dist/docs/*.svg   generated diagrams
//   dist/.nojekyll
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const dist = path.join(root, 'dist');

fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });
fs.copyFileSync(path.join(root, 'installer', 'gui.html'), path.join(dist, 'index.html'));
fs.cpSync(path.join(root, 'docs'), path.join(dist, 'docs'), { recursive: true });
fs.writeFileSync(path.join(dist, '.nojekyll'), '');
console.log('built dist/index.html (installer mock-play)');
