import facts from '../../../../config/business-facts.json' with {type:'json'};
import terms from './terms-and-conditions.mjs';
import privacy from './privacy-policy.mjs';
import shipping from './shipping-policy.mjs';
import refund from './refund-policy.mjs';
export {facts};
export const legalPages=(configuration=facts)=>[terms,privacy,shipping,refund].map(build=>build(configuration));
export const legalLinks=legalPages().map(({slug,title})=>({path:'/'+slug,title}));
