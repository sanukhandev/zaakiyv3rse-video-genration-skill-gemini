import {readableColor} from './creative-quality.mjs';
// All geometry is normalized to the viewport; font sizes use logical width.
// This deliberately estimates copy fit; browser overflow QA remains authoritative.
export function fitCopy(text,box,project,target,minimum){
 const aspect=project.height/project.width;
 const fits=size=>{
  const maxChars=Math.max(1,Math.floor(box.width/(size*.65)));
  const lines=String(text).split('\n').reduce((n,line)=>n+Math.max(1,Math.ceil(Array.from(line).length/maxChars)),0);
  return lines*size*1.22<=box.height*aspect;
 };
 let size=target;
 while(size>minimum&&!fits(size))size=Math.max(minimum,size-2);
 return size;
}
export function compactElements(scene,index,brand,project,style,background){
 const z=brand.guidelines.safeZone;
 const left=z.left*1000,right=(1-z.right)*1000,top=z.top*1000,bottom=(1-z.bottom)*1000;
 const w=right-left,h=bottom-top,portrait=project.height>project.width;
 const layout=scene.layout||'auto';
 if(!['auto','hero-top','hero-bottom','split','text-focus'].includes(layout))throw Error('unknown compact layout '+layout);
 const gap=Math.min(24,h*.05),box=(x,y,width,height)=>({x,y,width,height});
 const heroTop=layout==='hero-top'||(layout==='auto'&&index%2===0);
 let title,sub,hero;
 if(scene.asset&&layout!=='text-focus'){
  if(!portrait&&(layout==='split'||layout==='auto')){
   const gw=Math.min(38,w*.05),tw=(w-gw)*.48,hw=w-gw-tw;
   const textLeft=index%2===0;
   const tx=textLeft?left:left+hw+gw,hx=textLeft?left+tw+gw:left;
   title=box(tx,top+h*.16,tw,h*.36);
   sub=box(tx,top+h*.55,tw,h*.23);
   hero=box(hx,top,hw,h);
  }else if(heroTop||layout==='split'){
   hero=box(left,top,w,h*.49);
   title=box(left,top+h*.51+gap*.15,w,h*.25);
   sub=box(left,top+h*.79,w,h*.19);
  }else{
   title=box(left,top,w,h*.25);
   sub=box(left,top+h*.27,w,h*.18);
   hero=box(left,top+h*.49,w,h*.51);
  }
 }else{
  const shift=!scene.subtitle?(index%2===0?.26:.37):(index%2===0?.16:.28);
  title=box(left,top+h*shift,w,h*.34);
  sub=box(left,top+h*(shift+.37),w,h*.23);
 }
 const minFont=Math.max(8,Math.round(30*Math.min(project.width,project.height)/1080/project.width*1000));
 const target=Math.max(minFont,Math.min(portrait?92:72,Math.round(Math.min(w*.14,h*project.height/project.width*.18))));
 const subTarget=Math.max(minFont,Math.round(target*.55));
 const d=scene.duration,entrance=Math.min(.45,d/2),titleDelay=hero&&hero.y<title.y?Math.min(.24,d*.2):0,heroDelay=hero&&hero.y>title.y?Math.min(.35,d*.2):0;
 const align=scene.asset&&portrait?'center':(!scene.asset&&index%2===1?'center':'left');
 const result=[];
 if(scene.title)result.push({id:'title',type:'text',text:scene.title,...title,fontSize:fitCopy(scene.title,title,project,target,minFont),weight:brand.fonts.display.weight||700,align,color:readableColor(brand.theme,background,brand.theme.text),start:titleDelay,enter:{preset:style.enter,duration:entrance}});
 if(scene.subtitle)result.push({id:'subtitle',type:'text',text:scene.subtitle,...sub,fontSize:fitCopy(scene.subtitle,sub,project,subTarget,minFont),font:'body',weight:brand.fonts.body.weight||500,align,color:readableColor(brand.theme,background,brand.theme.muted),start:Math.min(d*.5,titleDelay+Math.min(d*.15,.4)),enter:{preset:'fade',duration:Math.min(.3,d*.35)}});
 if(hero)result.unshift({id:'hero',type:'image',asset:scene.asset,...hero,fit:'contain',start:heroDelay,enter:{preset:'fade',duration:entrance}});
 if(!result.length)throw Error('compact scene requires title, subtitle, asset or custom elements');
 return result;
}
