#!/usr/bin/env node
// Builds dist/ for GitHub Pages:
//   dist/index.html            landing + calculator + router simulator (site/index.html,
//                              with pricing data, route-guard regexes and cost-model inlined)
//   dist/installer/index.html  the installer GUI in mock-play mode (installer/gui.html)
//   dist/docs/*.svg            generated diagrams
//   dist/.nojekyll
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const dist = path.join(root, 'dist');
const read = (...p) => fs.readFileSync(path.join(root, ...p), 'utf8');
const { READ_RE, LITE_RE, WRITE_RE } = require('../plugin/hooks/route-guard.js');

fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(path.join(dist, 'installer'), { recursive: true });

const costModel = read('scripts', 'cost-model.js')
  .replace(/^#!.*\n/, '')
  .split('\nif (typeof require')[0]; // drop the CLI block
const html = read('site', 'index.html')
  .replace('/*__PRICING__*/', () => JSON.stringify(JSON.parse(read('data', 'pricing.json'))))
  .replace('/*__ROUTE__*/', () => JSON.stringify({ read: READ_RE.source, lite: LITE_RE.source, write: WRITE_RE.source }))
  .replace('/*__COSTMODEL__*/', () => costModel);

fs.writeFileSync(path.join(dist, 'index.html'), html);
fs.copyFileSync(path.join(root, 'installer', 'gui.html'), path.join(dist, 'installer', 'index.html'));
fs.cpSync(path.join(root, 'docs'), path.join(dist, 'docs'), { recursive: true });
fs.writeFileSync(path.join(dist, '.nojekyll'), '');
console.log('built dist/index.html + dist/installer/index.html');
