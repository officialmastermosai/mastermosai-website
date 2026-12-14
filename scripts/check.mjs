#!/usr/bin/env node
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkCountdown } from './check-countdown.mjs';
import { catalog, renderFeatures, startMarker, endMarker } from './render-features.mjs';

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

const bengaliDigits = '০১২৩৪৫৬৭৮৯';
const asciiDigits = value => value.replace(/[০-৯]/g,digit=>bengaliDigits.indexOf(digit));
const months = {
  en: ['January','February','March','April','May','June','July','August','September','October','November','December'],
  bn: ['জানুয়ারি','ফেব্রুয়ারি','মার্চ','এপ্রিল','মে','জুন','জুলাই','আগস্ট','সেপ্টেম্বর','অক্টোবর','নভেম্বর','ডিসেম্বর']
};
function policyDate(value,language) {
  const match = /^(\d{1,2}) ([^\s]+) (\d{4})$/.exec(asciiDigits(value.trim()));
  if (!match) return null;
  const day = Number(match[1]), month = months[language].indexOf(match[2])+1, year = Number(match[3]);
  const iso = `${match[3]}-${String(month).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
  const date = new Date(iso+'T00:00:00Z');
  return month && !Number.isNaN(date.getTime()) && date.toISOString().slice(0,10)===iso ? iso : null;
}
function checkLegalMetadata(source,label) {
  const dates = [], versions = [];
  for (const language of ['bn','en']) {
    const block = [...source.matchAll(/<div\b([^>]*)>([\s\S]*?)<\/div>/gi)].find(match=> {
      const {attrs} = tags(`<div${match[1]}>`)[0];
      return attrs.lang===language && /\blang-block\b/.test(attrs.class??'');
    })?.[2]??'';
    const versionLine = block.match(/<p\b[^>]*class="legal-version"[^>]*>([^<]+)<\/p>/)?.[1]??'';
    const line = language==='bn'
      ? /^সংস্করণ (১\.[০-৯]) \(বিটা\) · কার্যকর: (.+?) ·/.exec(versionLine)
      : /^Version (1\.\d) \(beta\) · Effective: (.+?) ·/.exec(versionLine);
    const effective = line && policyDate(line[2],language);
    if (!effective) errors.push(`${label}: missing or invalid ${language} version line with effective date`);
    else dates.push(effective);
    if (line) versions.push(asciiDigits(line[1]));

    const bodyDates = [...block.matchAll(language==='bn'
      ? /কার্যকর তারিখ: ([^<(]+?)\s*\(সংস্করণ ([০-৯.]+), বিটা\)/g
      : /Effective date: ([^<(]+?)\s*\(version ([\d.]+), beta\)/g)];
    if (!bodyDates.length || bodyDates.some(match=>!effective || policyDate(match[1],language)!==effective)) errors.push(`${label}: ${language} body effective date disagrees with version line or is missing`);

    const times = [...block.matchAll(/<time\b([^>]*)>([^<]*)<\/time>/gi)];
    if (!times.length || times.some(match=> {
      const {attrs} = tags(`<time${match[1]}>`)[0];
      return !effective || attrs.datetime!==effective || policyDate(match[2],language)!==effective;
    })) errors.push(`${label}: ${language} machine-readable and displayed dates must match the effective date`);
  }
  if (dates.length===2 && dates[0]!==dates[1]) errors.push(`${label}: Bengali and English effective dates disagree`);
  // Include version references in the body, title and any footer/changelog.
  const references = [...source.matchAll(/(?:\bversion\s+|\bv(?=\d)|সংস্করণ\s+)([\d০-৯]+(?:\.[\d০-৯]+)+)/gi)];
  if (versions.length!==2 || versions[0]!==versions[1] || references.some(match=>asciiDigits(match[1])!==versions[0])) errors.push(`${label}: version labels disagree`);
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
  for (const {attrs} of parsed.filter(tag=>'data-countdown' in tag.attrs)) {
    if (!['bn','en'].includes(attrs.lang) || attrs.role!=='timer' || !attrs['aria-label']?.trim() || 'aria-live' in attrs) errors.push(`${label}: countdown requires bn/en language, timer role and accessible label without aria-live`);
  }
  if (PRIVATE_REPO.test(source)) errors.push(`${label}: links to or mentions the private repo officialmastermosai/mastermosai-app`);
  if (label==='index.html') {
    const cards = parsed.filter(x=>x.tag==='article' && 'data-feature' in x.attrs);
    if (cards.length!==8 || new Set(cards.map(x=>x.attrs['data-feature'])).size!==8 || catalog.features.length!==8) errors.push(`${label}: expected exactly 8 unique feature cards`);
    const generated = source.slice(source.indexOf(startMarker)+startMarker.length, source.indexOf(endMarker)).trim();
    if (!source.includes(startMarker) || !source.includes(endMarker) || generated!==renderFeatures().trim()) errors.push(`${label}: feature cards differ from the single catalog; run npm run render:features`);
    const slots = parsed.filter(x=>'data-countdown-slot' in x.attrs);
    const timers = parsed.filter(x=>'data-countdown' in x.attrs);
    if (slots.length!==2 || ['banner','access'].some(slot=>slots.filter(x=>x.attrs['data-countdown-slot']===slot).length!==1) || timers.length!==4 || ['bn','en'].some(lang=>timers.filter(x=>x.attrs.lang===lang).length!==2)) errors.push(`${label}: countdown must appear exactly twice, with a bn/en pair in the banner and access card`);
    if (!source.includes('মাস্টার দা') || /মাস্টারদা/.test(source)) errors.push(`${label}: assistant name must be written মাস্টার দা with a space`);
    if (/\bAI\b/i.test(source)) errors.push(`${label}: do not use the word AI for the assistant`);
    for (const feature of catalog.features) {
      if (feature.screens.length!==1) errors.push(`${label}: ${feature.id} must have exactly one active phone screen`);
      for (const id of feature.screens) if (!catalog.screens.some(screen=>screen.id===id)) errors.push(`${label}: unknown screen ${id}`);
      if (feature.id==='assistant' && ['bn','en'].some(lang=>!feature[lang].title.includes('মাস্টার দা') || /মাস্টারদা|\bAI\b/i.test(feature[lang].text))) errors.push(`${label}: invalid assistant wording in catalog`);
    }
    const featureMarkup = tags(generated);
    const frames = featureMarkup.filter(x=>x.tag==='div' && /\bfeature-phone\b/.test(x.attrs.class??''));
    const slides = featureMarkup.filter(x=>x.tag==='div' && /\bstory-slide\b/.test(x.attrs.class??''));
    if (frames.length!==9 || frames.filter(x=>/\bstory-phone\b/.test(x.attrs.class??'')).length!==1 || slides.length!==8 || /\bfeature-pair\b/.test(generated)) errors.push(`${label}: expected one shared story phone and one inline phone per card`);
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
    checkLegalMetadata(source,label);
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

function webpDimensions(buffer) {
  for (let offset=12;offset+8<=buffer.length;) {
    const chunk=buffer.toString('ascii',offset,offset+4), size=buffer.readUInt32LE(offset+4), data=offset+8;
    if (data+size>buffer.length) return null;
    if (chunk==='VP8X' && size>=10) return [buffer.readUIntLE(data+4,3)+1,buffer.readUIntLE(data+7,3)+1];
    if (chunk==='VP8L' && size>=5 && buffer[data]===0x2f) { const bits=buffer.readUInt32LE(data+1);return [(bits&0x3fff)+1,((bits>>>14)&0x3fff)+1]; }
    if (chunk==='VP8 ' && size>=10 && buffer.toString('hex',data+3,data+6)==='9d012a') return [buffer.readUInt16LE(data+6)&0x3fff,buffer.readUInt16LE(data+8)&0x3fff];
    offset=data+size+(size%2);
  }
  return null;
}
if (catalog.screens.length!==8 || new Set(catalog.screens.map(screen=>screen.file)).size!==8) errors.push('Screen catalog must contain 8 unique files');
for (const screen of catalog.screens) {
  if (!/^0[1-8]-[a-z]+\.webp$/.test(screen.file)) errors.push(`Invalid screen file: ${screen.file}`);
  try {
    const file = path.join(root,'assets/screens',screen.file);
    const buffer = await fs.readFile(file);
    if (buffer.toString('ascii',0,4)!=='RIFF' || buffer.toString('ascii',8,12)!=='WEBP') errors.push(`${screen.file}: must be WebP`);
    const dimensions=webpDimensions(buffer);
    if (!dimensions || dimensions[0]!==screen.width || dimensions[1]!==screen.height) errors.push(`${screen.file}: image dimensions must match the ${screen.width}x${screen.height} phone slot`);
    if (buffer.length>150*1024) errors.push(`${screen.file}: screenshot exceeds documented 150 KB budget`);
  } catch { errors.push(`Missing screen file: ${screen.file}`); }
  if (!/[\u0980-\u09ff]/.test(screen.alt)) errors.push(`${screen.file}: Bengali alt text required`);
}
async function checkImageSizes(directory) {
  for (const entry of await fs.readdir(directory,{withFileTypes:true})) {
    const file = path.join(directory,entry.name);
    if (entry.isDirectory()) await checkImageSizes(file);
    else if (/\.(?:webp|png|jpe?g|gif|svg|ico)$/i.test(entry.name) && (await fs.stat(file)).size>200*1024) errors.push(`${reportPath(file)}: image exceeds 200 KB`);
  }
}
await checkImageSizes(path.join(root,'assets'));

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
try {
  const count=checkCountdown(await fs.readFile(path.join(root,'assets/js/countdown.js'),'utf8'));
  console.log(`Countdown: ${count} bilingual timing cases passed (days/hours/minutes, thresholds, plurals and expiry).`);
} catch (error) { errors.push(`Countdown check failed: ${error.message}`); }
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
