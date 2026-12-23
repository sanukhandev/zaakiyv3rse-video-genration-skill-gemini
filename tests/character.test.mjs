import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {characterPose,characterFrame,characterOffset,characterPoseNames,drawCharacter,drumArmAngles} from '../engine/character.mjs';
import {validate} from '../engine/schema.mjs';
const example=JSON.parse(fs.readFileSync(new URL('../examples/folklore-character.json',import.meta.url)));
const base=new URL('../examples/',import.meta.url).pathname;
const character=p=>p.scenes[0].elements[1];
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
 const root=make('root',{});const update=drawCharacter(root,{uid:'test',variant:'elder',prop:'drum',facing:'left'},make);
 for(const pose of characterPoseNames){update(characterFrame([{at:0,pose}],.5));assert.doesNotMatch(JSON.stringify(nodes.map(n=>n.attrs)),/NaN|undefined/);}
 assert.ok(nodes.filter(n=>n.tag==='g').length>=12);
});
test('renderer browser bundle parses with the character module',async()=>{
 const {Script}=await import('node:vm');
 const read=name=>fs.readFileSync(new URL('../engine/'+name,import.meta.url),'utf8');
 const bundle=read('motion.mjs').replace(/export /g,'')+'\n'+read('character.mjs').replace(/export /g,'')+'\n'+read('browser-runtime.mjs').replace(/^import [^\n]*\n/,'');
 assert.doesNotThrow(()=>new Script('(async()=>{'+bundle+'\n})()'));
});

test('drum strike reaches the drum with the opposite hand',()=>{
 const pose=characterPose([{at:0,pose:'strike-drum'}],0),hit=drumArmAngles(pose.upper,pose.fore),r=Math.PI/180;
 const end=(x,y,a,b)=>[x-44*Math.sin(a*r)-51*Math.sin((a+b)*r),y+44*Math.cos(a*r)+51*Math.cos((a+b)*r)];
 const drum=end(26,-81,pose.upper,pose.fore),hand=end(-27,-81,hit.upper,hit.fore);
 assert.ok(Math.hypot(drum[0]-hand[0],drum[1]-hand[1])<1e-6);
});
