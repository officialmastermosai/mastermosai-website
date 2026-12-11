#!/usr/bin/env node
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const launch = process.argv.includes('--launch');
const ignored = new Set(['.git', '.local-qa', 'node_modules']);
const errors = [];
const PRIVATE_REPO = /officialmastermosai\/mastermosai-app/i;
const PUBLIC_REPO = 'https://github.com/officialmastermosai/mastermosai-website';
const pages = new Map();
const counts = [];
const legalDecisions = new Set();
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
  if (/ভিডিও\s*ক্লাস/.test(source)) errors.push(`${label}: "ভিডিও ক্লাস" is not a real feature; use "ভিডিও ব্যাখ্যা"`);
  const parsed = tags(source);
  if (PRIVATE_REPO.test(source)) errors.push(`${label}: links to or mentions the private repo officialmastermosai/mastermosai-app`);
  if (label==='index.html') {
    const btn=parsed.find(x=>x.attrs.id==='apk-download');
    const ver=/^(\d+\.\d+\.\d+\S*)\s/.exec(source.match(/<span[^>]*id="release-version"[^>]*>([^<]+)</)?.[1]??'')?.[1];
    const file=source.match(/<code[^>]*id="release-file"[^>]*>([^<]+)</)?.[1];
    const sha=source.match(/<code[^>]*id="release-sha256"[^>]*>([^<]+)</)?.[1];
    if (!btn) errors.push(`${label}: missing #apk-download button`);
    else {
      const url=btn.attrs['data-apk-url']??'';
      const m=url.match(/^https:\/\/github\.com\/officialmastermosai\/mastermosai-website\/releases\/download\/v([^/]+)\/mastermosai-([^/]+)\.apk$/);
      if (!m) errors.push(`${label}: data-apk-url must match ${PUBLIC_REPO}/releases/download/v<version>/mastermosai-<version>.apk`);
      else {
        if (m[1]!==m[2]) errors.push(`${label}: download URL tag v${m[1]} and file mastermosai-${m[2]}.apk disagree`);
        if (m[1]!==ver) errors.push(`${label}: download URL version ${m[1]} disagrees with version badge ${ver}`);
        if (file!==`mastermosai-${m[1]}.apk`) errors.push(`${label}: SHA-256 line file name "${file}" disagrees with download version ${m[1]}`);
      }
      if (!/^[A-F\d]{64}$/.test(sha??'')) errors.push(`${label}: SHA-256 must be 64 uppercase hex characters`);
      const status=btn.attrs['data-release-status'];
      if (status==='live') { if (btn.attrs.href!==url) errors.push(`${label}: live download button must link to data-apk-url`); }
      else if (status==='pending') {
        if (btn.attrs.href!==`${PUBLIC_REPO}/releases`) errors.push(`${label}: pending download button must link to the releases page`);
        if (!/release-pending-note/.test(source) || !/is-pending/.test(btn.attrs.class??'')) errors.push(`${label}: pending download button must be visibly marked`);
        if (launch) errors.push(`${label}: download is still pending; run update-release.mjs --live after publishing the release`);
      } else errors.push(`${label}: data-release-status must be "pending" or "live"`);
    }
  }
  const placeholders = [...source.matchAll(/\[(?!CONFIRM\b)[A-Z][A-Z0-9 _-]*\]/g)];
  const confirmations = [...source.matchAll(/\[CONFIRM(?:\s*:[^\]]*)?\]/g)];
  for (const confirmation of confirmations) legalDecisions.add(confirmation[0]);
  counts.push({file:label,placeholders:placeholders.length,confirmations:confirmations.length});
  const placeholderNames = [...new Set(placeholders.map(match=>match[0]))];
  const placeholderSummary = placeholderNames.length?` (${placeholderNames.join(', ')})`:'';
  console.log(`${label}: ${placeholders.length} placeholder(s)${placeholderSummary}; ${confirmations.length} CONFIRM occurrence(s)`);
  const pageIds = new Set();
  for (const {attrs} of parsed) if (attrs.id) {
    if (pageIds.has(attrs.id)) errors.push(`${label}: duplicate id "${attrs.id}"`);
    pageIds.add(attrs.id);
  }
  ids.set(file,pageIds);
  if (['privacy.html','terms.html','account-deletion.html'].includes(label)) {
    // App/Play-linked legal pages: no open decisions, both languages, working switch.
    if (confirmations.length) errors.push(`${label}: [CONFIRM] markers are not allowed on legal pages`);
    if (!/সংস্করণ ১\.[০-৯] \(বিটা\) · কার্যকর: ৯ ডিসেম্বর ২০২৬/.test(source)) errors.push(`${label}: missing Bengali version line with effective date`);
    if (!/Version 1\.\d \(beta\) · Effective: 9 December 2026/.test(source)) errors.push(`${label}: missing English version line with effective date`);
    if (!/সর্বশেষ আপডেট:/.test(source) || !/Last updated:/.test(source)) errors.push(`${label}: missing last-updated line`);
    if (/Draft pending|draft-banner|খসড়া/.test(source)) errors.push(`${label}: draft wording remains`);
    const blocks = parsed.filter(x=>x.tag==='div' && /lang-block/.test(x.attrs.class??''));
    for (const language of ['bn','en']) if (!blocks.some(x=>x.attrs.lang===language && new RegExp('\\blang-'+language+'\\b').test(x.attrs.class))) errors.push(`${label}: missing ${language} language block`);
    if (blocks.length!==2) errors.push(`${label}: expected exactly two language blocks, found ${blocks.length}`);
    for (const anchor of ['bn','en']) if (!parsed.some(x=>x.attrs.id===anchor)) errors.push(`${label}: missing #${anchor} anchor`);
    const sw = parsed.filter(x=>x.tag==='a' && ['#bn','#en'].includes(x.attrs.href) && /ls-(bn|en)/.test(x.attrs.class??''));
    if (sw.length!==2) errors.push(`${label}: language switch (#bn and #en buttons) missing`);
    const secIds = x => parsed.filter(p=>p.tag==='section' && p.attrs.id?.includes('-'+x+'-')).length;
    if (secIds('bn')!==secIds('en') || !secIds('bn')) errors.push(`${label}: Bengali and English section counts differ`);
  }
  const h1Count = parsed.filter(x=>x.tag==='h1').length;
  if (h1Count!==1) errors.push(`${label}: expected exactly one <h1>, found ${h1Count}`);
  if (!parsed.some(x=>x.tag==='html' && x.attrs.lang==='bn')) errors.push(`${label}: missing lang="bn"`);
  if (!parsed.some(x=>x.tag==='meta' && x.attrs.name?.toLowerCase()==='viewport' && /width=device-width/.test(x.attrs.content??''))) errors.push(`${label}: missing responsive viewport meta`);
  for (const property of ['og:title','og:description','og:image']) {
    const meta=parsed.find(x=>x.tag==='meta' && x.attrs.property?.toLowerCase()===property);
    if (!meta?.attrs.content?.trim()) errors.push(`${label}: missing ${property} meta`);
  }
  if (!parsed.some(x=>x.tag==='meta' && x.attrs.name==='twitter:card' && x.attrs.content==='summary_large_image')) errors.push(`${label}: missing twitter:card meta`);
  if (!parsed.some(x=>x.tag==='meta' && x.attrs.name==='theme-color' && x.attrs.content?.toUpperCase()==='#002777')) errors.push(`${label}: missing brand theme-color #002777`);
  if (!parsed.some(x=>x.tag==='link' && /(?:^|\s)icon(?:\s|$)/i.test(x.attrs.rel??'') && /\.ico(?:[?#]|$)/i.test(x.attrs.href??''))) errors.push(`${label}: missing ICO favicon link`);
  if (!parsed.some(x=>x.tag==='link' && x.attrs.rel==='icon' && x.attrs.sizes==='32x32' && x.attrs.href)) errors.push(`${label}: missing 32px favicon link`);
  if (!parsed.some(x=>x.tag==='link' && x.attrs.rel==='apple-touch-icon' && x.attrs.sizes==='180x180' && x.attrs.href)) errors.push(`${label}: missing apple-touch-icon link`);
  for (const {tag,attrs} of parsed) {
    if ('style' in attrs) errors.push(`${label}: inline style on <${tag}>`);
    if (tag==='img' && !('alt' in attrs)) errors.push(`${label}: <img> without alt`);
    if (tag==='img') {
      for (const dimension of ['width','height']) if (!/^[1-9]\d*$/.test(attrs[dimension]??'')) errors.push(`${label}: <img> missing or invalid ${dimension}`);
      if (!attrs.src?.trim()) errors.push(`${label}: <img> missing src`);
    }
    if ('data-seats-taken' in attrs && !['','[Y]'].includes(attrs['data-seats-taken']) && (!/^\d+$/.test(attrs['data-seats-taken']) || Number(attrs['data-seats-taken'])>500)) errors.push(`${label}: seat count must be an integer 0–500 or [Y] while unknown`);
    if (tag==='a' && /^https?:\/\/t\.me(?:\/|$)/i.test(attrs.href??'')) {
      const rel = new Set((attrs.rel??'').toLowerCase().split(/\s+/));
      if (attrs.target!=='_blank' || !rel.has('noopener') || !rel.has('noreferrer')) errors.push(`${label}: Telegram link must use target="_blank" and rel="noopener noreferrer"`);
    }
  }
  if (launch) {
    if (placeholders.length || parsed.some(x=>'data-placeholder' in x.attrs || /\bis-placeholder\b/.test(x.attrs.class??''))) errors.push(`${label}: unresolved placeholders${placeholderSummary}`);
    if (confirmations.length) errors.push(`${label}: ${confirmations.length} legal CONFIRM marker(s) remain`);
    if (parsed.some(x=>'data-seats-taken' in x.attrs && ['','[Y]'].includes(x.attrs['data-seats-taken']))) errors.push(`${label}: actual seats taken is not configured`);
    if (parsed.some(x=>x.tag==='meta' && /^(robots|googlebot|bingbot)$/i.test(x.attrs.name??'') && /\b(noindex|none)\b/i.test(x.attrs.content??''))) errors.push(`${label}: noindex meta remains`);
    if (/DRAFT\s*(?:[-–—]|pending legal review)/i.test(source)) errors.push(`${label}: legal draft banner remains`);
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
  if (attribute==='href' && fragment && pages.has(target)) {
    const targetIds=ids.get(target)??new Set(tags(pages.get(target)).map(x=>x.attrs.id).filter(Boolean));
    if (!targetIds.has(fragment)) errors.push(`${label}: missing anchor "${value}"`);
  }
}
for (const [file,source] of pages) {
  if (reportPath(file).startsWith('reference/')) continue;
  for (const {tag,attrs} of tags(source)) {
    for (const attribute of ['href','src','poster']) if (attribute in attrs) await checkReference(file,attrs[attribute],attribute);
    if (attrs.srcset) for (const candidate of attrs.srcset.split(',')) await checkReference(file,candidate.trim().split(/\s+/)[0],'srcset');
    if (tag==='meta' && ['og:image','twitter:image'].includes(attrs.property??attrs.name)) await checkReference(file,attrs.content??'','social image');
  }
}
for (const doc of ['README.md','TESTING.md','PLACEHOLDERS.md']) {
  const text=await fs.readFile(path.join(root,doc),'utf8').catch(()=> '');
  if (PRIVATE_REPO.test(text)) errors.push(`${doc}: mentions the private repo officialmastermosai/mastermosai-app`);
}
if (launch) {
  const robots = await fs.readFile(path.join(root,'robots.txt'),'utf8').catch(()=> '');
  if (/^\s*Disallow\s*:\s*\S+/im.test(robots)) errors.push('robots.txt: Disallow directive remains');
}
console.log(`Remaining: ${counts.reduce((n,x)=>n+x.placeholders,0)} ordinary placeholder(s), ${counts.reduce((n,x)=>n+x.confirmations,0)} CONFIRM occurrence(s), ${legalDecisions.size} distinct legal decision(s).`);
for (const decision of legalDecisions) console.log(`  ${decision}`);
if (errors.length) {
  for (const error of errors) console.error(`FAIL ${error}`);
  console.error(`${launch?'Launch':'Site'} check failed: ${errors.length} issue(s).`);
  process.exitCode=1;
} else console.log(`${launch?'Launch':'Site'} check passed: ${[...pages.keys()].filter(x=>!reportPath(x).startsWith('reference/')).length} site HTML pages checked. Design references excluded from site checks.`);
