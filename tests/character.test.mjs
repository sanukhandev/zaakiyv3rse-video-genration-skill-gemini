import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {characterPose,characterFrame,characterOffset,characterPoseNames,drawCharacter} from '../engine/character.mjs';
import {validate} from '../engine/schema.mjs';
const example=JSON.parse(fs.readFileSync(new URL('../examples/character-motion.json',import.meta.url)));
const base=new URL('../examples/',import.meta.url).pathname;
const character=p=>p.scenes[0].elements[0];
test('character demo validates and requires a typed rig',()=>{
 assert.equal(validate(structuredClone(example),base).scenes.length,1);
 const p=structuredClone(example);delete character(p).character;assert.throws(()=>validate(p,base),/character configuration required/);
});
test('pose keys must be ordered and within the element lifetime',()=>{
 for(const keys of [[{at:1,pose:'rest'},{at:1,pose:'walk'}],[{at:7,pose:'rest'}],[{at:0,pose:'invented'}]]){
  const p=structuredClone(example);character(p).character.keys=keys;assert.throws(()=>validate(p,base));
 }
});
test('pose and travel interpolation are deterministic at arbitrary seeks',()=>{
 const keys=[{at:0,pose:'rest',x:0},{at:2,pose:'walk',x:300},{at:4,pose:'recoil'}];
 assert.equal(characterPose(keys,1).gait,.5);
 assert.deepEqual(characterOffset(keys,1),{x:150,y:0});
 assert.deepEqual(characterOffset(keys,3),{x:300,y:0});
 assert.deepEqual(characterFrame(keys,1.25,4),characterFrame(keys,1.25,4));
 assert.notEqual(characterFrame(keys,2,4).thigh,characterFrame(keys,2.1,4).thigh);
});
test('every pose updates an articulated SVG without invalid transforms',()=>{
 const nodes=[];
 const make=(tag,attrs,parent)=>{const n={tag,attrs:{...attrs},children:[],setAttribute(k,v){this.attrs[k]=v;}};nodes.push(n);parent?.children.push(n);return n;};
 const root=make('root',{});const update=drawCharacter(root,{uid:'test',variant:'elder',facing:'left'},make);
 for(const pose of characterPoseNames){update(characterFrame([{at:0,pose}],.5));assert.doesNotMatch(JSON.stringify(nodes.map(n=>n.attrs)),/NaN|undefined/);}
 assert.ok(nodes.filter(n=>n.tag==='g').length>=12);
});
test('renderer browser bundle parses with the character module',async()=>{
 const {Script}=await import('node:vm');
 const read=name=>fs.readFileSync(new URL('../engine/'+name,import.meta.url),'utf8');
 const bundle=read('motion.mjs').replace(/export /g,'')+'\n'+read('character.mjs').replace(/export /g,'')+'\n'+read('browser-runtime.mjs').replace(/^import [^\n]*\n/,'');
 assert.doesNotThrow(()=>new Script('(async()=>{'+bundle+'\n})()'));
});

import {resolveCues} from '../engine/sound-events.mjs';
import {moodIntensity} from '../engine/audio.mjs';
test('sound follows scene, element and event times with offset',()=>{
 const p=structuredClone(example);p.scenes[0].start=10;character(p).start=.5;p.audio.cues[0].offset=-.1;
 assert.equal(resolveCues(p)[0].at,13.8);
 character(p).character.events[0].at=4;
 assert.equal(resolveCues(p)[0].at,14.4);
});
test('bad sync references and duplicate markers are rejected',()=>{
 const p=structuredClone(example);p.audio.cues[0].sync.event='missing';assert.throws(()=>validate(p,base),/unknown sound sync event/);
 const q=structuredClone(example);character(q).character.events.push({...character(q).character.events[0]});assert.throws(()=>validate(q,base),/duplicate character event/);
 const r=structuredClone(example);r.audio.cues[0].at=1;assert.throws(()=>validate(r,base),/exactly one/);
});
test('custom joints and mood intensity interpolate',()=>{
 const keys=[{at:0,pose:'custom',joints:{upper:-90}},{at:2,pose:'custom',joints:{upper:0}}];
 assert.equal(characterPose(keys,1).upper,-45);
 assert.equal(moodIntensity({intensity:.1,curve:[{at:0,intensity:0},{at:2,intensity:1}]},1),.5);
});
test('facial expressions interpolate independently of pose',()=>{
 const keys=[{at:0,pose:'rest',expression:'neutral'},{at:2,pose:'rest',expression:'surprise'}];
 assert.equal(characterPose(keys,1).eyeOpen,1.15);
 assert.equal(characterPose(keys,1).mouthOpen,.5);
});
