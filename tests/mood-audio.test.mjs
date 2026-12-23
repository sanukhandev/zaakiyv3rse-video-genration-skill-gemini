import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {ffmpeg,probe} from '../engine/process.mjs';
import {mixAudio} from '../engine/audio.mjs';
test('mood mix renders synchronized effects, ambience and ducked music',async()=>{
 const dir=await fs.mkdtemp(path.join(os.tmpdir(),'mood-mix-'));
 try{
  const wav=path.join(dir,'tone.wav');
  await ffmpeg(['-f','lavfi','-i','sine=frequency=220:duration=1','-c:a','pcm_s16le',wav]);
  const p={scenes:[{id:'s',start:0,elements:[{id:'actor',type:'character',start:.2,character:{events:[{id:'step',at:.3}]}}]}],
   audio:{voiceover:'voice',music:'music',ambience:'amb',ambienceGain:.3,voiceSpeed:1,voiceGain:1,musicGain:.2,ducking:true,lufs:-14,truePeak:-1.5,lra:11,bitrateKbps:192,
   mood:{preset:'eerie',intensity:.6,curve:[{at:0,intensity:.1},{at:1.5,intensity:.9}]},
   cues:[{asset:'fx',sync:{scene:'s',element:'actor',event:'step'},duration:.4,gain:.3,pan:-.6}]}};
  const files=new Map(['voice','music','amb','fx'].map(k=>[k,wav]));
  const out=await mixAudio(p,files,dir,2);
  assert.equal(out.silent,false);assert.equal((await probe(out.file)).streams[0].codec_name,'aac');
  delete p.audio.ambience;p.audio.ambienceSynth=true;
  const synth=await mixAudio(p,files,dir,2);assert.equal(synth.silent,false);assert.equal((await probe(synth.file)).streams[0].codec_name,'aac');
 }finally{await fs.rm(dir,{recursive:true,force:true});}
});
