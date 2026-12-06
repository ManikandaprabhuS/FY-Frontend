import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
const source=readFileSync(new URL('../src/services/session-sync.ts',import.meta.url),'utf8');
const js=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,esModuleInterop:true}}).outputText;
function setup(){
 const listeners=new Map(),docListeners=new Map();let tick,expired=0,calls=0,me=async()=>({id:'one'});
 const state={isAuthenticated:true,token:'session-one',user:{id:'one'},expireSession(){expired++;state.isAuthenticated=false;state.token=null;}};
 const win={setInterval(fn,ms){assert.equal(ms,30000);tick=fn;return 1;},addEventListener(k,fn){listeners.set(k,fn);},removeEventListener(k){listeners.delete(k);}};
 const doc={hidden:false,addEventListener(k,fn){docListeners.set(k,fn);},removeEventListener(k){docListeners.delete(k);}};
 const mod={exports:{}};new Function('require','module','exports','window','document','clearInterval',js)(name=>name==='axios'?{isAxiosError:e=>e.axios===true}:name==='./auth.service'?{authService:{me:()=>{calls++;return me();}}}:{useAuthStore:{getState:()=>state}},mod,mod.exports,win,doc,()=>{tick=null;});
 const stop=mod.exports.startSessionSync();return{state,doc,listeners,docListeners,stop,setMe:fn=>{me=fn;},tick:()=>tick?.(),calls:()=>calls,expired:()=>expired,storage:id=>listeners.get('storage')?.({key:'fy_global_logout',newValue:JSON.stringify({userId:id,at:Date.now()})})};
}
const flush=()=>new Promise(resolve=>setImmediate(resolve)),unauthorized=()=>Promise.reject({axios:true,response:{status:401}});
test('other-device validation expires a revoked session',async()=>{const f=setup();f.setMe(unauthorized);f.tick();await flush();assert.equal(f.expired(),1);f.stop();});
test('same-account storage event validates even in a hidden tab; other accounts are untouched',async()=>{const f=setup();f.doc.hidden=true;f.setMe(unauthorized);f.storage('other');assert.equal(f.calls(),0);f.storage('one');await flush();assert.equal(f.expired(),1);f.stop();});
test('hidden periodic checks and signed-out users do not make requests',async()=>{const f=setup();f.doc.hidden=true;f.tick();f.doc.hidden=false;f.state.isAuthenticated=false;f.tick();await flush();assert.equal(f.calls(),0);f.stop();});
test('network and server errors do not log out a valid session',async()=>{const f=setup();f.setMe(()=>Promise.reject({axios:true,response:{status:500}}));f.tick();await flush();assert.equal(f.expired(),0);f.stop();});
test('concurrent checks dedupe and stale errors cannot expire a replacement session',async()=>{const f=setup();let reject;f.setMe(()=>new Promise((_,r)=>{reject=r;}));f.tick();f.tick();assert.equal(f.calls(),1);f.state.token='replacement';reject({axios:true,response:{status:401}});await flush();assert.equal(f.expired(),0);f.stop();});
test('focus/reconnect validate, teardown removes listeners and ignores pending errors',async()=>{const f=setup();let reject;f.setMe(()=>new Promise((_,r)=>{reject=r;}));f.listeners.get('focus')();f.stop();reject({axios:true,response:{status:401}});await flush();assert.equal(f.expired(),0);assert.equal(f.listeners.size,0);assert.equal(f.docListeners.size,0);});
