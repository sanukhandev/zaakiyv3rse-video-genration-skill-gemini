import {spawn} from 'node:child_process';import path from 'node:path';
export function videoArgs(q){return ['-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-threads','4','-preset',q.preset,'-profile:v','high','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-color_range','tv'];}
// Producers await their own frame acknowledgement, so at most one frame per worker
// waits in the reorder queue. Failure rejects every producer and terminates FFmpeg.
export function createFrameEncoder(q,work,total){
 const file=path.join(work,'stream-video.mp4'),bin=process.env.FFMPEG_PATH||'ffmpeg';
 const child=spawn(bin,['-hide_banner','-nostdin','-y','-f','image2pipe','-framerate',String(q.fps),'-vcodec',q.quality==='jpeg'?'mjpeg':'png','-i','pipe:0',...videoArgs(q),'-crf',String(q.crf),'-an',file],{windowsHide:true,stdio:['pipe','ignore','pipe']});
 let cursor=0,pumping=false,failed=null,stderr='',closing=false;const waiting=new Map();
 const abort=(error)=>{if(failed)return;failed=error instanceof Error?error:Error(String(error));for(const item of waiting.values())item.reject(failed);waiting.clear();child.stdin.destroy();if(child.exitCode===null)child.kill();};
 child.stderr.on('data',x=>{stderr=(stderr+x).slice(-4000);});
 child.stdin.on('error',abort);child.on('error',abort);
 const exited=new Promise(resolve=>{child.on('close',code=>{if(code!==0||!closing)abort(Error('Streaming encoder exited '+code+' '+stderr));resolve(code);});});
 const pump=async()=>{if(pumping||failed)return;pumping=true;try{while(waiting.has(cursor)&&!failed){const item=waiting.get(cursor);await new Promise((resolve,reject)=>child.stdin.write(item.bytes,err=>err?reject(err):resolve()));if(failed)break;waiting.delete(cursor++);item.resolve();}}catch(e){abort(e);}finally{pumping=false;}};
 return {file,submit(n,bytes){if(failed)return Promise.reject(failed);if(closing||!Number.isInteger(n)||n<cursor||n>=total||waiting.has(n))return Promise.reject(Error('Invalid or duplicate frame '+n));return new Promise((resolve,reject)=>{waiting.set(n,{bytes,resolve,reject});void pump();});},abort,async finish(){if(failed){await exited;throw failed;}if(cursor!==total||waiting.size){abort(Error('Incomplete stream '+cursor+'/'+total));await exited;throw failed;}closing=true;child.stdin.end();await exited;if(failed)throw failed;return file;},async dispose(){if(!closing&&!failed)abort(Error('Render cancelled'));await exited;}};
}
