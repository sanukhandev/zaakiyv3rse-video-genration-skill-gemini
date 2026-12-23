import {ffmpeg,probe} from './process.mjs';
import path from 'node:path';
import {resolveCues} from './sound-events.mjs';
// Tone and short room reflections are blended by intensity. Dialogue stays dry.
const moodProfiles={
 neutral:{bass:0,treble:0,delay:0,echo:0},
 suspense:{bass:3,treble:-2,delay:65,echo:.13},
 dread:{bass:6,treble:-5,delay:110,echo:.23},
 eerie:{bass:1,treble:2,delay:180,echo:.27},
 melancholy:{bass:2,treble:-3,delay:95,echo:.16}
};
export function moodIntensity(mood,t){
 if(!mood)return 0;const keys=mood.curve||[];if(!keys.length)return mood.intensity;
 if(t<=keys[0].at)return keys[0].intensity;
 for(let i=1;i<keys.length;i++){const a=keys[i-1],b=keys[i];if(t<=b.at)return a.intensity+(b.intensity-a.intensity)*(t-a.at)/(b.at-a.at);}
 return keys.at(-1).intensity;
}
function intensityExpression(mood){
 const k=mood?.curve||[];if(!k.length)return String(mood?.intensity||0);
 let e=String(k.at(-1).intensity);
 for(let i=k.length-2;i>=0;i--){const a=k[i],b=k[i+1];e=`if(lt(t,${b.at}),${a.intensity}+(${b.intensity}-${a.intensity})*(t-${a.at})/${b.at-a.at},${e})`;}
 return `if(lt(t,${k[0].at}),${k[0].intensity},${e})`;
}
function tone(mood,intensity,room=false){
 const p=moodProfiles[mood?.preset||'neutral'];if(!p||!intensity||mood?.preset==='neutral')return [];
 const f=[];if(p.bass)f.push(`bass=g=${p.bass*intensity}:f=120`);
 if(p.treble)f.push(`treble=g=${p.treble*intensity}:f=4000`);
 if(room&&p.echo)f.push(`aecho=1:1:${p.delay}:${p.echo*intensity}`);
 return f;
}
export function buildMix(p,files,duration){
 const a=p.audio,args=[],f=[],labels=[];let count=0;
 const input=(id,loop=false)=>{if(loop)args.push('-stream_loop','-1');args.push('-i',files.get(id));return count++;};
 const synth=source=>{args.push('-f','lavfi','-i',source);return count++;};
 const stereo='aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo';
 const beds=[];const mood=a.mood,level=mood?.intensity||0,expr=intensityExpression(mood);
 if(a.voiceover){const i=input(a.voiceover);f.push(`[${i}:a]atempo=${a.voiceSpeed},highpass=f=85,${stereo},volume=${a.voiceGain},apad,atrim=duration=${duration}[voice]`);labels.push('[voice]');}
 for(const [kind,id,gain] of [['music',a.music,a.musicGain],['amb',a.ambience,a.ambienceGain??.35]]){
  if(!id&&!(kind==='amb'&&a.ambienceSynth))continue;
  let i;if(kind==='amb'&&a.ambienceSynth){
   const hz={suspense:55,dread:41,eerie:73,melancholy:65}[mood.preset]||55;
   const noise=synth(`anoisesrc=color=pink:amplitude=0.08:seed=${p.project?.seed||0}:sample_rate=48000`);
   const drone=synth(`sine=frequency=${hz}:sample_rate=48000`);
   f.push(`[${noise}:a]lowpass=f=420,volume=0.45,${stereo}[noise]`);
   f.push(`[${drone}:a]tremolo=f=0.7:d=0.35,volume=0.25,${stereo}[drone]`);
   f.push('[noise][drone]amix=inputs=2:normalize=0[synthetic]');
   i='synthetic';
  }else i=input(id,true);
  const fade=Math.min(.6,duration/3),out=Math.min(1.4,duration/3);
  const fx=tone(mood,level,kind==='amb');
  const dynamic=mood?.preset&&mood.preset!=='neutral'&&mood.curve?.length;
  const gainFilter=dynamic&&kind==='amb'?`volume='${gain}*(0.65+0.7*(${expr}))':eval=frame`:`volume=${gain}`;
  f.push(`${typeof i==='number'?'['+i+':a]':'['+i+']'}${[stereo,...fx,gainFilter,`atrim=duration=${duration}`,`afade=t=in:d=${fade}`,`afade=t=out:st=${duration-out}:d=${out}`].join(',')}[${kind}]`);beds.push(`[${kind}]`);
 }
 if(beds.length){
  if(beds.length>1)f.push(`${beds.join('')}amix=inputs=${beds.length}:normalize=0[bed]`);
  const bed=beds.length>1?'[bed]':beds[0];
  if(a.voiceover&&a.ducking){
   // Split the voice before routing it to the sidechain and final mix.
   f[0]=f[0].replace('[voice]','[rawvoice]');f.push('[rawvoice]asplit=2[voice][side]');
   f.push(`${bed}[side]sidechaincompress=threshold=0.015:ratio=8:attack=15:release=250[ducked]`);labels.push('[ducked]');
  }else labels.push(bed);
 }
 for(const [j,c] of resolveCues(p).entries()){
  const i=input(c.asset),fade=Math.min(.1,c.duration/3),fx=tone(mood,moodIntensity(mood,c.at),true);
  const pan=c.pan||0,panFilter=pan?`pan=stereo|c0=${Math.sqrt(1-Math.max(0,pan))}*c0|c1=${Math.sqrt(1+Math.min(0,pan))}*c1`:null;
  f.push(`[${i}:a]${[stereo,...fx,`atrim=duration=${c.duration}`,`afade=t=out:st=${c.duration-fade}:d=${fade}`,`volume=${c.gain}`,panFilter,`adelay=${Math.round(c.at*1000)}:all=1`].filter(Boolean).join(',')}[s${j}]`);labels.push(`[s${j}]`);
 }
 if(!labels.length)return {args,filter:null};
 f.push(`${labels.join('')}amix=inputs=${labels.length}:duration=longest:normalize=0,apad,atrim=duration=${duration}[mix]`);
 return {args,filter:f.join(';')};
}
function stats(stderr){const matches=[...stderr.matchAll(/\{\s*"input_i"[\s\S]*?\}/g)];return matches.length?JSON.parse(matches.at(-1)[0]):null;}
export async function mixAudio(p,files,work,duration){const a=p.audio;const {args,filter}=buildMix(p,files,duration),out=path.join(work,'audio.m4a');if(!filter){await ffmpeg(['-f','lavfi','-i','anullsrc=r=48000:cl=stereo','-t',String(duration),'-c:a','aac','-b:a',`${a.bitrateKbps}k`,out]);return {file:out,silent:true,measurement:null};}
 for(const id of [a.voiceover,a.music,a.ambience,...a.cues.map(c=>c.asset)].filter(Boolean)){const meta=await probe(files.get(id));if(!meta.streams.some(s=>s.codec_type==='audio'))throw Error(`${id}: no audio stream`);}
 if(a.voiceover){const v=await probe(files.get(a.voiceover));const d=Number(v.format.duration);if(Number.isFinite(d)&&d/a.voiceSpeed>duration+.10)throw Error('voiceover exceeds composition duration after speed adjustment; revise timeline or speed');}
 const mixed=path.join(work,'mixed.wav');await ffmpeg([...args,'-filter_complex_threads','1','-filter_complex',filter,'-map','[mix]','-t',String(duration),'-c:a','pcm_f32le',mixed]);const spec=`loudnorm=I=${a.lufs}:TP=${a.truePeak}:LRA=${a.lra}`;
 const measured=stats((await ffmpeg(['-i',mixed,'-af',`${spec}:print_format=json`,'-f','null','-'])).stderr);let normalizer=spec;
 const silent=!measured||!Number.isFinite(Number(measured.input_i));if(!silent){normalizer+=`:measured_I=${measured.input_i}:measured_TP=${measured.input_tp}:measured_LRA=${measured.input_lra}:measured_thresh=${measured.input_thresh}:offset=${measured.target_offset}:linear=true`;}
 await ffmpeg(['-i',mixed,...(silent?[]:['-af',normalizer]),'-t',String(duration),'-ar','48000','-ac','2','-c:a','aac','-b:a',`${a.bitrateKbps}k`,out]);const measurement=await measureAudio(out,a);return {file:out,silent,measurement};}
export async function measureAudio(file,a){return stats((await ffmpeg(['-i',file,'-vn','-af',`loudnorm=I=${a.lufs}:TP=${a.truePeak}:LRA=${a.lra}:print_format=json`,'-f','null','-'])).stderr);}
