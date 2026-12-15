#!/usr/bin/env node
'use strict';

/**
 * Build a self-contained single-file HTML playable from `index.html` + `img/*.webp`.
 * Opens directly via `file://` with no web server and zero external network requests.
 *
 * Usage:
 *   node tools/build-dist.js [--out <path/to/output.html>] [--zip]
 */

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const REPO_ROOT = path.resolve(__dirname, '..');
const DEFAULT_OUT = path.join(REPO_ROOT, 'dist', 'lightning-lemons-playable.html');

/**
 * Parse CLI arguments (`--out <path>` and `--zip`).
 * @param {string[]} argv
 * @returns {{ outPath: string, makeZip: boolean }}
 */
function parseArgs(argv) {
  let outPath = DEFAULT_OUT;
  let makeZip = false;
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--out') {
      if (!argv[i + 1]) throw new Error('--out requires a file path');
      outPath = path.resolve(argv[++i]);
    } else if (arg === '--zip') {
      makeZip = true;
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }
  return { outPath, makeZip };
}

/**
 * Load every `.webp` file under `img/` as a base64 data URI keyed by basename without extension.
 * @param {string} imgDir
 * @returns {Record<string, string>}
 */
function loadImageAssets(imgDir) {
  if (!fs.existsSync(imgDir)) {
    throw new Error(`Image directory not found: ${imgDir}`);
  }
  const entries = fs.readdirSync(imgDir).filter(f => f.endsWith('.webp')).sort();
  if (!entries.length) {
    throw new Error(`No .webp assets found in ${imgDir}`);
  }
  const assets = {};
  for (const file of entries) {
    const key = file.slice(0, -'.webp'.length);
    const buf = fs.readFileSync(path.join(imgDir, file));
    assets[key] = `data:image/webp;base64,${buf.toString('base64')}`;
  }
  return assets;
}

/**
 * Replace an exact substring in `source`, throwing if it is not found.
 * @param {string} source
 * @param {string} target
 * @param {string} replacement
 * @returns {string}
 */
function replaceExact(source, target, replacement) {
  if (!source.includes(target)) {
    throw new Error(`Expected pattern not found in index.html: ${target}`);
  }
  return source.split(target).join(replacement);
}

/**
 * Inline all static and dynamic `img/*.webp` references in `index.html`.
 * @param {string} html
 * @param {Record<string, string>} assets
 * @returns {string}
 */
function inlineAssets(html, assets) {
  // 1. Replace static img/<name>.webp references in CSS and HTML.
  let out = html.replace(/img\/([A-Za-z0-9_-]+)\.webp/g, (match, key) => {
    if (!Object.prototype.hasOwnProperty.call(assets, key)) {
      throw new Error(`Referenced asset not found in img/: ${match}`);
    }
    return assets[key];
  });

  // 2. Rewrite dynamic template-literal img/ paths to read from the inlined asset map.
  const dynamicRewrites = [
    ['src="img/${file}.webp"', 'src="${__img(file)}"'],
    ['src="img/frame${rows > 3 ? 4 : 3}.webp"', 'src="${__img(rows > 3 ? \'frame4\' : \'frame3\')}"'],
    ['src="img/n${GLYPH[c] || c}.webp"', 'src="${__img(\'n\' + (GLYPH[c] || c))}"'],
    ['src="img/jpt_${jpName(labelVal).toLowerCase()}.webp"', 'src="${__img(\'jpt_\' + jpName(labelVal).toLowerCase())}"'],
  ];
  for (const [from, to] of dynamicRewrites) {
    out = replaceExact(out, from, to);
  }

  // 3. Inject asset map at the start of the main <script> block.
  const scriptOpen = '<script>';
  if (!out.includes(scriptOpen)) {
    throw new Error('Could not find <script> tag in index.html');
  }
  const injected = `<script>\nconst __ASSETS = ${JSON.stringify(assets)};\nconst __img = k => { if (!__ASSETS[k]) throw new Error('Missing inlined asset: ' + k); return __ASSETS[k]; };`;
  out = out.replace(scriptOpen, injected);

  // 4. Verify no runtime img/*.webp references remain.
  const leftover = out.match(/img\/[^\s"'`)]+\.webp/g);
  if (leftover && leftover.length) {
    throw new Error(`Uninlined image references remain: ${leftover.join(', ')}`);
  }

  return out;
}

/**
 * Create a zip archive containing only the standalone HTML file alongside `outPath`.
 * @param {string} outPath
 * @returns {string}
 */
function createZip(outPath) {
  const zipPath = outPath.replace(/\.html?$/i, '') + '.zip';
  if (fs.existsSync(zipPath)) fs.unlinkSync(zipPath);
  const py = [
    'import os, sys, zipfile',
    'src, dst = sys.argv[1], sys.argv[2]',
    'with zipfile.ZipFile(dst, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as z:',
    '    z.write(src, arcname=os.path.basename(src))',
  ].join('\n');
  execFileSync('python3', ['-c', py, outPath, zipPath], { stdio: 'inherit' });
  return zipPath;
}

/**
 * Entry point: build standalone HTML (and optional zip) from current repo working tree.
 */
function main() {
  const { outPath, makeZip } = parseArgs(process.argv.slice(2));
  const indexPath = path.join(REPO_ROOT, 'index.html');
  const imgDir = path.join(REPO_ROOT, 'img');

  if (!fs.existsSync(indexPath)) {
    throw new Error(`Source file not found: ${indexPath}`);
  }

  const html = fs.readFileSync(indexPath, 'utf8');
  const assets = loadImageAssets(imgDir);
  const bundled = inlineAssets(html, assets);

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, bundled, 'utf8');

  const htmlSize = fs.statSync(outPath).size;
  console.log(`Built ${outPath} (${htmlSize} bytes, ${Object.keys(assets).length} images inlined)`);

  if (makeZip) {
    const zipPath = createZip(outPath);
    const zipSize = fs.statSync(zipPath).size;
    console.log(`Zipped ${zipPath} (${zipSize} bytes)`);
  }
}

try {
  main();
} catch (err) {
  console.error(`build-dist failed: ${err.message}`);
  process.exit(1);
}
