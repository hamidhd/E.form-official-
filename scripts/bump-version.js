#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const pkgPath = path.join(rootDir, 'package.json');
const tauriConfPath = path.join(rootDir, 'src-tauri', 'tauri.conf.json');
const cargoPath = path.join(rootDir, 'src-tauri', 'Cargo.toml');

const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
const currentVersion = pkg.version || '0.2.0';

const releaseType = process.argv[2] || 'patch'; // patch, minor, major

const parts = currentVersion.split('.').map(n => parseInt(n, 10));
if (parts.length !== 3) {
  parts[0] = 0;
  parts[1] = 2;
  parts[2] = 0;
}

if (releaseType === 'major') {
  parts[0] += 1;
  parts[1] = 0;
  parts[2] = 0;
} else if (releaseType === 'minor') {
  parts[1] += 1;
  parts[2] = 0;
} else {
  parts[2] += 1;
}

const newVersion = parts.join('.');
console.log(`Bumping version: ${currentVersion} -> ${newVersion}`);

// 1. Update package.json
pkg.version = newVersion;
fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n', 'utf8');

// 2. Update src-tauri/tauri.conf.json if exists
if (fs.existsSync(tauriConfPath)) {
  try {
    const tauriConf = JSON.parse(fs.readFileSync(tauriConfPath, 'utf8'));
    tauriConf.version = newVersion;
    fs.writeFileSync(tauriConfPath, JSON.stringify(tauriConf, null, 2) + '\n', 'utf8');
  } catch (err) {
    console.error('Failed to update tauri.conf.json', err);
  }
}

// 3. Update src-tauri/Cargo.toml if exists
if (fs.existsSync(cargoPath)) {
  try {
    let cargo = fs.readFileSync(cargoPath, 'utf8');
    cargo = cargo.replace(/version\s*=\s*"[^"]+"/, `version = "${newVersion}"`);
    fs.writeFileSync(cargoPath, cargo, 'utf8');
  } catch (err) {
    console.error('Failed to update Cargo.toml', err);
  }
}

console.log(`Successfully updated version to ${newVersion} across all configurations.`);
