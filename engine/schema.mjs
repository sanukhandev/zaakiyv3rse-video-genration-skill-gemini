import fs from 'node:fs';
import path from 'node:path';
import {resolveCues} from './sound-events.mjs';
export const schema=JSON.parse(fs.readFileSync(new URL('../schemas/composition.schema.json',import.meta.url),'utf8'));
export function validate(p,base,checkFiles=true){
 const errors=[]; const fail=(k,m)=>errors.push(`${k}: ${m}`);
 function walk(v,s,k){
  if(s.$ref)s=schema.$defs[s.$ref.split('/').at(-1)];
  if('const' in s && v!==s.const)fail(k,`must equal ${s.const}`);
  if(s.enum&&!s.enum.includes(v))fail(k,`expected ${s.enum.join(', ')}`);
  const ok=!s.type||({object:()=>v!==null&&typeof v==='object'&&!Array.isArray(v),array:()=>Array.isArray(v),number:()=>typeof v==='number'&&Number.isFinite(v),integer:()=>Number.isInteger(v),string:()=>typeof v==='string',boolean:()=>typeof v==='boolean'}[s.type]?.());
  if(!ok){fail(k,`expected ${s.type}`);return;}
  if(s.type==='object'){for(const r of s.required||[])if(!Object.hasOwn(v,r))fail(k,`missing ${r}`);for(const [key,val] of Object.entries(v)){if(s.properties[key])walk(val,s.properties[key],`${k}.${key}`);else if(s.additionalProperties===false)fail(k,`unknown ${key}`);}}
  if(s.type==='array'){if(v.length<s.minItems||v.length>s.maxItems)fail(k,'array length outside limits');v.forEach((x,i)=>walk(x,s.items,`${k}[${i}]`));}
  if(typeof v==='number'&&(v<s.minimum||v>s.maximum))fail(k,'number outside limits');
  if(typeof v==='string'){if(v.length>s.maxLength)fail(k,'string too long');if(s.pattern&&!new RegExp(s.pattern).test(v))fail(k,'invalid pattern');}
 }
 walk(p,schema,'$'); if(errors.length)throw Error(errors.join('\n'));
 const {project:q,brand:b,assets,scenes,audio}=p;const ids=new Set(), map=new Map();
 try{new Intl.Locale(q.locale)}catch{fail('locale','invalid BCP 47 locale')}
 if(!q.locale.trim())fail('locale','required');if(q.width%2||q.height%2||q.width%q.scale||q.height%q.scale)fail('project','even dimensions divisible by scale required');
 if(q.width*q.height>33554432)fail('project','pixel budget exceeded');
 if(q.maxSizeMB && q.maxSizeMB*8000/q.duration<audio.bitrateKbps+100)fail('project.maxSizeMB','insufficient bitrate budget');
 for(const a of assets){if(!/^[A-Za-z0-9][A-Za-z0-9_-]*$/.test(a.id)||['constructor','prototype','__proto__'].includes(a.id)||ids.has(a.id))fail('asset',`duplicate or blank id ${a.id}`);ids.add(a.id);map.set(a.id,a);if(!a.license.trim())fail(a.id,'license declaration required');if(a.key&&a.key!=='none'&&!['image','video'].includes(a.kind))fail(a.id,'key only for image/video');if(a.crop&&!['image','video'].includes(a.kind))fail(a.id,'crop only for image/video');if(checkFiles){try{resolveAsset(base,a.path)}catch(e){fail(a.id,e.message)}}}
 const asset=(id,kind,k)=>{if(id!==undefined&&id!==null&&(!id||!kind.includes(map.get(id)?.kind)))fail(k,`asset ${id} must be ${kind.join('/')}`);};
 asset(b.logo,['image'],'brand.logo'); for(const f of ['display','body','mono'])asset(b.fonts[f].asset,['font'],`fonts.${f}`);
 asset(audio.voiceover,['audio'],'audio.voiceover');asset(audio.music,['audio'],'audio.music');asset(audio.ambience,['audio'],'audio.ambience');
 let moodAt=-1;for(const k of audio.mood?.curve||[]){if(k.at<=moodAt||k.at>q.duration)fail('audio.mood.curve','keys must increase within project duration');moodAt=k.at;}
 if(audio.ambienceSynth&&audio.ambience)fail('audio','choose ambience or ambienceSynth');
 if(audio.ambienceSynth&&(!audio.mood||audio.mood.preset==='neutral'))fail('audio','ambienceSynth requires a non-neutral mood');
 if(audio.ambienceGain!==undefined&&!audio.ambience&&!audio.ambienceSynth)fail('audio','ambienceGain requires ambience or ambienceSynth');
 try{for(const c of resolveCues(p)){asset(c.asset,['audio'],'cue');if(c.at<0||c.at>=q.duration||c.at+c.duration>q.duration+1e-6)fail('cue','outside duration');}}catch(e){fail('cue',e.message);}
 let last=0;const sceneIds=new Set(); const {safeZone:z}=b.guidelines;if(z.left+z.right>=.95||z.top+z.bottom>=.95)fail('safeZone','insufficient usable canvas');
 for(const [i,s] of scenes.entries()){
  if(!s.id||sceneIds.has(s.id))fail('scene',`duplicate/blank ${s.id}`);sceneIds.add(s.id);
  if(Math.abs(s.start-last)>1e-6||s.end<=s.start||s.end>q.duration+1e-6)fail(s.id,'scenes must be contiguous, positive and within project');last=s.end;
  const d=s.end-s.start; if(s.transition&&s.transition.duration>d/2)fail(s.id,'transition exceeds half scene duration');if(i&&s.transition?.duration>(scenes[i-1].end-scenes[i-1].start)/2)fail(s.id,'transition exceeds half preceding scene duration');
  let prev=-1;for(const k of s.camera||[]){if(k.at<=prev||k.at>d)fail(s.id,'camera keys must be increasing and local');prev=k.at;}
  const eids=new Set();for(const e of s.elements){if(!e.id||eids.has(e.id))fail(s.id,`duplicate/blank element ${e.id}`);eids.add(e.id);const st=e.start??0,end=e.end??d;if(st>=end||end>d+1e-6)fail(e.id,'element interval outside scene');if((e.enter?(e.enter.duration??.45):0)+(e.exit?(e.exit.duration??.4):0)>end-st+1e-6)fail(e.id,'entrance/exit exceed lifetime');
   if(e.type==='character'&&!e.character)fail(e.id,'character configuration required');
   if(e.character){if(e.type!=='character')fail(e.id,'character configuration only valid for character elements');let prior=-1;for(const k of e.character.keys){if(k.at<=prior||k.at>end-st)fail(e.id,'character keys must increase within element lifetime');prior=k.at;if(k.joints&&k.pose!=='custom')fail(e.id,'joint overrides require custom pose');}const events=new Set();for(const v of e.character.events||[]){if(!v.id.trim()||events.has(v.id)||v.at>=end-st)fail(e.id,'invalid or duplicate character event');events.add(v.id);}}
   if(['image','video','logo'].includes(e.type)){const a=e.asset||(e.type==='logo'?b.logo:null);if(!a)fail(e.id,'asset required');asset(a,e.type==='video'?['video']:['image'],e.id);}
   if(['text','code'].includes(e.type)&&!e.text?.trim())fail(e.id,'text required');if(e.type==='counter'&&e.to===undefined)fail(e.id,'counter target required');if(e.type==='chart'&&!e.values?.length)fail(e.id,'chart values required');if(e.type==='notification'&&!e.items?.length)fail(e.id,'notification items required');
   if(e.locale)try{new Intl.Locale(e.locale)}catch{fail(e.id,'invalid locale')}
   if((!e.decorative||['text','code','counter','notification'].includes(e.type))&&(e.x<z.left*1000-1e-6||e.y<z.top*1000-1e-6||e.x+e.width>(1-z.right)*1000+1e-6||e.y+e.height>(1-z.bottom)*1000+1e-6))fail(e.id,'base bounds outside safe zone (use decorative only for nonessential visuals)');
  }
 }
 if(Math.abs(last-q.duration)>1e-6)fail('scenes','must cover full duration');let end=0;for(const c of p.captions||[]){if(c.start<end||c.end<=c.start||c.end>q.duration)fail('captions','invalid or overlapping timing');end=c.end;}
 if(p.creative?.captions&&!(p.captions||[]).length)fail('captions','enabled but no cues');
 if(errors.length)throw Error(errors.join('\n'));return p;
}
export function resolveAsset(base,rel){if(path.isAbsolute(rel)||/^[a-z]+:/i.test(rel))throw Error('asset path must be local and relative');const root=fs.realpathSync(base);const f=fs.realpathSync(path.resolve(root,rel));if(!f.startsWith(root+path.sep)||!fs.statSync(f).isFile())throw Error('asset outside project directory or not a file');return f;}
export function readProject(file){const absolute=path.resolve(file);const base=path.dirname(absolute);return {project:validate(JSON.parse(fs.readFileSync(absolute,'utf8')),base),base};}
