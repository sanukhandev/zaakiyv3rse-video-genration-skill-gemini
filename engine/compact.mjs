import fs from 'node:fs';import {validate} from './schema.mjs';import {compactElements} from './compact-layout.mjs';
const brandDefault=JSON.parse(fs.readFileSync(new URL('../presets/brand.default.json',import.meta.url),'utf8'));
export const profiles=Object.freeze({draft:{width:540,height:960,scale:1,fps:24,crf:23,preset:'veryfast',quality:'jpeg',jpegQuality:90},'social-hd':{width:1080,height:1920,scale:1,fps:30,crf:18,preset:'fast',quality:'png'},'reel-hd':{width:1080,height:1920,scale:1,fps:30,crf:18,preset:'fast',quality:'png'},'shorts-hd':{width:1080,height:1920,scale:1,fps:30,crf:18,preset:'fast',quality:'png'},'landscape-hd':{width:1920,height:1080,scale:1,fps:30,crf:18,preset:'fast',quality:'png'},ultra:{width:2160,height:3840,scale:2,fps:30,crf:18,preset:'fast',quality:'png'}});
const styles={'minimal-premium':{background:'solid',enter:'fade',transition:'crossfade'},'clean-tech':{background:'gradient',enter:'slide-up',transition:'wipe'},editorial:{background:'solid',enter:'stagger',transition:'cut'},'cinematic-story':{background:'radial',enter:'fade',transition:'crossfade'},'product-showcase':{background:'gradient',enter:'scale',transition:'zoom'}};
function check(o,allowed,label){if(!o||typeof o!=='object'||Array.isArray(o))throw Error(label+' must be object');for(const k of Object.keys(o))if(!allowed.includes(k))throw Error(label+': unknown '+k);}
export function compileBrief(brief,base,checkFiles=true){
 check(brief,['version','title','locale','profile','style','brand','project','audio','assets','captions','scenes'],'brief');
 if(brief.version!==2)throw Error('compact version must be 2');const profileName=brief.profile||'social-hd',styleName=brief.style||'minimal-premium';const profile=Object.hasOwn(profiles,profileName)?profiles[profileName]:null,style=Object.hasOwn(styles,styleName)?styles[styleName]:null;if(!profile||!style)throw Error('unknown profile/style');
 if(!Array.isArray(brief.scenes)||!brief.scenes.length||brief.scenes.length>100)throw Error('scenes required (1–100)');
 const brand=structuredClone(brief.brand||brandDefault);if(!brief.brand&&profileName==='reel-hd')brand.guidelines.safeZone={top:.13,bottom:.224,left:.075,right:.167};if(!brief.brand&&profileName==='shorts-hd')brand.guidelines.safeZone={top:.12,bottom:.23,left:.08,right:.15};const project={title:brief.title||'Untitled',locale:brief.locale||'en-US',direction:'auto',workers:4,seed:42,format:'mp4',...profile,...brief.project};let time=0;
 const scenes=brief.scenes.map((s,i)=>{check(s,['id','duration','title','subtitle','narration','asset','transition','elements','background','layout'],'scene');if(typeof s.duration!=='number'||!Number.isFinite(s.duration)||s.duration<.2)throw Error('scene duration >= 0.2s');const d=s.duration,start=time;time+=d;
 const tr=s.transition||{type:i?style.transition:'cut',duration:i&&style.transition!=='cut'?Math.min(.35,d/2,brief.scenes[i-1].duration/2):0};
 const elements=s.elements||compactElements(s,i,brand,project,style,s.background||style.background);
 return {id:s.id||'scene-'+(i+1),start,end:time,background:s.background||style.background,transition:tr,elements,...(s.narration?{narration:s.narration}:{})};});
 const audio={voiceSpeed:1,voiceGain:1,musicGain:.12,ducking:true,lufs:-14,truePeak:-1.5,lra:9,bitrateKbps:192,cues:[],...brief.audio};
 project.duration=time;
 return validate({version:'1.0',project,brand,assets:brief.assets||[],audio,scenes,...(brief.captions?{captions:brief.captions}:{})},base,checkFiles);
}
