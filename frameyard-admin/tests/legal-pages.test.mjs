import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {facts,legalPages} from '../src/features/customer/legal/content.mjs';
for(const [label,payments]of Object.entries({cod:{cod:true,online:false},online:{cod:false,online:true},both:{cod:true,online:true},neither:{cod:false,online:false}}))test('legal content payment mode: '+label,()=>{
 const pages=legalPages({...facts,payments});assert.equal(pages.length,4);
 for(const page of pages){const text=JSON.stringify(page);assert.doesNotMatch(text,/\[(COD|ONLINE|BOTH)\]|TODO/);assert.equal(new Set(page.sections.map(s=>s[0])).size,page.sections.length);if(!payments.online)assert.doesNotMatch(text,/Razorpay|original payment method|Duplicate payment charges|netbanking/);}
 const terms=pages[0].sections.flat(2).join(' '),refund=pages[3].sections.flat(2).join(' ');assert.equal(terms.includes('Cash on Delivery'),payments.cod);assert.equal(terms.includes('Razorpay'),payments.online);assert.equal(refund.includes('Failed or duplicate online payments'),payments.online);
});
test('published facts contain only the confirmed workshop and contacts',()=>{assert.equal(facts.workshops.length,1);assert.match(facts.workshops[0].address,/Oddanchatram - 624619/);assert.equal(facts.email,'frameyaad@gmail.com');assert.equal(facts.phone,'+91 75982 04583');for(const key of ['gstin','jurisdiction','grievanceOfficer'])assert.equal(facts[key],'');assert.doesNotMatch(JSON.stringify(legalPages()),/Tirupur|TODO/);});
test('required public routes and legacy redirect are present',()=>{const routes=readFileSync(new URL('../src/routes/index.tsx',import.meta.url),'utf8');for(const page of legalPages())assert.ok(routes.includes(page.slug));assert.match(routes,/returns-and-refunds/);});
