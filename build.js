#!/usr/bin/env node
/**
 * Build script: Inlines Chart.js into fire_calculator.html
 * Run: node build.js
 * Output: fire_calculator.html (updated in place)
 */
const fs = require('fs');
const path = require('path');

const htmlPath = path.join(__dirname, 'fire_calculator.html');
const chartPath = path.join(__dirname, 'node_modules', 'chart.js', 'dist', 'chart.umd.js');

let html = fs.readFileSync(htmlPath, 'utf-8');
const chartJs = fs.readFileSync(chartPath, 'utf-8');

const placeholder = '/* Chart.js 4.x — bundled inline for offline-first guarantee. No CDN. */';
if (html.includes(placeholder)) {
  html = html.replace(placeholder, chartJs);
  fs.writeFileSync(htmlPath, html);
  const sizeKB = Math.round(Buffer.byteLength(html) / 1024);
  console.log(`Done. fire_calculator.html is now ${sizeKB}KB with Chart.js inlined.`);
} else if (html.includes('Chart')) {
  console.log('Chart.js is already inlined. Skipping.');
} else {
  console.error('ERROR: Placeholder not found and Chart.js not detected in HTML file.');
  process.exit(1);
}
