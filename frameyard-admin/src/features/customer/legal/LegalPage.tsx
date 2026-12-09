import {useLocation,Link} from 'react-router-dom';
import {useEffect} from 'react';
import {usePageMetadata} from '../../../hooks/usePageMetadata';
import {facts,legalPages} from './content.mjs';
import './legal.css';
export default function LegalPage(){
 const {pathname,hash}=useLocation(),path=pathname.replace(/\/+$/,''),page=legalPages().find(p=>'/'+p.slug===path)!;
 useEffect(()=>{if(!hash)return;const frame=requestAnimationFrame(()=>{try{document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView();}catch{/* Ignore malformed fragments. */}});return()=>cancelAnimationFrame(frame);},[path,hash]);
 usePageMetadata(page.title+' | '+facts.brandName,page.description,path,facts.siteUrl);
 const contents=<ol>{page.sections.map(([id,title])=><li key={id}><a href={'#'+id}>{title}</a></li>)}<li><a href="#legal-contact">Contact</a></li></ol>;
 return <div className="fy-legal" id="legal-top"><a className="fy-legal-skip" href="#legal-content">Skip to legal content</a><header><h1>{page.title}</h1><p>Last updated: <time dateTime="2026-12-09">9 December 2026</time></p><p>{page.intro}</p></header><div className="fy-legal-grid"><aside><nav aria-label="Table of contents" className="fy-legal-toc"><h2>On this page</h2>{contents}</nav><details className="fy-legal-mobile"><summary>On this page</summary>{contents}</details></aside><article id="legal-content" tabIndex={-1}>{page.sections.map(([id,title,paragraphs],index)=><section id={id} key={id}><h2>{index+1}. {title}</h2>{paragraphs.map((text,i)=><p key={i}>{text}</p>)}</section>)}<section id="legal-contact"><h2>{page.sections.length+1}. Contact {facts.brandName}</h2><address>{facts.email&&<p>Email: <a href={'mailto:'+facts.email}>{facts.email}</a></p>}{facts.phone&&<p>Phone: <a href={'tel:'+facts.phone.replace(/[^+\d]/g,'')}>{facts.phone}</a></p>}{facts.workshops.filter(w=>w.address).map(w=><p key={w.address}>{w.name}: {w.address}</p>)}{facts.gstin&&<p>GSTIN: {facts.gstin}</p>}</address><nav aria-label="Related policies">{legalPages().filter(p=>p.slug!==page.slug).map(p=><p key={p.slug}><Link to={'/'+p.slug}>{p.title}</Link></p>)}</nav></section><a href="#legal-top" className="fy-legal-top">Back to top ↑</a></article></div></div>;
}
