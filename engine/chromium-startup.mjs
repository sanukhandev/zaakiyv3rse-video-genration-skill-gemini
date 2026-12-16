import fs from 'node:fs/promises';
import {existsSync} from 'node:fs';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {run} from './process.mjs';

const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
export function startupOptions(env=process.env){
 function integer(name,fallback,min,max){const value=env[name]===undefined?fallback:Number(env[name]);if(!Number.isInteger(value)||value<min||value>max)throw Error(name+' must be an integer between '+min+' and '+max);return value;}
 return {timeout:integer('ZAAKIY_CHROME_STARTUP_MS',45000,1000,180000),attempts:integer('ZAAKIY_CHROME_STARTUP_ATTEMPTS',2,1,3)};
}
export async function findChrome(){
 const explicit=process.env.CHROME_PATH;
 if(explicit){await run(explicit,['--version'],{timeout:10000});return explicit;}
 const candidates=process.platform==='win32'?[path.join(process.env.PROGRAMFILES||'C:\\Program Files','Google','Chrome','Application','chrome.exe'),path.join(process.env['PROGRAMFILES(X86)']||'C:\\Program Files (x86)','Microsoft','Edge','Application','msedge.exe'),path.join(process.env.LOCALAPPDATA||'','Google','Chrome','Application','chrome.exe')]:process.platform==='darwin'?['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/Applications/Chromium.app/Contents/MacOS/Chromium']:['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/opt/google/chrome/chrome','/usr/bin/chromium','/usr/bin/chromium-browser'];
 const errors=[];
 for(const candidate of [...new Set([...candidates.filter(existsSync),'google-chrome','google-chrome-stable','chromium','chrome','msedge'])]){try{await run(candidate,['--version'],{timeout:5000});return candidate;}catch(e){errors.push(candidate+': '+e.message.split('\n')[0]);}}
 throw Error('No executable Chromium/Chrome found. Set CHROME_PATH. '+errors.join('; '));
}
export function debugPort(text){
 const match=String(text).trim().match(/^([0-9]+)(?:\r?\n|$)/);
 const value=match?Number(match[1]):0;
 return Number.isInteger(value)&&value>0&&value<=65535?value:null;
}
export function stderrPort(text){
 const matches=[...String(text).matchAll(/DevTools listening on ws:\/\/(?:127\.0\.0\.1|localhost|\[::1\]):([0-9]+)\/devtools\/browser\//g)];
 return matches.length?debugPort(matches.at(-1)[1]):null;
}
export function chromeFlags(profile,env=process.env,uid=process.getuid?.()){
 const unsafe=env.ZAAKIY_UNSAFE_NO_SANDBOX==='1';
 if(uid===0&&!unsafe)throw Error('Run as non-root with Chromium sandbox, or explicitly opt in via ZAAKIY_UNSAFE_NO_SANDBOX=1 in an isolated disposable container.');
 const flags=['--headless=new','--disable-dev-shm-usage','--no-first-run','--no-default-browser-check','--disable-background-networking','--disable-background-timer-throttling','--disable-renderer-backgrounding','--remote-debugging-address=127.0.0.1','--remote-debugging-port=0','--enable-logging=stderr','--user-data-dir='+profile,'about:blank'];
 if(unsafe)flags.unshift('--no-sandbox');
 return flags;
}
function localPageUrl(value,port){
 try{const u=new URL(value);if(u.protocol==='ws:'&&['127.0.0.1','localhost','[::1]'].includes(u.hostname)&&Number(u.port)===port&&u.pathname.startsWith('/devtools/page/'))return u.href;}catch{}
 return null;
}
async function startOnce(chrome,work,worker,timeout){
 // Validate sandbox policy before allocating profile or child process.
 chromeFlags(work);
 const profile=await fs.mkdtemp(path.join(work,'chrome-'+worker+'-'));
 const flags=chromeFlags(profile);
 let proc,ws,stderr='',stdout='',startError,lastProbe='',stage='spawn',stopping;
 const stop=()=>stopping??=(async()=>{
  try{ws?.close();}catch{}
  if(proc&&proc.pid&&proc.exitCode===null&&proc.signalCode===null){
   const exited=new Promise(resolve=>proc.once('exit',resolve));
   proc.kill();await Promise.race([exited,sleep(1500)]);
   if(proc.exitCode===null&&proc.signalCode===null){proc.kill('SIGKILL');await Promise.race([exited,sleep(1500)]);}
  }
  await fs.rm(profile,{recursive:true,force:true,maxRetries:3}).catch(()=>{});
 })();
 try{
  proc=spawn(chrome,flags,{stdio:['ignore','pipe','pipe'],windowsHide:true});
  proc.on('error',e=>{startError=e;});proc.stderr.on('data',x=>{stderr=(stderr+x).slice(-12000);});proc.stdout.on('data',x=>{stdout=(stdout+x).slice(-4000);});
  const deadline=Date.now()+timeout;let port=null,target=null;
  stage='DevTools readiness';
  while(Date.now()<deadline){
   if(startError)throw startError;
   if(proc.exitCode!==null||proc.signalCode!==null)throw Error('browser exited before ready (code='+proc.exitCode+', signal='+proc.signalCode+')');
   if(!port){try{port=debugPort(await fs.readFile(path.join(profile,'DevToolsActivePort'),'utf8'));}catch{}port??=stderrPort(stderr+'\n'+stdout);}
   if(port){try{const response=await fetch('http://127.0.0.1:'+port+'/json/list',{signal:AbortSignal.timeout(Math.max(1,Math.min(1500,deadline-Date.now())))});if(!response.ok)throw Error('HTTP '+response.status);const targets=await response.json();target=targets.find(x=>x.type==='page'&&localPageUrl(x.webSocketDebuggerUrl,port));if(target)break;lastProbe='no page target';}catch(e){lastProbe=e.message;}}
   await sleep(100);
  }
  if(!target)throw Error('startup timed out after '+timeout+'ms; port='+String(port)+'; last probe='+lastProbe);
  stage='WebSocket handshake';
  ws=new WebSocket(localPageUrl(target.webSocketDebuggerUrl,port));
  await new Promise((resolve,reject)=>{const done=(error)=>{clearTimeout(timer);ws.removeEventListener('open',onOpen);ws.removeEventListener('error',onError);ws.removeEventListener('close',onClose);error?reject(error):resolve();};const onOpen=()=>done(),onError=()=>done(Error('WebSocket error')),onClose=()=>done(Error('WebSocket closed before ready'));const timer=setTimeout(()=>done(Error('WebSocket open timed out')),Math.max(1,Math.min(10000,deadline-Date.now())));ws.addEventListener('open',onOpen,{once:true});ws.addEventListener('error',onError,{once:true});ws.addEventListener('close',onClose,{once:true});});
  return {ws,stop};
 }catch(e){await stop();throw Error('Chromium '+stage+' failed: '+e.message+'\nExecutable: '+chrome+'\nSandbox: '+(process.env.ZAAKIY_UNSAFE_NO_SANDBOX==='1'?'explicitly disabled':'enabled')+'\nExit: '+String(proc?.exitCode)+'; signal: '+String(proc?.signalCode)+'\nStderr tail:\n'+(stderr||'(empty)')+'\nStdout tail:\n'+(stdout||'(empty)'),{cause:e});}
}
export async function connectChromium(chrome,work,worker=0){
 chromeFlags(work);const {timeout,attempts}=startupOptions();const errors=[];
 for(let attempt=1;attempt<=attempts;attempt++){try{return await startOnce(chrome,work,worker,timeout);}catch(e){errors.push('Attempt '+attempt+'/'+attempts+': '+e.message);if(attempt<attempts){console.error(errors.at(-1));await sleep(300*attempt);}}}
 throw Error(errors.join('\n---\n'));
}
