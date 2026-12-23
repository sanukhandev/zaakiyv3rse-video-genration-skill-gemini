// Resolve visual event times on the same global timeline used by the audio mixer.
export function resolveCues(project){
 return project.audio.cues.map(c=>{
  if((c.at!==undefined)===Boolean(c.sync))throw Error('cue must specify exactly one of at or sync');
  if(!c.sync){if(c.offset!==undefined)throw Error('cue offset requires sync');return {...c};}
  const {scene,element,event}=c.sync,s=project.scenes.find(x=>x.id===scene);
  const e=s?.elements.find(x=>x.id===element),marker=e?.character?.events?.find(x=>x.id===event);
  if(!s||e?.type!=='character'||!marker)throw Error(`unknown sound sync event ${scene}/${element}/${event}`);
  return {...c,at:s.start+(e.start||0)+marker.at+(c.offset||0)};
 });
}
