import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs/promises';import os from 'node:os';import path from 'node:path';import {compileBrief} from '../engine/compact.mjs';import {renderFrames} from '../engine/renderer.mjs';import {createFrameEncoder,videoArgs} from '../engine/frame-encoder.mjs';import {ffmpeg} from '../engine/process.mjs';
test('browser moving scenes produce identical decoded frames in disk and streaming paths', {skip:process.env.ZAAKIY_BROWSER_PARITY!=='1',timeout:180000},async()=>{
 const dir=await fs.mkdtemp(path.join(os.tmpdir(),'zv-browser-parity-'));let enc;
 try{
  const elements=(text,color)=>[{id:'title',type:'text',text,x:140,y:140,width:700,height:180,fontSize:72,enter:{preset:'fade',duration:.25}},{id:'hero',type:'shape',shape:'rect',x:220,y:430,width:520,height:240,color,motion:{preset:'float',duration:.75,distance:90}}];
  const p=compileBrief({version:2,profile:'draft',project:{width:320,height:568,fps:12,quality:'png',workers:1},scenes:[{duration:1,background:'solid',elements:elements('First','#B063FF')},{duration:1,background:'gradient',transition:{type:'crossfade',duration:.25},elements:elements('Second','#214AE7')}]},dir,false);
  const diskWork=path.join(dir,'disk'),streamWork=path.join(dir,'stream');await fs.mkdir(diskWork);await fs.mkdir(streamWork);
  const prepared={files:new Map(),frames:new Map()};
  const disk=await renderFrames(p,prepared,diskWork);assert.deepEqual(disk.issues,[]);
  const q=p.project,diskVideo=path.join(dir,'disk.mp4');
  await ffmpeg(['-framerate',String(q.fps),'-i',path.join(disk.dir,'%06d.png'),...videoArgs(q),'-crf',String(q.crf),'-an',diskVideo]);
  p.project.workers=2;enc=createFrameEncoder(q,streamWork,disk.total);
  const stream=await renderFrames(p,prepared,streamWork,{frameSink:enc});assert.deepEqual(stream.issues,[]);assert.equal(stream.total,24);
  const hashes=async f=>(await ffmpeg(['-i',f,'-map','0:v:0','-f','framemd5','-'])).stdout.split('\n').filter(x=>/^\s*\d+,/.test(x)).map(x=>x.split(',').at(-1).trim());
  const a=await hashes(diskVideo),b=await hashes(stream.encoded);
  assert.equal(a.length,24);assert.ok(new Set(a).size>12,'fixture must contain meaningful movement');assert.deepEqual(a,b);
 }finally{await enc?.dispose();await fs.rm(dir,{recursive:true,force:true,maxRetries:3});}
});
