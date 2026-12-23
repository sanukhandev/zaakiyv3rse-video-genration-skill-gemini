// Deterministic 2D cutout rig. Joint angles are in degrees.
const rigPoses={
 rest:{yaw:0,head:0,body:0,upper:-8,fore:-12,backUpper:8,backFore:12,thigh:0,shin:0,backThigh:0,backShin:0,gait:0,talk:0,drop:0,strike:0},
 walk:{head:1,body:5,upper:0,fore:-15,backUpper:0,backFore:-12,thigh:0,shin:0,backThigh:0,backShin:0,gait:1,talk:0,drop:0},
 listen:{head:-13,body:5,upper:-62,fore:-76,backUpper:9,backFore:10,thigh:0,shin:0,backThigh:0,backShin:0,gait:0,talk:0,drop:0},
 'look-left':{head:-12,yaw:-1,body:-5},'look-right':{head:12,yaw:1,body:5},
 'raise-hand':{upper:-125,fore:-25,head:4},
 point:{upper:-78,fore:0,head:4,body:5},
 'strike-drum':{upper:22,fore:52,backUpper:-35,backFore:65,strike:1},
 speak:{head:3,talk:1,upper:-22,fore:-18},
 recoil:{head:-15,body:-15,upper:-55,fore:-35,backUpper:-40,backFore:-30,thigh:8,backThigh:-10},
 crouch:{body:10,head:-6,thigh:28,shin:-48,backThigh:23,backShin:-42,drop:18}
};
export const characterPoseNames=Object.keys(rigPoses);
const poseValues=name=>({...rigPoses.rest,...rigPoses[name]});
export function characterPose(keys=[],time=0){
 if(!keys.length)return poseValues('rest');
 let i=0;while(i+1<keys.length&&time>=keys[i+1].at)i++;
 const a=poseValues(keys[i].pose);if(time<=keys[i].at||i===keys.length-1)return a;
 const b=poseValues(keys[i+1].pose),u=Math.max(0,Math.min(1,(time-keys[i].at)/(keys[i+1].at-keys[i].at))),v=u*u*(3-2*u);
 return Object.fromEntries(Object.keys(a).map(k=>[k,a[k]+(b[k]-a[k])*v]));
}
export function characterOffset(keys,time){
 if(!keys.length)return {x:0,y:0};
 const filled=[];let x=0,y=0;for(const k of keys){x=k.x??x;y=k.y??y;filled.push({at:k.at,x,y});}
 let i=0;while(i+1<filled.length&&time>=filled[i+1].at)i++;
 const a=filled[i],b=filled[i+1];if(!b||time<=a.at)return {x:a.x,y:a.y};
 const t=(time-a.at)/(b.at-a.at),u=t*t*(3-2*t);return {x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u};
}
export function characterFrame(keys,time,seed=0){
 const p=characterPose(keys,time),phase=time*Math.PI*2*1.65+seed*.37,step=Math.sin(phase)*p.gait;
 return {...p,head:p.head+Math.sin(time*2+seed)*1.2,body:p.body+Math.cos(phase)*p.gait*1.8,
 upper:p.upper-step*29,backUpper:p.backUpper+step*29,thigh:p.thigh+step*32,backThigh:p.backThigh-step*32,
 shin:p.shin-Math.max(0,-Math.cos(phase))*p.gait*26,backShin:p.backShin-Math.max(0,Math.cos(phase))*p.gait*26,
 bob:Math.abs(Math.cos(phase))*p.gait*3,blink:(time+seed*.17)%3.7>3.53,
 mouth:p.talk*(.25+.75*Math.abs(Math.sin(time*15)))};
}
// Solve two arm segments in the torso coordinate system for drum contact.
export function drumArmAngles(upper,fore){
 const rad=Math.PI/180, a=upper*rad,b=(upper+fore)*rad;
 const target={x:26-44*Math.sin(a)-51*Math.sin(b),y:-81+44*Math.cos(a)+51*Math.cos(b)};
 const dx=target.x+27,dy=target.y+81,l1=44,l2=51;
 const cos=Math.max(-1,Math.min(1,(dx*dx+dy*dy-l1*l1-l2*l2)/(2*l1*l2)));
 const elbow=Math.acos(cos),shoulder=Math.atan2(-dx,dy)-Math.atan2(l2*Math.sin(elbow),l1+l2*Math.cos(elbow));
 return {upper:shoulder/rad,fore:elbow/rad};
}
export function drawCharacter(parent,config,makeSvg){
 const c={skin:'#ae704b',hair:'#d2c8b6',cloth:'#343d58',accent:'#b74e35',trim:'#d7a94e',...config.palette};
 const v=makeSvg('svg',{viewBox:'0 0 240 420',preserveAspectRatio:'xMidYMax meet'},parent);
 const add=(tag,attrs,par)=>makeSvg(tag,attrs,par);
 const group=par=>add('g',{},par);
 const path=(par,d,fill,stroke='#382c30',sw=2)=>add('path',{d,fill,stroke,'stroke-width':sw,'stroke-linejoin':'round','stroke-linecap':'round'},par);
 const oval=(par,x,y,rx,ry,fill)=>add('ellipse',{cx:x,cy:y,rx,ry,fill},par);
 const defs=add('defs',{},v),grad=add('linearGradient',{id:'shade-'+config.uid,x1:'0%',y1:'0%',x2:'100%',y2:'100%'},defs);
 add('stop',{offset:'0%','stop-color':c.skin},grad);add('stop',{offset:'100%','stop-color':'#70452f'},grad);
 const skin='url(#shade-'+config.uid+')';
 const facing=group(v);if(config.facing==='left')facing.setAttribute('transform','translate(240 0) scale(-1 1)');
 const bodyRoot=group(facing);
 const leg=(par,back)=>{
  const hip=group(par);hip.setAttribute('transform','translate(0 0)');
  path(hip,'M-19 0 Q-25 35 -17 74 L17 74 Q24 38 18 0Z',back?c.cloth:c.cloth);
  const knee=group(hip);knee.setAttribute('transform','translate(0 70)');
  path(knee,'M-17 -4 L17 -4 Q22 28 13 62 L-15 62 Q-22 30 -17 -4Z',c.cloth);
  path(knee,'M-15 53 L14 53 L14 61 L-15 61Z',c.trim);
  path(knee,'M-12 60 L12 60 L17 68 Q32 70 33 77 Q12 82 -16 76Z',skin);
  return {hip,knee};
 };
 const rearLeg=leg(bodyRoot,true),frontLeg=leg(bodyRoot,false);
 const torso=group(bodyRoot);
 path(torso,'M-33 -88 Q-18 -101 4 -99 Q29 -100 36 -82 L29 -12 Q4 3 -31 -9Z',c.cloth);
 path(torso,'M-8 -100 L9 -100 L20 -34 L-1 -13Z',c.accent);
 path(torso,'M-31 -13 Q0 -3 30 -15 L31 -4 Q0 7 -32 -3Z',c.trim);
 if(config.variant==='elder')path(torso,'M-26 -91 L-14 -97 L-8 -12 L-24 -10Z',c.accent,c.trim,3);
 const arm=(par,back)=>{
  const upper=group(par);
  path(upper,'M-12 -6 Q-20 15 -12 47 L10 48 Q16 17 11 -6Z',c.cloth);
  const fore=group(upper);fore.setAttribute('transform','translate(0 44)');
  path(fore,'M-11 -3 L10 -3 Q14 18 8 39 L-9 39 Q-15 14 -11 -3Z',c.cloth);
  path(fore,'M-10 32 L9 32 L9 40 L-10 40Z',c.trim);
  path(fore,'M-8 39 Q-13 48 -6 56 L1 60 Q10 58 10 51 L7 40Z',skin);
  return {upper,fore};
 };
 const rearArm=arm(torso,true),frontArm=arm(torso,false);
 let drum=null;
 if(config.prop==='drum'){
  drum=group(frontArm.fore);drum.setAttribute('transform','translate(0 51) rotate(-22)');
  path(drum,'M-27 -11 Q0 -2 27 -11 L27 12 Q0 4 -27 12Z',c.accent,c.trim,3);
  oval(drum,-27,0,5,13,c.trim);oval(drum,27,0,5,13,c.trim);
  for(let x=-20;x<20;x+=10)path(drum,`M${x} -8 l10 17`,'none',c.trim,1.5);
 }
 const head=group(torso);
 path(head,'M-10 0 L-9 -18 L10 -18 L13 0Z',skin);
 oval(head,0,-43,30,35,c.hair);
 path(head,'M-23 -55 Q-19 -77 5 -74 Q27 -72 29 -49 L35 -40 L26 -36 Q23 -15 5 -14 Q-18 -16 -23 -37Z',skin);
 oval(head,-23,-41,6,9,skin);
 const eyes=group(head);
 path(eyes,'M-11 -47 Q-4 -53 3 -47 M11 -48 Q19 -53 25 -47','none','#3b2a28',2.5);
 const lids=group(eyes);
 oval(lids,-3,-44,4.2,5,'#e7d5bb');oval(lids,19,-44,4,5,'#e7d5bb');
 oval(lids,-1,-44,2.1,3.4,'#252023');oval(lids,21,-44,2.1,3.4,'#252023');
 path(head,'M7 -44 L11 -34 L6 -32','none','#754632',2);

 if(config.variant==='elder'){
  path(head,'M-19 -31 Q-12 -22 1 -22 Q12 -17 24 -29 Q24 -5 5 12 Q-10 3 -19 -31Z',c.hair);
  path(head,'M-5 -29 Q5 -35 12 -28 Q20 -35 25 -29','none',c.hair,4);
 }
 path(head,'M-28 -60 Q-34 -77 -21 -83 Q0 -96 23 -81 Q32 -76 30 -62 Q0 -68 -28 -60Z',c.accent);
 path(head,'M-27 -70 Q1 -80 27 -70','none',c.trim,5);
 const mouth=oval(head,12,-25,6,2,'#432627');
 const rotate=(el,x,y,deg)=>el.setAttribute('transform',`translate(${x} ${y}) rotate(${deg})`);
 return f=>{
  bodyRoot.setAttribute('transform',`translate(120 ${270+f.drop-f.bob})`);
  rotate(rearLeg.hip,-10,0,f.backThigh);rearLeg.knee.setAttribute('transform',`translate(0 70) rotate(${f.backShin})`);
  rotate(frontLeg.hip,10,0,f.thigh);frontLeg.knee.setAttribute('transform',`translate(0 70) rotate(${f.shin})`);
  torso.setAttribute('transform',`rotate(${f.body})`);
  const hit=config.prop==='drum'?drumArmAngles(f.upper,f.fore):{upper:f.backUpper,fore:f.backFore};
  rotate(rearArm.upper,-27,-81,f.backUpper+(hit.upper-f.backUpper)*f.strike);rearArm.fore.setAttribute('transform',`translate(0 44) rotate(${f.backFore+(hit.fore-f.backFore)*f.strike})`);
  rotate(frontArm.upper,26,-81,f.upper);frontArm.fore.setAttribute('transform',`translate(0 44) rotate(${f.fore})`);
  head.setAttribute('transform',`translate(${f.yaw*5} -98) rotate(${f.head}) scale(${1-Math.abs(f.yaw)*.13} 1)`);
  lids.setAttribute('transform',f.blink?'translate(0 -44) scale(1 .12) translate(0 44)':'');
  mouth.setAttribute('ry',String(2+f.mouth*4));
 };
}
