import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import ts from 'typescript';
const require=createRequire(import.meta.url),calls=[],events=[];
globalThis.window={dispatchEvent:event=>events.push(event.type)};
globalThis.sessionStorage={removeItem(){}};globalThis.localStorage={setItem(){}};
const api={get:async(url,config)=>{calls.push({url,config});return {data:{data:{eligible:true}}};},post:async(url,data,config)=>{calls.push({url,data,config});return {data:{data:{id:'request',signedUrl:'https://example.invalid/upload'}}};},patch:async(url,data,config)=>{calls.push({url,data,config});return {data:{data:{id:'request',version:2}}};},delete:async(url,config)=>{calls.push({url,config});return {data:{data:{}}};}};
const source=await readFile(new URL('../src/services/refund-requests.service.ts',import.meta.url),'utf8'),module={exports:{}};
new Function('require','module','exports',ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText)(id=>id==='./api'?{__esModule:true,default:api}:require(id),module,module.exports);
const {refundRequestsService:service,EVIDENCE_PRIVACY}=module.exports;
test('refund actions retain expected version/idempotency key and invalidate order views',async()=>{
 const input={version:1,mutationKey:'test-key',action:'INITIATED'};await service.action('request',input);
 assert.deepEqual(calls.at(-1).data,input);assert.equal(calls.at(-1).config.timeout,30000);assert(events.includes('fy:orders-changed'));assert(events.includes('fy:refund-requests-changed'));
});
test('upload reservation sends only metadata to the backend, not file bytes',async()=>{
 const file=new File(['dummy evidence'],'photo.png',{type:'image/png'});await service.reserve('request',file,'image/png');
 assert.deepEqual(calls.at(-1).data,{name:'photo.png',mime:'image/png',size:file.size});assert(!JSON.stringify(calls.at(-1).data).includes('dummy evidence'));
});
test('manual deletion has explicit confirmation and refreshes the storage widget',async()=>{
 await service.deleteEvidence('request',false);assert.deepEqual(calls.at(-1).data,{confirm:true,confirmOpen:false});assert(events.includes('fy:photo-storage-changed'));assert(!/automatically|3 to 5/.test(EVIDENCE_PRIVACY));
});
