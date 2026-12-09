#!/usr/bin/env node
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const [version,sha256,...extra] = process.argv.slice(2);
const semver = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?(?:\+[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?$/;
if (extra.length || !semver.test(version??'') || !/^[a-f\d]{64}$/i.test(sha256??'')) {
  console.error('Usage: node scripts/update-release.mjs <version e.g. 0.9.2> <64-character SHA-256>');
  process.exitCode=1;
} else {
  const file=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../index.html');
  let html=await fs.readFile(file,'utf8');
  const badge=/(<span\b[^>]*\bid="release-version"[^>]*>)([^<]+)(<\/span>)/g;
  const checksum=/(<code\b[^>]*\bid="release-sha256"[^>]*>)([a-f\d]{64})(<\/code>)/gi;
  const oldBadges=[...html.matchAll(badge)],oldHashes=[...html.matchAll(checksum)];
  if (oldBadges.length!==1 || oldHashes.length!==1) {
    console.error('Expected exactly one release-version badge and release-sha256 code element. No changes written.');
    process.exitCode=1;
  } else {
    const normalized=sha256.toUpperCase();
    html=html.replace(badge,(_,start,_old,end)=>`${start}${version} বিটা${end}`).replace(checksum,(_,start,_old,end)=>`${start}${normalized}${end}`);
    await fs.writeFile(file,html,'utf8');
    console.log(`Version: ${oldBadges[0][2]} -> ${version} বিটা`);
    console.log(`SHA-256: ${oldHashes[0][2]} -> ${normalized}`);
    console.log('Updated index.html. The GitHub Releases URL is unchanged.');
  }
}
