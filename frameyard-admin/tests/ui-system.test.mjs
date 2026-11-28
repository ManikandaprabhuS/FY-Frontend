import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import ts from 'typescript';
const require=createRequire(import.meta.url),React=require('react'),{renderToStaticMarkup}=require('react-dom/server');
const source=readFileSync(new URL('../src/components/ui/system/primitives.tsx',import.meta.url),'utf8'),mod={exports:{}};
const js=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText;
new Function('require','module','exports',js)(name=>name.endsWith('.css')?{}:require(name),mod,mod.exports);
const {Button,Input,Select,Textarea,Field,Toggle,ErrorState}=mod.exports,h=React.createElement;
test('buttons preserve native attributes, are safe by default and expose loading/disabled state',()=>{
 const html=renderToStaticMarkup(h(Button,{loading:true,name:'save','aria-label':'Save record'},'Save'));
 assert.match(html,/type="button"/);assert.match(html,/disabled=""/);assert.match(html,/aria-busy="true"/);assert.match(html,/name="save"/);assert.match(html,/aria-label="Save record"/);
 assert.match(renderToStaticMarkup(h(Button,{type:'submit',variant:'danger'},'Delete')),/type="submit"/);
});
test('native input/select/textarea constraints and identity are not replaced with custom validation',()=>{
 const html=renderToStaticMarkup(h(Input,{id:'address',name:'address',required:true,maxLength:200,value:'Existing value',readOnly:true,'aria-describedby':'existing-help'}));
 for(const value of ['id="address"','name="address"','required=""','maxLength="200"','value="Existing value"','aria-describedby="existing-help"'])assert(html.includes(value));
 assert.match(renderToStaticMarkup(h(Select,{name:'material',disabled:true},h('option',{},'Wood'))),/name="material"/);
 assert.match(renderToStaticMarkup(h(Textarea,{maxLength:500,defaultValue:'Keep this text'})),/Keep this text/);
});
test('field binds label/help/error without dropping a pre-existing description',()=>{
 const html=renderToStaticMarkup(h(Field,{id:'email',label:'Email',help:'Helper',error:'Invalid email'},h(Input,{'aria-describedby':'old-help'})));
 assert.match(html,/for="email"/);assert.match(html,/aria-describedby="old-help email-help email-error"/);assert.match(html,/aria-invalid="true"/);assert.match(html,/role="alert"/);
});
test('toggle remains a native checked checkbox and retry never runs during rendering',()=>{
 assert.match(renderToStaticMarkup(h(Toggle,{label:'Allow upload',checked:true,onChange:()=>{}})),/type="checkbox"/);
 let calls=0;const html=renderToStaticMarkup(h(ErrorState,{title:'Could not load',message:'Retry safely',heading:'h1',onRetry:()=>calls++}));assert.equal(calls,0);assert.match(html,/<h1>Could not load<\/h1>/);assert.match(html,/Try again/);
});
test('central semantic text/surface pairs meet AA and the layer/size tokens exist',()=>{
 const css=readFileSync(new URL('../src/styles/design-tokens.css',import.meta.url),'utf8'),get=name=>css.match(new RegExp('--fy-'+name+':(#[0-9a-f]{6})'))?.[1];
 const lum=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);
 for(const [fg,bg]of [['color-ink','color-surface'],['color-muted','color-surface'],['color-placeholder','color-surface'],...['success','warning','error','info'].map(value=>['color-'+value,'color-'+value+'-surface'])]){const a=lum(get(fg)),b=lum(get(bg));assert((Math.max(a,b)+.05)/(Math.min(a,b)+.05)>=4.5,fg);}
 for(const token of ['--fy-control-height:44px','--fy-icon-sm:16px','--fy-icon-md:20px','--fy-icon-lg:24px','--fy-z-dialog:250','--fy-breakpoint-phone:375px','--fy-breakpoint-wide:1440px'])assert(css.includes(token));
});
