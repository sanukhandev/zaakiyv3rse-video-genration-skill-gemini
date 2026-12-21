import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import fsp from 'node:fs/promises';import os from 'node:os';import path from 'node:path';import {validate,resolveAsset} from '../engine/schema.mjs';import {ease,camera,motion,random} from '../engine/motion.mjs';import {buildMix,mixAudio} from '../engine/audio.mjs';import {ffmpeg,probe} from '../engine/process.mjs';import {prepareAssets} from '../engine/assets.mjs';
const base=new URL('../examples/',import.meta.url).pathname;const original=JSON.parse(fs.readFileSync(new URL('../examples/demo.json',import.meta.url),'utf8'));const copy=()=>structuredClone(original);
test('demo conforms to schema',()=>assert.equal(validate(copy(),base).project.width,2160));
test('watermark contract fixed',()=>{for(const [k,v] of [['opacity',.3],['opacity',0],['opacity',.4],['text','Other'],['position','bottom-right']]){const p=copy();p.brand.watermark[k]=v;assert.throws(()=>validate(p,base),/must equal/);}});
test('invalid locale rejected',()=>{const p=copy();p.project.locale='not_a_locale';assert.throws(()=>validate(p,base),/locale/);});
test('scene timeline gap rejected',()=>{const p=copy();p.scenes[1].start+=.1;assert.throws(()=>validate(p,base),/contiguous/);});
test('unsafe text position rejected',()=>{const p=copy();p.scenes[0].elements[0].x=0;assert.throws(()=>validate(p,base),/safe zone/);});
test('missing media reference rejected',()=>{const p=copy();p.audio.voiceover='missing';assert.throws(()=>validate(p,base),/must be audio/);});
test('unknown executable fields rejected',()=>{const p=copy();p.scenes[0].js='console.log(1)';assert.throws(()=>validate(p,base),/unknown js/);});
test('asset path traversal rejected',()=>assert.throws(()=>resolveAsset(base,'../README.md'),/outside/));
test('camera interpolation inherits and is seek-independent',()=>{const keys=[{at:0,x:100,z:-80},{at:1,x:0,ease:'linear'}];assert.equal(camera(keys,.5).x,50);assert.equal(camera(keys,.5).z,-80);assert.deepEqual(camera(keys,.5),camera(keys,.5));});
test('easing endpoints and seeded motion',()=>{for(const m of ['silky','snappy','slow','spring','linear','smoothstep','expoInOut']){assert.ok(Math.abs(ease(0,m))<1e-8);assert.ok(Math.abs(ease(1,m)-1)<1e-8);}assert.equal(motion('spring',1).opacity,1);assert.equal(random(123)(),random(123)());});
test('silent and empty cue mixer never uses amix=inputs=0',()=>{const p=copy();assert.equal(buildMix(p,new Map(),6).filter,null);p.audio.voiceover='vo';const f=buildMix(p,new Map([['vo','voice.wav']]),6).filter;assert.match(f,/amix=inputs=1/);assert.doesNotMatch(f,/inputs=0/);});
test('audio integration: silence, voice plus looped ducked music and cue',async()=>{const dir=await fsp.mkdtemp(path.join(os.tmpdir(),'zv-audio-'));try{const p=copy();const silent=await mixAudio(p,new Map(),dir,4);assert.equal(silent.silent,true);const voice=path.join(dir,'voice.wav'),music=path.join(dir,'music.wav');await ffmpeg(['-f','lavfi','-i','sine=frequency=440:duration=3','-c:a','pcm_s16le',voice]);await ffmpeg(['-f','lavfi','-i','sine=frequency=190:duration=1','-c:a','pcm_s16le',music]);p.audio.voiceover='voice';p.audio.music='music';p.audio.cues=[{asset:'music',at:2,duration:.4,gain:.2}];const r=await mixAudio(p,new Map([['voice',voice],['music',music]]),dir,4);assert.equal(r.silent,false);assert.ok(Number.isFinite(Number(r.measurement.input_i)));assert.ok(Math.abs(Number(r.measurement.input_i)-p.audio.lufs)<=2);assert.equal((await probe(r.file)).streams[0].codec_name,'aac');}finally{await fsp.rm(dir,{recursive:true,force:true});}});
test('asset preparation: green, red and luma video keys produce frame sequences',async()=>{const dir=await fsp.mkdtemp(path.join(os.tmpdir(),'zv-key-'));try{const src=path.join(dir,'test.mp4');await ffmpeg(['-f','lavfi','-i','color=c=red:s=64x64:r=12:d=0.5','-vf','drawbox=x=12:y=12:w=40:h=40:color=blue:t=fill','-c:v','libx264','-threads','1',src]);const p=copy();p.project.fps=12;p.assets=['green','red','luma'].map(key=>({id:key,path:'test.mp4',kind:'video',license:'synthetic test',key}));p.scenes=[{id:'clip',start:0,end:.5,elements:p.assets.map(a=>({type:'video',asset:a.id}))}];const r=await prepareAssets(p,dir,dir);for(const a of p.assets){assert.ok(a.prepared.frames>0);assert.ok(fs.existsSync(path.join(r.frames.get(a.id),'000000.png')));}}finally{await fsp.rm(dir,{recursive:true,force:true});}});


test('watermark is an outlined Anta SVG with fixed opacity',()=>{
 const svg=fs.readFileSync(new URL('../assets/branding/zaakiyv3rse-watermark.svg',import.meta.url),'utf8');
 assert.match(svg,/<path\b/);
 assert.match(svg,/Anta Regular/);
 assert.doesNotMatch(svg,/<text\b/);
 assert.equal(copy().brand.watermark.opacity,0.001);
});
