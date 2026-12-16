import fs from 'node:fs';import {validate} from './schema.mjs';
const brandDefault=JSON.parse(fs.readFileSync(new URL('../presets/brand.default.json',import.meta.url),'utf8'));
export const profiles=Object.freeze({draft:{width:540,height:960,scale:1,fps:24,crf:23,preset:'veryfast',quality:'jpeg',jpegQuality:90},'social-hd':{width:1080,height:1920,scale:1,fps:30,crf:18,preset:'fast',quality:'png'},ultra:{width:2160,height:3840,scale:2,fps:30,crf:18,preset:'fast',quality:'png'}});
const styles={'minimal-premium':{background:'solid',enter:'fade',transition:'crossfade'},'clean-tech':{background:'gradient',enter:'slide-up',transition:'wipe'},editorial:{background:'solid',enter:'stagger',transition:'cut'},'cinematic-story':{background:'radial',enter:'fade',transition:'crossfade'},'product-showcase':{background:'gradient',enter:'scale',transition:'zoom'}};
function check(o,allowed,label){if(!o||typeof o!=='object'||Array.isArray(o))throw Error(label+' must be object');for(const k of Object.keys(o))if(!allowed.includes(k))throw Error(label+': unknown '+k);}
export function compileBrief(brief,base,checkFiles=true){
 check(brief,['version','title','locale','profile','style','brand','project','audio','assets','captions','scenes'],'brief');
 if(brief.version!==2)throw Error('compact version must be 2');const profileName=brief.profile||'social-hd',styleName=brief.style||'minimal-premium';const profile=Object.hasOwn(profiles,profileName)?profiles[profileName]:null,style=Object.hasOwn(styles,styleName)?styles[styleName]:null;if(!profile||!style)throw Error('unknown profile/style');
 if(!Array.isArray(brief.scenes)||!brief.scenes.length||brief.scenes.length>100)throw Error('scenes required (1–100)');
 const brand=structuredClone(brief.brand||brandDefault);let time=0;
 const scenes=brief.scenes.map((s,i)=>{check(s,['id','duration','title','subtitle','narration','asset','transition','elements','background'],'scene');if(typeof s.duration!=='number'||!Number.isFinite(s.duration)||s.duration<.2)throw Error('scene duration >= 0.2s');const d=s.duration,start=time;time+=d;
 const tr=s.transition||{type:i?style.transition:'cut',duration:i&&style.transition!=='cut'?Math.min(.35,d/2,brief.scenes[i-1].duration/2):0};
 const z=brand.guidelines.safeZone,left=Math.max(100,z.left*1000),right=Math.min(900,(1-z.right)*1000),top=Math.max(120,z.top*1000),bottom=Math.min(790,(1-z.bottom)*1000),w=right-left,h=bottom-top;
 const elements=s.elements||[{id:'title',type:'text',text:s.title,x:left,y:top+h*.12,width:w,height:h*.32,fontSize:Math.min(78,w/9),align:'left',enter:{preset:style.enter,duration:Math.min(.45,d/2)}},...(s.subtitle?[{id:'subtitle',type:'text',text:s.subtitle,x:left,y:top+h*.48,width:w,height:h*.18,fontSize:34,weight:500,align:'left',color:brand.theme.muted,enter:{preset:'fade',duration:Math.min(.3,d/2)}}]:[]),...(s.asset?[{id:'hero',type:'image',asset:s.asset,x:left,y:top+h*.69,width:w,height:h*.3,fit:'contain'}]:[])];
 return {id:s.id||'scene-'+(i+1),start,end:time,background:s.background||style.background,transition:tr,elements,...(s.narration?{narration:s.narration}:{})};});
 const audio={voiceSpeed:1,voiceGain:1,musicGain:.12,ducking:true,lufs:-14,truePeak:-1.5,lra:9,bitrateKbps:192,cues:[],...brief.audio};
 const project={title:brief.title||'Untitled',locale:brief.locale||'en-US',direction:'auto',workers:4,seed:42,format:'mp4',...profile,...brief.project,duration:time};
 return validate({version:'1.0',project,brand,assets:brief.assets||[],audio,scenes,...(brief.captions?{captions:brief.captions}:{})},base,checkFiles);
}
