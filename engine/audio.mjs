import {ffmpeg,probe} from './process.mjs';
import path from 'node:path';
export function buildMix(p,files,duration){const a=p.audio,args=[],f=[],labels=[];let count=0;const input=(id,loop=false)=>{if(loop)args.push('-stream_loop','-1');args.push('-i',files.get(id));return count++;};const stereo='aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo';
 if(a.voiceover){const i=input(a.voiceover);f.push(`[${i}:a]atempo=${a.voiceSpeed},highpass=f=85,${stereo},volume=${a.voiceGain},apad,atrim=duration=${duration}[voice]`);if(a.music&&a.ducking)f.push('[voice]asplit=2[vo][side]');labels.push(a.music&&a.ducking?'[vo]':'[voice]');}
 if(a.music){const i=input(a.music,true);const fade=Math.min(.6,duration/3),out=Math.min(1.4,duration/3);f.push(`[${i}:a]${stereo},atrim=duration=${duration},volume=${a.musicGain},afade=t=in:d=${fade},afade=t=out:st=${duration-out}:d=${out}[music]`);if(a.voiceover&&a.ducking){f.push('[music][side]sidechaincompress=threshold=0.015:ratio=8:attack=15:release=250[ducked]');labels.push('[ducked]');}else labels.push('[music]');}
 for(const [j,c] of a.cues.entries()){const i=input(c.asset),fade=Math.min(.1,c.duration/3);f.push(`[${i}:a]${stereo},atrim=duration=${c.duration},afade=t=out:st=${c.duration-fade}:d=${fade},volume=${c.gain},adelay=${Math.round(c.at*1000)}:all=1[s${j}]`);labels.push(`[s${j}]`);}
 if(!labels.length)return {args,filter:null};f.push(`${labels.join('')}amix=inputs=${labels.length}:duration=longest:normalize=0,apad,atrim=duration=${duration}[mix]`);return {args,filter:f.join(';')};}
function stats(stderr){const matches=[...stderr.matchAll(/\{\s*"input_i"[\s\S]*?\}/g)];return matches.length?JSON.parse(matches.at(-1)[0]):null;}
export async function validateVoiceover(p,files,duration){
 const a=p.audio;if(!a.voiceover)return {present:false,alignment:'not supplied'};
 const meta=await probe(files.get(a.voiceover));
 const stream=meta.streams.find(s=>s.codec_type==='audio');if(!stream)throw Error(a.voiceover+': no audio stream');
 const streamSeconds=Number(stream.duration);const d=Number.isFinite(streamSeconds)&&streamSeconds>0?streamSeconds:Number(meta.format.duration);
 if(!Number.isFinite(d)||d<=0)throw Error('Cannot measure voiceover duration');
 const effective=d/a.voiceSpeed;
 if(effective>duration+.10)throw Error('voiceover exceeds composition duration after speed adjustment; revise timeline or speed');
 return {present:true,sourceSeconds:d,effectiveSeconds:effective,compositionSeconds:duration,alignment:'duration only; phrase alignment not verified'};
}
export async function mixAudio(p,files,work,duration){const a=p.audio;const {args,filter}=buildMix(p,files,duration),out=path.join(work,'audio.m4a');if(!filter){await ffmpeg(['-f','lavfi','-i','anullsrc=r=48000:cl=stereo','-t',String(duration),'-c:a','aac','-b:a',`${a.bitrateKbps}k`,out]);return {file:out,silent:true,measurement:null};}
 for(const id of [a.voiceover,a.music,...a.cues.map(c=>c.asset)].filter(Boolean)){const meta=await probe(files.get(id));if(!meta.streams.some(s=>s.codec_type==='audio'))throw Error(`${id}: no audio stream`);}
 await validateVoiceover(p,files,duration);
 const mixed=path.join(work,'mixed.wav');await ffmpeg([...args,'-filter_complex_threads','1','-filter_complex',filter,'-map','[mix]','-t',String(duration),'-c:a','pcm_f32le',mixed]);const spec=`loudnorm=I=${a.lufs}:TP=${a.truePeak}:LRA=${a.lra}`;
 const measured=stats((await ffmpeg(['-i',mixed,'-af',`${spec}:print_format=json`,'-f','null','-'])).stderr);let normalizer=spec;
 const silent=!measured||!Number.isFinite(Number(measured.input_i));if(!silent){normalizer+=`:measured_I=${measured.input_i}:measured_TP=${measured.input_tp}:measured_LRA=${measured.input_lra}:measured_thresh=${measured.input_thresh}:offset=${measured.target_offset}:linear=true`;}
 await ffmpeg(['-i',mixed,...(silent?[]:['-af',normalizer]),'-t',String(duration),'-ar','48000','-ac','2','-c:a','aac','-b:a',`${a.bitrateKbps}k`,out]);const measurement=await measureAudio(out,a);return {file:out,silent,measurement};}
export async function measureAudio(file,a){return stats((await ffmpeg(['-i',file,'-vn','-af',`loudnorm=I=${a.lufs}:TP=${a.truePeak}:LRA=${a.lra}:print_format=json`,'-f','null','-'])).stderr);}
