#!/usr/bin/env node
// Optional authoring utility; the website serves the generated assets directly.
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const brand=path.join(root,'reference/MastermosAI_brand');
const output=path.join(root,'assets/img');
fs.mkdirSync(output,{recursive:true});
const source=(...segments)=>path.join(brand,...segments);
const icon=source('app/play/play_store_icon_512.png');
const master=fs.existsSync(source('29057.png'))?source('29057.png'):source('source/logo_final_royal_blue_1440.png');
function convert(input,file,filter,format='png') {
  const settings=format==='webp'?['-c:v','libwebp','-lossless','1','-compression_level','6']:['-c:v','png','-compression_level','9'];
  const run=spawnSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-i',input,'-vf',filter,'-frames:v','1',...settings,path.join(output,file)],{encoding:'utf8',windowsHide:true});
  if(run.status!==0)throw new Error(run.stderr||run.error?.message||'FFmpeg conversion failed');
  console.log(`${file}: ${fs.statSync(path.join(output,file)).size} bytes`);
}
for(const size of [96,192]) {
  for(const ext of ['png','webp'])convert(icon,`logo-icon-${size}.${ext}`,`scale=${size}:${size}:flags=lanczos`,ext);
}
convert(master,'logo-full.webp','scale=720:720:flags=lanczos','webp');
convert(source('source/mascot_head_transparent.png'),'mascot-head.webp','scale=400:-1:flags=lanczos','webp');
convert(source('app/play/feature_graphic_1024x500.png'),'og.png','pad=1200:630:(ow-iw)/2:(oh-ih)/2:color=0x002777');
for(const [file,size] of [['favicon-32.png',32],['apple-touch-icon.png',180],['icon-192.png',192],['icon-512.png',512]])convert(icon,file,`scale=${size}:${size}:flags=lanczos`);
// ICO containers support PNG frames, preserving the approved artwork exactly.
const frames=[];
for(const size of [16,32,48]) {
  const run=spawnSync('ffmpeg',['-hide_banner','-loglevel','error','-i',icon,'-vf',`scale=${size}:${size}:flags=lanczos`,'-frames:v','1','-c:v','png','-f','image2pipe','pipe:1'],{windowsHide:true,maxBuffer:8*1024*1024});
  if(run.status!==0)throw new Error(run.stderr.toString());
  frames.push({size,data:run.stdout});
}
const header=Buffer.alloc(6+frames.length*16);header.writeUInt16LE(1,2);header.writeUInt16LE(frames.length,4);
let offset=header.length;
for(const [i,{size,data}]of frames.entries()) {
  const p=6+i*16;header[p]=size;header[p+1]=size;header.writeUInt16LE(1,p+4);header.writeUInt16LE(32,p+6);header.writeUInt32LE(data.length,p+8);header.writeUInt32LE(offset,p+12);offset+=data.length;
}
fs.writeFileSync(path.join(output,'favicon.ico'),Buffer.concat([header,...frames.map(x=>x.data)]));
