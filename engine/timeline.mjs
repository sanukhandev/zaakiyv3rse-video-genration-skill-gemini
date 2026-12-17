// Shared pure timeline for the capture host and browser. Times remain narration-aligned.
export function intervalIndex(items,t){let lo=0,hi=items.length-1;const at=t+1e-9;while(lo<=hi){const mid=(lo+hi)>>1,s=items[mid];if(at<s.start)hi=mid-1;else if(at>=s.end)lo=mid+1;else return mid;}return -1;}
export function sceneClock(scene,t){const d=scene.end-scene.start;return Math.max(0,Math.min(d-1e-7,t-scene.start));}
export function framePlan(scenes,t){
 const i=intervalIndex(scenes,t);if(i<0)throw Error('Frame outside scene timeline');
 // Default: transition begins on incoming scene boundary, with outgoing ambient
 // motion continuing through its handle. Optional pre-roll uses real outgoing time.
 const current=scenes[i],next=scenes[i+1],incoming=current.transition;
 if(next?.transition?.placement==='before'&&next.transition.type!=='cut'&&next.transition.duration>0&&t>=next.start-next.transition.duration){
  const tr=next.transition;return {incoming:i+1,outgoing:i,progress:(t-(next.start-tr.duration))/tr.duration,transition:tr,clocks:[{index:i,local:sceneClock(current,t),motionTime:Math.max(0,t-current.start)},{index:i+1,local:0,motionTime:0}]};
 }
 if(i>0&&incoming&&incoming.type!=='cut'&&incoming.placement!=='before'&&incoming.duration>0&&t<current.start+incoming.duration){
  return {incoming:i,outgoing:i-1,progress:(t-current.start)/incoming.duration,transition:incoming,clocks:[{index:i-1,local:sceneClock(scenes[i-1],t),motionTime:t-scenes[i-1].start},{index:i,local:sceneClock(current,t),motionTime:Math.max(0,t-current.start)}]};
 }
 return {incoming:i,outgoing:-1,progress:1,transition:{type:'cut',duration:0},clocks:[{index:i,local:sceneClock(current,t),motionTime:Math.max(0,t-current.start)}]};
}
export function mediaFrame(e,local,motionTime,fps,count){const st=e.start||0;const elapsed=e.end===undefined?motionTime-st:Math.min(local,motionTime)-st;const n=Math.max(0,Math.floor(((e.mediaOffset||0)+elapsed)*fps+1e-6));return e.loop?n%count:Math.min(n,count-1);}
export function transitionState(tr,p){const t=Math.max(0,Math.min(1,p));const u=t*t*(3-2*t);const incoming={},outgoing={};switch(tr.type){
 case 'crossfade':incoming.opacity=u;break;
 case 'slide-left':case 'slide-right':case 'camera':{const d=tr.type==='slide-right'?-1:1;incoming.x=d*(1-u);outgoing.x=-d*u;if(tr.type==='camera'){incoming.scale=.94+.06*u;outgoing.scale=1-.06*u;}break;}
 case 'slide-up':incoming.y=1-u;outgoing.y=-u;break;
 case 'zoom':incoming.scale=.92+.08*u;incoming.opacity=u;break;
 case 'wipe':incoming.clip='inset(0 '+100*(1-u)+'% 0 0)';break;
 case 'iris':incoming.clip='circle('+Math.SQRT2*100*u+'% at 50% 50%)';break;
 }return {incoming,outgoing};}
