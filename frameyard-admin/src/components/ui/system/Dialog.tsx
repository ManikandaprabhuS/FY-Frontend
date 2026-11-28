import {useCallback,useEffect,useLayoutEffect,useRef,type ComponentProps} from 'react';
import LegacyModal from '../Modal';

/** Shared UI contract; legacy call sites are migrated in their review batch. */
export function Dialog({onClose,...props}:ComponentProps<typeof LegacyModal>){
 const close=useRef(onClose);useEffect(()=>{close.current=onClose;},[onClose]);
 const stableClose=useCallback(()=>close.current(),[]);
 useLayoutEffect(()=>{
  if(!props.isOpen)return;
  const dialogs=document.querySelectorAll<HTMLElement>('[role="dialog"]'),dialog=dialogs[dialogs.length-1];
  if(!dialog)return;
  const previous=document.activeElement as HTMLElement|null;
  const siblings=Array.from(document.body.children).filter((element):element is HTMLElement=>element instanceof HTMLElement&&!element.contains(dialog));
  const saved=siblings.map(element=>({element,inert:element.inert}));saved.forEach(({element})=>{element.inert=true;});
  return()=>{saved.forEach(({element,inert})=>{element.inert=inert;});queueMicrotask(()=>{if(previous?.isConnected)previous.focus();});};
 },[props.isOpen]);
 return <LegacyModal {...props} headingLevel="h2" className={['fy-ui-dialog',props.className].filter(Boolean).join(' ')} onClose={stableClose} accessibleFocus/>;
}
