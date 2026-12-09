#!/usr/bin/env node
// Usage: node scripts/update-release.mjs <version> <64-char SHA-256> [--live]
// Updates the version badge, APK file name, direct APK URL and SHA-256 in index.html.
// Without --live the download button stays "pending" (it links to the releases page).
// With --live it links straight to the APK and the pending note is removed.
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO='https://github.com/officialmastermosai/mastermosai-website';
const args=process.argv.slice(2);
const live=args.includes('--live');
const [version,sha256,...extra]=args.filter(x=>x!=='--live');
const semver = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?(?:\+[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?$/;
if (extra.length || !semver.test(version??'') || !/^[a-f\d]{64}$/i.test(sha256??'')) {
  console.error('Usage: node scripts/update-release.mjs <version e.g. 0.9.2> <64-character SHA-256> [--live]');
  process.exitCode=1;
} else {
  const file=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../index.html');
  let html=await fs.readFile(file,'utf8');
  const badge=/(<span\b[^>]*\bid="release-version"[^>]*>)([^<]+)(<\/span>)/g;
  const checksum=/(<code\b[^>]*\bid="release-sha256"[^>]*>)([a-f\d]{64})(<\/code>)/gi;
  const fileCode=/(<code\b[^>]*\bid="release-file"[^>]*>)([^<]+)(<\/code>)/g;
  const button=/<a\b[^>]*\bid="apk-download"[^>]*>/g;
  const note=/<p class="release-pending muted" id="release-pending-note">[\s\S]*?<\/p>/g;
  const counts=[badge,checksum,fileCode,button].map(r=>[...html.matchAll(r)].length);
  if (counts.some(n=>n!==1)) {
    console.error('Expected exactly one release-version badge, release-sha256, release-file and apk-download element. No changes written.');
    process.exitCode=1;
  } else {
    const apkName=`mastermosai-${version}.apk`;
    const apkUrl=`${REPO}/releases/download/v${version}/${apkName}`;
    const wasLive=/data-release-status="live"/.test(html.match(button)[0]);
    const isLive=live||wasLive;
    const normalized=sha256.toUpperCase();
    html=html.replace(badge,(_,s,_o,e)=>`${s}${version} বিটা${e}`)
      .replace(checksum,(_,s,_o,e)=>`${s}${normalized}${e}`)
      .replace(fileCode,(_,s,_o,e)=>`${s}${apkName}${e}`)
      .replace(button,tag=>tag
        .replace(/data-release-status="[^"]*"/,`data-release-status="${isLive?'live':'pending'}"`)
        .replace(/data-apk-url="[^"]*"/,`data-apk-url="${apkUrl}"`)
        .replace(/href="[^"]*"/,`href="${isLive?apkUrl:REPO+'/releases'}"`)
        .replace(/class="([^"]*)"/,(_,c)=>`class="${c.split(/\s+/).filter(x=>x!=='is-pending').concat(isLive?[]:['is-pending']).join(' ')}"`));
    if (isLive) {
      html=html.replace(note,'').replace('APK নামান (শীঘ্রই)','APK নামান').replace('APK নামান (শীঘ্রই আসছে)','GitHub Releases থেকে APK নামান');
    }
    await fs.writeFile(file,html,'utf8');
    console.log(`Version: ${version} বিটা  File: ${apkName}`);
    console.log(`SHA-256: ${normalized}`);
    console.log(`Download button: ${isLive?'LIVE -> '+apkUrl:'PENDING -> '+REPO+'/releases'}`);
  }
}
