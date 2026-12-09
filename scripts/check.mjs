#!/usr/bin/env node
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const launch = process.argv.includes('--launch');
const ignored = new Set(['.git', '.local-qa', 'node_modules']);
const errors = [];
const pages = new Map();
const reportPath = file => path.relative(root,file).split(path.sep).join('/');

async function collect(directory) {
  for (const entry of await fs.readdir(directory,{withFileTypes:true})) {
    if (ignored.has(entry.name)) continue;
    const file = path.join(directory,entry.name);
    if (entry.isDirectory()) await collect(file);
    else if (/\.html$/i.test(entry.name)) pages.set(file,await fs.readFile(file,'utf8'));
  }
}

// A small HTML tag/attribute reader: quotes may contain >, attributes may be
// single quoted, double quoted, or unquoted. No runtime package is needed.
function tags(source) {
  const clean = source.replace(/<!--[\s\S]*?-->/g,'').replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi,'');
  return [...clean.matchAll(/<([a-z][\w:-]*)\b((?:"[^"]*"|'[^']*'|[^'">])*)>/gi)].map(match=> {
    const attrs = {};
    for (const [,name,dq,sq,bare] of match[2].matchAll(/([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) attrs[name.toLowerCase()] = dq ?? sq ?? bare ?? '';
    return {tag:match[1].toLowerCase(),attrs};
  });
}
const ids = new Map();
await collect(root);
for (const [file,source] of pages) {
  const label = reportPath(file);
  // Keep immutable exports out of site checks: their inline styles and missing
  // design-tool runtime belong to the supplied specification, not the website.
  if (label.startsWith('reference/')) {
    console.log(`${label}: design reference (excluded from site checks)`);
    continue;
  }
  const parsed = tags(source);
  const placeholders = [...source.matchAll(/\[[A-Z][A-Z0-9 _-]*\]/g)];
  const placeholderNames = [...new Set(placeholders.map(match=>match[0]))];
  const placeholderSummary = placeholderNames.length?` (${placeholderNames.join(', ')})`:'';
  console.log(`${label}: ${placeholders.length} placeholder occurrence(s)${placeholderSummary}`);
  const pageIds = new Set();
  for (const {attrs} of parsed) if (attrs.id) {
    if (pageIds.has(attrs.id)) errors.push(`${label}: duplicate id "${attrs.id}"`);
    pageIds.add(attrs.id);
  }
  ids.set(file,pageIds);
  const h1Count = parsed.filter(x=>x.tag==='h1').length;
  if (h1Count!==1) errors.push(`${label}: expected exactly one <h1>, found ${h1Count}`);
  if (!parsed.some(x=>x.tag==='html' && x.attrs.lang==='bn')) errors.push(`${label}: missing lang="bn"`);
  if (!parsed.some(x=>x.tag==='meta' && x.attrs.name?.toLowerCase()==='viewport' && /width=device-width/.test(x.attrs.content??''))) errors.push(`${label}: missing responsive viewport meta`);
  for (const {tag,attrs} of parsed) {
    if ('style' in attrs) errors.push(`${label}: inline style on <${tag}>`);
    if (tag==='img' && !('alt' in attrs)) errors.push(`${label}: <img> without alt`);
    if (tag==='a' && /^https?:\/\/t\.me(?:\/|$)/i.test(attrs.href??'')) {
      const rel = new Set((attrs.rel??'').toLowerCase().split(/\s+/));
      if (attrs.target!=='_blank' || !rel.has('noopener') || !rel.has('noreferrer')) errors.push(`${label}: Telegram link must use target="_blank" and rel="noopener noreferrer"`);
    }
  }
  if (launch) {
    if (placeholders.length || parsed.some(x=>'data-placeholder' in x.attrs || /\bis-placeholder\b/.test(x.attrs.class??''))) errors.push(`${label}: unresolved placeholders${placeholderSummary}`);
    if (parsed.some(x=>x.tag==='meta' && /^(robots|googlebot|bingbot)$/i.test(x.attrs.name??'') && /\b(noindex|none)\b/i.test(x.attrs.content??''))) errors.push(`${label}: noindex meta remains`);
    if (/DRAFT\s*[-–—]/i.test(source)) errors.push(`${label}: legal draft banner remains`);
  }
}

async function checkReference(file,value,attribute) {
  if (!value || /^(?:[a-z][\w+.-]*:|\/\/)/i.test(value)) return;
  const label = reportPath(file);
  let url;
  try { url = new URL(value.replaceAll('&amp;','&'), 'https://local.invalid/'+label); }
  catch { errors.push(`${label}: invalid ${attribute} "${value}"`); return; }
  let decoded,fragment;
  try { decoded=decodeURIComponent(url.pathname); fragment=decodeURIComponent(url.hash.slice(1)); }
  catch { errors.push(`${label}: invalid URL encoding "${value}"`); return; }
  let target=path.resolve(root,`.${decoded}`);
  try {
    const stat=await fs.stat(target);
    if (stat.isDirectory()) target=path.join(target,'index.html');
    await fs.access(target);
  } catch { errors.push(`${label}: missing relative ${attribute} "${value}"`); return; }
  if (attribute==='href' && fragment && pages.has(target) && !ids.get(target).has(fragment)) errors.push(`${label}: missing anchor "${value}"`);
}
for (const [file,source] of pages) {
  if (reportPath(file).startsWith('reference/')) continue;
  for (const {attrs} of tags(source)) {
    for (const attribute of ['href','src','poster']) if (attribute in attrs) await checkReference(file,attrs[attribute],attribute);
    if (attrs.srcset) for (const candidate of attrs.srcset.split(',')) await checkReference(file,candidate.trim().split(/\s+/)[0],'srcset');
  }
}
if (launch) {
  const robots = await fs.readFile(path.join(root,'robots.txt'),'utf8').catch(()=> '');
  if (/^\s*Disallow\s*:\s*\S+/im.test(robots)) errors.push('robots.txt: Disallow directive remains');
}
if (errors.length) {
  for (const error of errors) console.error(`FAIL ${error}`);
  console.error(`${launch?'Launch':'Site'} check failed: ${errors.length} issue(s).`);
  process.exitCode=1;
} else console.log(`${launch?'Launch':'Site'} check passed: ${[...pages.keys()].filter(x=>!reportPath(x).startsWith('reference/')).length} site HTML pages checked. Design references excluded from site checks.`);
