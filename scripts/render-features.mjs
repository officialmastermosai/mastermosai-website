#!/usr/bin/env node
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const catalog = JSON.parse(await fs.readFile(path.join(root, 'assets/screens/catalog.json'), 'utf8'));
const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const bilingual = (tag, key, feature, attrs = '') => `<${tag}${attrs}><span class="t-bn" lang="bn">${escape(feature.bn[key])}</span><span class="t-en" lang="en">${escape(feature.en[key])}</span></${tag}>`;
const icons = {
  video: 'M10 8v8l6-4-6-4ZM4 4h16v16H4z',
  mocks: 'M8 4H6v17h12V4h-2M9 3h6v4H9zM9 14l2 2 4-5',
  practice: 'M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3V4ZM8 16h11',
  weak: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10ZM12 10v4M10 12h4',
  revision: 'M3 11a9 9 0 1 1 3 8M3 4v7h7M12 7v6l4 2',
  tasks: 'M9 6h12M9 12h12M9 18h12M3 5l1 1 2-2M3 11l1 1 2-2M3 17l1 1 2-2',
  plan: 'M4 5h16v16H4zM8 3v4M16 3v4M4 10h16',
  assistant: 'M4 4h16v12H9l-5 4V4ZM8 8h8M8 12h5'
};
function renderImage(id, lazy = true) {
  const screen = catalog.screens.find(screen => screen.id === id);
  return `<img src="assets/screens/${escape(screen.file)}" width="${screen.width}" height="${screen.height}" alt="${escape(screen.alt)}" lang="bn"${screen.focus === 'center' ? ' data-screen-focus="center"' : ''}${lazy ? ' loading="lazy"' : ''} decoding="async">`;
}
function renderScreen(id, lazy = true) {
  return `<div class="feature-phone"><div class="feature-screen">${renderImage(id, lazy)}</div></div>`;
}
export function renderFeatures() {
  const stage = catalog.features.map((feature, index) => `          <div class="story-slide story-slide-${index + 1}">${renderImage(feature.screens[0], index > 0)}</div>`).join('\n');
  const cards = catalog.features.map((feature, index) => {
    const number = String(index + 1).replace(/\d/g, digit => '০১২৩৪৫৬৭৮৯'[digit]);
    const image = renderScreen(feature.screens[0], index > 0);
    return `        <li class="feature-step feature-step-${index + 1}"><article class="feature-card rv" data-feature="${feature.id}" aria-labelledby="feature-${feature.id}">
          <div class="feature-copy rv"><div class="feature-header"><span class="feature-number" aria-hidden="true"><span class="t-bn" lang="bn">${number}</span><span class="t-en" lang="en">${index + 1}</span></span><svg class="feature-symbol" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[feature.id]}"/></svg>${bilingual('p', 'label', feature)}</div>
          ${bilingual('h3', 'title', feature, ` id="feature-${feature.id}"`)}
          ${bilingual('p', 'text', feature)}</div>
          <div class="feature-visual rv d2">${image}</div>
        </article></li>`;
  }).join('\n');
  return `      <div class="feature-story">
        <div class="feature-stage" aria-hidden="true"><div class="feature-stage-inner rv"><div class="feature-phone story-phone"><div class="feature-screen">
${stage}
        </div></div></div></div>
        <ol class="feature-list" tabindex="0" aria-label="অ্যাপের আটটি সুবিধা">
${cards}
        </ol>
      </div>`;
}
export const startMarker = '<!-- FEATURES: generated from assets/screens/catalog.json; run npm run render:features -->';
export const endMarker = '<!-- /FEATURES -->';
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const file = path.join(root, 'index.html');
  const html = await fs.readFile(file, 'utf8');
  const start = html.indexOf(startMarker), end = html.indexOf(endMarker);
  if (start < 0 || end < start) throw new Error('Feature markers are missing');
  await fs.writeFile(file, html.slice(0, start + startMarker.length) + '\n' + renderFeatures() + '\n      ' + html.slice(end));
  console.log('Rendered eight static feature cards.');
}
