#!/usr/bin/env node
// Dependency-free Chrome checks. Browser state, reports and screenshots stay ignored.
import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import { spawn } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const qa = path.join(root, '.local-qa/one-phone-095');
const args = process.argv.slice(2);
const chromePath = args.includes('--chrome') ? args[args.indexOf('--chrome') + 1] : 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
await fs.mkdir(qa, { recursive: true });
const profile = await fs.mkdtemp(path.join(qa, 'unsigned-profile-'));
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.png': 'image/png', '.ico': 'image/x-icon' };
const server = http.createServer(async (request, response) => {
  try {
    const pathname = new URL(request.url, 'http://localhost').pathname;
    const file = path.resolve(root, '.' + decodeURIComponent(pathname === '/' ? '/index.html' : pathname));
    if (!file.startsWith(root + path.sep)) throw new Error('Outside site');
    response.setHeader('Content-Type', types[path.extname(file)] || 'application/octet-stream');
    response.end(await fs.readFile(file));
  } catch { response.writeHead(404); response.end(); }
});
await new Promise((resolve, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', resolve); });
const base = `http://127.0.0.1:${server.address().port}/index.html`;
const chrome = spawn(chromePath, ['--headless=new', '--disable-extensions', '--disable-sync', '--disable-background-networking', '--no-first-run', '--no-default-browser-check', '--no-proxy-server', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'], { windowsHide: true, stdio: 'ignore' });
let spawnError;
chrome.on('error', error => { spawnError = error; });
let client;
const results = [];

class CDP {
  constructor(ws) {
    this.ws = ws; this.id = 0; this.pending = new Map();
    ws.addEventListener('message', event => {
      const message = JSON.parse(event.data), pending = this.pending.get(message.id);
      if (!pending) return;
      this.pending.delete(message.id);
      message.error ? pending.reject(new Error(JSON.stringify(message.error))) : pending.resolve(message.result);
    });
  }
  send(method, params = {}) { return new Promise((resolve, reject) => { const id = ++this.id; this.pending.set(id, { resolve, reject }); this.ws.send(JSON.stringify({ id, method, params })); }); }
  async evaluate(expression) {
    const result = await this.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails));
    return result.result.value;
  }
}

// Count frames for the active feature position AND all sticky layers. Include only
// frames that intersect the viewport after ancestor clipping and opacity are applied.
function measurePosition(index) {
  const step = document.querySelector(`.feature-step-${index}`);
  function visible(element) {
    let rect = element.getBoundingClientRect(), opacity = 1;
    if (!rect.width || !rect.height) return false;
    let left = Math.max(rect.left, 0), right = Math.min(rect.right, innerWidth);
    let top = Math.max(rect.top, 0), bottom = Math.min(rect.bottom, innerHeight);
    for (let node = element; node; node = node.parentElement) {
      const style = getComputedStyle(node);
      if (style.display === 'none' || style.visibility !== 'visible') return false;
      opacity *= Number(style.opacity);
      const clip = node.getBoundingClientRect();
      if (node !== element && /hidden|clip|auto|scroll/.test(style.overflowX)) { left = Math.max(left, clip.left); right = Math.min(right, clip.right); }
      if (node !== element && /hidden|clip|auto|scroll/.test(style.overflowY)) { top = Math.max(top, clip.top); bottom = Math.min(bottom, clip.bottom); }
    }
    return opacity > .01 && right - left > 1 && bottom - top > 1;
  }
  const frames = [...document.querySelectorAll('.feature-stage .feature-phone'), ...step.querySelectorAll('.feature-phone')].filter(visible);
  const copy = step.querySelector('.feature-copy');
  return {
    index, frames: frames.length,
    centers: frames.map(frame => {
      const frameRect = frame.getBoundingClientRect();
      const column = frame.closest('.feature-stage-inner, .feature-visual').getBoundingClientRect();
      return Math.abs((frameRect.left + frameRect.right - column.left - column.right) / 2);
    }),
    copyOpacity: Number(getComputedStyle(copy).opacity),
    copyAnimation: getComputedStyle(copy).animationName,
    copyTransform: getComputedStyle(copy).transform,
    overflow: document.documentElement.scrollWidth > innerWidth,
    cardOverflow: step.querySelector('article').scrollHeight > step.querySelector('article').clientHeight + 1,
    slides: [...document.querySelectorAll('.story-slide')].map(slide => Number(getComputedStyle(slide).opacity)),
    sticky: getComputedStyle(document.querySelector('.feature-stage')).display !== 'none'
  };
}

try {
  let port;
  for (let attempt = 0; attempt < 100; attempt++) {
    if (spawnError) throw spawnError;
    try { port = Number((await fs.readFile(path.join(profile, 'DevToolsActivePort'), 'utf8')).split('\n')[0]); if (port) break; } catch {}
    await pause(100);
  }
  assert.ok(port, 'Fresh unsigned-in Chrome started');
  const targets = await fetch(`http://127.0.0.1:${port}/json/list`).then(response => response.json());
  const ws = new WebSocket(targets.find(target => target.type === 'page').webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { ws.addEventListener('open', resolve, { once: true }); ws.addEventListener('error', reject, { once: true }); });
  client = new CDP(ws);
  await client.send('Page.enable'); await client.send('Network.enable');
  await client.send('Network.setBlockedURLs', { urls: ['https://fonts.googleapis.com/*', 'https://fonts.gstatic.com/*'] });
  await client.send('Page.addScriptToEvaluateOnNewDocument', { source: "Date.now=()=>Date.parse('2026-12-13T12:00:00+05:30');" });
  async function screenshot(name) {
    const result = await client.send('Page.captureScreenshot', { format: 'png' });
    await fs.writeFile(path.join(qa, name), Buffer.from(result.data, 'base64'));
  }
  const cases = [];
  for (const transport of ['file', 'http']) for (const width of [360, 390, 768, 1280, 1920]) for (const language of ['bn', 'en']) for (const motion of ['no-preference', 'reduce']) for (const disabled of [false, true]) {
    cases.push({ transport, width, language, motion, disabled });
  }
  for (const options of cases) {
    const { transport, width, language, motion, disabled } = options;
    const height = width === 1920 ? 1080 : 900;
    await client.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
    await client.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: motion }] });
    await client.send('Emulation.setScriptExecutionDisabled', { value: disabled });
    const url = (transport === 'file' ? pathToFileURL(path.join(root, 'index.html')).href : base) + `?qa=${width}${language}${motion}${disabled}#${language}`;
    await client.send('Page.navigate', { url });
    let loaded = false;
    for (let attempt = 0; attempt < 100; attempt++) {
      await pause(40);
      loaded = await client.evaluate(`location.href===${JSON.stringify(url)} && document.readyState==='complete'`);
      if (loaded) break;
    }
    assert.ok(loaded, 'Page loaded: ' + JSON.stringify(options));
    await client.evaluate("document.querySelectorAll('img').forEach(image=>image.loading='eager')");
    await pause(100);
    const summary = await client.evaluate(`(()=>{const visible=e=>e.checkVisibility()&&e.getBoundingClientRect().height>0;return {cards:document.querySelectorAll('[data-feature]').length,timers:[...document.querySelectorAll('[data-countdown]')].filter(visible).length,telegram:document.querySelectorAll('a[href^="https://t.me/"]').length,broken:[...document.images].filter(i=>!i.complete||!i.naturalWidth).map(i=>i.getAttribute('src')),small:[...document.querySelectorAll('a,summary')].filter(visible).filter(e=>!e.classList.contains('skip-link')).filter(e=>e.getBoundingClientRect().width<44||e.getBoundingClientRect().height<44).map(e=>e.textContent.trim()),headerOverlap:document.querySelector('.brand').getBoundingClientRect().right>document.querySelector('.site-header nav').getBoundingClientRect().left}})()`);
    assert.equal(summary.cards, 8); assert.equal(summary.timers, 2); assert.equal(summary.telegram, 2); assert.deepEqual(summary.broken, []); assert.deepEqual(summary.small, []); assert.equal(summary.headerOverlap, false);
    const positions = [];
    for (let index = 1; index <= 8; index++) {
      await client.evaluate(`document.querySelector('.feature-step-${index}').scrollIntoView({block:'center',inline:'center',behavior:'instant'})`);
      await pause(90);
      for (let attempt = 0; attempt < 40; attempt++) {
        if (await client.evaluate(`Number(getComputedStyle(document.querySelector('.feature-step-${index} .feature-copy')).opacity)>=.99`)) break;
        await pause(40);
      }
      const measurement = await client.evaluate(`(${measurePosition.toString()})(${index})`);
      if (measurement.frames !== 1) await screenshot(`failure-${width}-card-${index}.png`);
      assert.equal(measurement.frames, 1, 'Exactly one visible phone per position: ' + JSON.stringify({ ...options, ...measurement }));
      assert.ok(measurement.centers.every(delta => delta <= 1), 'Centered phone: ' + JSON.stringify(measurement));
      assert.ok(measurement.copyOpacity >= .99); assert.equal(measurement.overflow, false); assert.equal(measurement.cardOverflow, false);
      if (measurement.sticky) { assert.ok(measurement.slides[index - 1] >= .99, 'Active screen: ' + JSON.stringify({ ...options, ...measurement })); assert.ok(measurement.slides.every((opacity, other) => other === index - 1 || opacity < .01)); }
      if (motion === 'reduce') { assert.equal(measurement.copyAnimation, 'none'); assert.equal(measurement.copyTransform, 'none'); }
      positions.push(measurement);
      if (transport === 'file' && language === 'bn' && !disabled && index === 8) await screenshot(`after-${width}-${motion}-card-8.png`);
    }
    if (positions[0].sticky) for (let index = 1; index < 8; index++) {
      await client.evaluate(`(()=>{const a=document.querySelector('.feature-step-${index}').getBoundingClientRect(),b=document.querySelector('.feature-step-${index + 1}').getBoundingClientRect();scrollTo({top:scrollY+(a.top+a.height/2+b.top+b.height/2)/2-innerHeight/2,behavior:'instant'})})()`);
      await pause(90);
      const blend = await client.evaluate(`(${measurePosition.toString()})(${index})`);
      assert.equal(blend.frames, 1, 'One frame during screen cross-fade: ' + JSON.stringify({ ...options, ...blend }));
      assert.ok(blend.slides[index - 1] > .2 && blend.slides[index - 1] < .8);
      assert.ok(blend.slides[index] > .2 && blend.slides[index] < .8);
      assert.ok(blend.slides[index - 1] + blend.slides[index] > .99);
      if (transport === 'file' && width === 1920 && language === 'bn' && !disabled && index === 7) await screenshot('after-1920-transition-to-8.png');
    }
    results.push({ ...options, height, summary, positions });
    console.log(`PASS ${transport} ${width}x${height} ${language} ${motion} JS ${disabled ? 'off' : 'on'}: 8 positions, one centered phone each.`);
  }
  await fs.writeFile(path.join(qa, 'layout-results.json'), JSON.stringify(results, null, 2));
  console.log(`Layout check passed: ${results.length} combinations, ${results.length * 8} feature positions.`);
} finally { client?.ws.close(); chrome.kill(); server.close(); }
