import {useEffect,useRef,type RefObject} from 'react';
const scopes:HTMLElement[]=[];
/** Focus-only behavior for an existing sheet; its existing scroll/close handlers stay owned by the page. */
export function useDialogFocus(ref:RefObject<HTMLElement|null>,open:boolean,onClose:()=>void){
 const close=useRef(onClose);useEffect(()=>{close.current=onClose;},[onClose]);
 useEffect(()=>{
  const root=ref.current;if(!open||!root)return;
  const previous=document.activeElement as HTMLElement|null;scopes.push(root);
  const nodes=()=>Array.from(root.querySelectorAll<HTMLElement>('button:not(:disabled),a[href],input:not(:disabled),select:not(:disabled),textarea:not(:disabled),[tabindex="0"]')).filter(node=>node.getClientRects().length>0);
  const top=()=>scopes.at(-1)===root;
  nodes()[0]?.focus();
  const key=(event:KeyboardEvent)=>{if(!top())return;if(event.key==='Escape'){event.preventDefault();event.stopPropagation();close.current();return;}if(event.key!=='Tab')return;const items=nodes(),first=items[0],last=items.at(-1);if(!first){event.preventDefault();root.focus();return;}if(!root.contains(document.activeElement)){event.preventDefault();first.focus();}else if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}};
  document.addEventListener('keydown',key,true);
  return()=>{document.removeEventListener('keydown',key,true);const index=scopes.lastIndexOf(root);if(index>=0)scopes.splice(index,1);if(previous?.isConnected)previous.focus();};
 },[ref,open]);
}
