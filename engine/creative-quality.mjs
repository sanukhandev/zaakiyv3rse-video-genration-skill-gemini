// Advisory, deterministic creative checks. These are not a substitute for viewing the render.
const textTypes=new Set(['text','code','counter','notification']);
export function contrastRatio(a,b){
 const lum=c=>{if(!/^#[0-9a-f]{6}$/i.test(c||''))return NaN;const v=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return .2126*v[0]+.7152*v[1]+.0722*v[2];};
 const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);
}
export function sceneColors(theme,background){
 if(background==='solid'||background==='studio')return [theme.background];
 if(background==='glow-grid')return [theme.background,theme.glow,theme.surface];
 return [theme.background,theme.glow];
}
export function readableColor(theme,background,preferred){
 const colors=sceneColors(theme,background);
 const score=c=>Math.min(...colors.map(bg=>contrastRatio(c,bg)));
 return [preferred,theme.text,'#FFFFFF','#111111'].find(c=>score(c)>=4.5)||[preferred,theme.text,'#FFFFFF','#111111'].sort((a,b)=>score(b)-score(a))[0];
}
const intersects=(a,b)=>Math.max(0,Math.min(a.x+a.width,b.x+b.width)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.y+a.height,b.y+b.height)-Math.max(a.y,b.y));
const activeAfter=(e,d,t)=>{
 const st=e.start??0,en=e.end??d;
 if(en<=t)return false;
 if(st>=t&&st<d)return true;
 if(e.exit&&en-(e.exit.duration??.4)<d&&en>t)return true;
 if(e.enter&&st+(e.enter.duration??.45)>t)return true;
 if(e.motion&&e.motion.preset!=='none')return true;
 return ['waveform','particles','progress'].includes(e.type)||(e.type==='video'&&e.loop===true);
};
export function assessCreative(p){
 const q=p.project,b=p.brand, warnings=[];
 const add=(code,scene,element,message)=>warnings.push({code,scene,...(element?{element}:{}),message});
 const minFont=30*Math.min(q.width,q.height)/1080/q.width*1000;
 for(const [i,s] of p.scenes.entries()){
  const d=s.end-s.start, text=s.elements.filter(e=>textTypes.has(e.type)&&!e.decorative&&(e.opacity??1)>0);
  for(const e of text){
   if((e.fontSize??54)<minFont)add('small-text',s.id,e.id,'Text is below the advisory 30px-at-1080-short-edge reference.');
   if((e.opacity??1)<.85)add('dim-text',s.id,e.id,'Essential text has reduced opacity; inspect legibility.');
   // Exact only for declared solid fills. Gradients/media/compositing require visual review.
   if(e.background||s.background==='solid'){
    const bg=e.background||b.theme.background;
    for(const fg of [e.color||b.theme.text,...(e.highlight?[b.theme.primary]:[])]){
     const ratio=contrastRatio(fg,bg);
     if(ratio<4.5)add('low-contrast',s.id,e.id,'Declared text/background contrast '+ratio.toFixed(2)+':1 is below advisory 4.5:1.');
    }
   }
  }
  for(let a=0;a<text.length;a++)for(let j=a+1;j<text.length;j++){
   const x=text[a],y=text[j],overlap=Math.min(x.end??d,y.end??d)-Math.max(x.start??0,y.start??0);
   if(overlap>.25&&intersects(x,y)>.15*Math.min(x.width*x.height,y.width*y.height))add('possible-text-collision',s.id,x.id+' / '+y.id,'Authored text boxes overlap in space and time; inspect actual glyphs and transforms.');
  }
  if(i<p.scenes.length-1&&d>=4&&!(s.camera||[]).some(k=>k.at>d*.6)&&!s.elements.some(e=>activeAfter(e,d,d*.6)||e.type==='video'))add('possible-static-hold',s.id,null,'No authored late-scene visual development detected; inspect pacing. Intentional holds are allowed.');
 }
 return {method:'static-advisory',warnings,limitations:['Text contrast is checked against declared solid fills, not sampled imagery.','Box collision and pacing checks are heuristics; inspect actual playback.','Speech semantics, pronunciation and phrase alignment require measured host audio and human review.']};
}
