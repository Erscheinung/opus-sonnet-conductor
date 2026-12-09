#!/usr/bin/env node
// Publishes dist/ to the gh-pages branch as a single fresh commit (no stale files,
// dotfiles included). Plain git, no extra dependencies.
const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const root = path.join(__dirname, '..');
const dist = path.join(root, 'dist');
if (!fs.existsSync(path.join(dist, 'index.html'))) { console.error('dist/ missing: run npm run build'); process.exit(1); }

const git = (cwd, ...a) => execFileSync('git', a, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] }).trim();
const remote = git(root, 'config', '--get', 'remote.origin.url');
const name = git(root, 'config', '--get', 'user.name');
const email = git(root, 'config', '--get', 'user.email');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pages-'));
try {
  fs.cpSync(dist, tmp, { recursive: true });
  git(tmp, 'init', '-q', '-b', 'gh-pages');
  git(tmp, 'config', 'user.name', name);
  git(tmp, 'config', 'user.email', email);
  git(tmp, 'add', '-A');
  git(tmp, 'commit', '-q', '-m', 'deploy: Pages site + installer mock');
  git(tmp, 'push', '-q', '--force', remote, 'gh-pages');
  console.log('deployed to gh-pages as ' + git(tmp, 'rev-parse', '--short', 'HEAD'));
} finally { fs.rmSync(tmp, { recursive: true, force: true }); }
