import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {loadEnv} from 'vite';
import {facts,legalPages} from '../src/features/customer/legal/content.mjs';

const env={...loadEnv('production',process.cwd(),''),...process.env};
const origin=new URL(facts.siteUrl).origin;
const base=(env.VITE_API_URL||'http://localhost:5000/api/v1').replace(/\/+$/,'');
const api=base.endsWith('/api/v1')?base:`${base}/api/v1`;
const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const urls=new Set(['/', '/products','/frameyaad-arts','/contact','/book-appointment'].map(path=>origin+path));
for(const page of legalPages())urls.add(origin+'/'+page.slug);
let arts=[];
let verified=false;
try{
 for(let page=1;page<=10000;page++){
  const response=await fetch(`${api}/products/public?catalog=all&limit=100&page=${page}`,{signal:AbortSignal.timeout(15000)});
  if(!response.ok)throw new Error(`Catalog HTTP ${response.status}`);
  const payload=await response.json();const data=payload.data;
  if(!Array.isArray(data?.products))throw new Error('Unexpected catalog response');
  for(const product of data.products){urls.add(`${origin}/product/${encodeURIComponent(product.id)}`);if(product.isFrameyaadArt)arts.push(product);}
  if(page>=(data.pagination?.totalPages||1)){verified=true;break;}
 }
}catch(error){console.warn(`SEO catalog unavailable: ${error.message}. Product URLs require a rebuild when the API is available.`);}
await writeFile('dist/sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${[...urls].map(url=>`<url><loc>${escape(url)}</loc></url>`).join('')}</urlset>`);
let html=await readFile('dist/index.html','utf8');
html=html.replace(/<title>.*?<\/title>/s,'<title>FrameYaad Arts | FrameYaad</title>').replace('</head>',`<link rel="canonical" href="${origin}/frameyaad-arts"><meta name="description" content="Explore FrameYaad Arts and ready-to-hang art and frame sets."></head>`);
const content=arts.length?`<h1>FrameYaad Arts</h1>${arts.map(product=>`<a href="/product/${encodeURIComponent(product.id)}">${escape(product.productName||product.name)}</a>`).join('')}`:verified?`<h1>FrameYaad Arts - Coming soon</h1><p>We're curating ready-to-hang art and frame sets. Check back soon, or explore our custom frames in the meantime.</p><a href="/products">Browse frames</a>`:'<h1>FrameYaad Arts</h1>';
html=html.replace('<div id="root"></div>',`<div id="root">${content}</div>`);
await mkdir('dist/frameyaad-arts',{recursive:true});await writeFile('dist/frameyaad-arts/index.html',html);
const template=await readFile('dist/index.html','utf8');
for(const page of legalPages()){
 let output=template.replace(/<title>.*?<\/title>/s,`<title>${escape(page.title)} | ${escape(facts.brandName)}</title>`).replace(/<meta[^>]*name=["']description["'][^>]*>/gi,'').replace(/<link[^>]*rel=["']canonical["'][^>]*>/gi,'');
 output=output.replace('</head>',`<meta name="description" content="${escape(page.description)}"><link rel="canonical" href="${escape(origin+'/'+page.slug)}"></head>`);
 const toc=page.sections.map(([id,title])=>`<li><a href="#${escape(id)}">${escape(title)}</a></li>`).join('');
 const sections=page.sections.map(([id,title,paragraphs],index)=>`<section id="${escape(id)}"><h2>${index+1}. ${escape(title)}</h2>${paragraphs.map(text=>`<p>${escape(text)}</p>`).join('')}</section>`).join('');
 const contact=`<section id="legal-contact"><h2>Contact ${escape(facts.brandName)}</h2><p>${escape(facts.email)}</p><p>${escape(facts.phone)}</p>${facts.workshops.filter(w=>w.address).map(w=>`<p>${escape(w.name)}: ${escape(w.address)}</p>`).join('')}</section>`;
 output=output.replace('<div id="root"></div>',`<div id="root"><main class="fy-legal" id="legal-top"><a href="#legal-content">Skip to legal content</a><h1>${escape(page.title)}</h1><p>Last updated: <time datetime="2026-12-09">9 December 2026</time></p><p>${escape(page.intro)}</p><nav aria-label="Table of contents"><ol>${toc}</ol></nav><article id="legal-content">${sections}${contact}<a href="#legal-top">Back to top</a></article></main></div>`);
 await mkdir('dist/'+page.slug,{recursive:true});await writeFile('dist/'+page.slug+'/index.html',output);
}
await writeFile('dist/llms.txt',`# ${facts.brandName}\n\nPublic legal policies:\n${legalPages().map(page=>`- [${page.title}](${origin}/${page.slug}): ${page.description}`).join('\n')}\n`);
