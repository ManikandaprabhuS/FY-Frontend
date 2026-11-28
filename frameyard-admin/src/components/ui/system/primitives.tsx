import {forwardRef,useId,type ButtonHTMLAttributes,type InputHTMLAttributes,type SelectHTMLAttributes,type TextareaHTMLAttributes,type HTMLAttributes,type ReactNode,type ReactElement,cloneElement} from 'react';
import {AlertCircle,Image,LoaderCircle,type LucideIcon} from 'lucide-react';
import clsx from 'clsx';
import './primitives.css';

export function Icon({icon:Glyph,size='md',label,className}:{icon:LucideIcon;size?:'sm'|'md'|'lg';label?:string;className?:string}){
 return <Glyph className={clsx('fy-ui-icon',className)} data-size={size} aria-hidden={label?undefined:true} aria-label={label} role={label?'img':undefined}/>;
}
export type ButtonProps=ButtonHTMLAttributes<HTMLButtonElement>&{variant?:'primary'|'secondary'|'ghost'|'danger';size?:'sm'|'md'|'lg';loading?:boolean};
export const Button=forwardRef<HTMLButtonElement,ButtonProps>(function Button({variant='primary',size='md',loading=false,disabled,className,children,type='button',...props},ref){
 return <button {...props} ref={ref} type={type} className={clsx('fy-ui-button',className)} data-variant={variant} data-size={size} disabled={disabled||loading} aria-busy={loading||undefined}>{loading&&<Icon icon={LoaderCircle} className="fy-ui-spin"/>}{children}</button>;
});
export const Input=forwardRef<HTMLInputElement,InputHTMLAttributes<HTMLInputElement>>(function Input({className,...props},ref){return <input {...props} ref={ref} className={clsx('fy-ui-control',className)}/>;});
export const Select=forwardRef<HTMLSelectElement,SelectHTMLAttributes<HTMLSelectElement>>(function Select({className,...props},ref){return <select {...props} ref={ref} className={clsx('fy-ui-control',className)}/>;});
export const Textarea=forwardRef<HTMLTextAreaElement,TextareaHTMLAttributes<HTMLTextAreaElement>>(function Textarea({className,...props},ref){return <textarea {...props} ref={ref} className={clsx('fy-ui-control',className)}/>;});
type FieldControl={id?:string;'aria-describedby'?:string;'aria-invalid'?:boolean|'true'|'false'};
export function Field({id,label,help,error,required,children}:{id?:string;label:ReactNode;help?:ReactNode;error?:ReactNode;required?:boolean;children:ReactElement<FieldControl>}){
 const generated=useId(),controlId=id??children.props.id??generated,helpId=help?controlId+'-help':undefined,errorId=error?controlId+'-error':undefined;
 const description=[children.props['aria-describedby'],helpId,errorId].filter(Boolean).join(' ')||undefined;
 return <div className="fy-ui-field"><label htmlFor={controlId}>{label}{required&&<span className="fy-ui-required" aria-hidden="true"> *</span>}</label>{cloneElement(children,{id:controlId,'aria-describedby':description,'aria-invalid':error?true:children.props['aria-invalid']})}{help&&<p id={helpId} className="fy-ui-help">{help}</p>}{error&&<p id={errorId} className="fy-ui-error" role="alert">{error}</p>}</div>;
}
export function Toggle({label,description,className,...props}:Omit<InputHTMLAttributes<HTMLInputElement>,'type'> & {label:ReactNode;description?:ReactNode}){
 return <label className={clsx('fy-ui-toggle',className)}><input {...props} type="checkbox" role="switch"/><span className="fy-ui-toggle__track" aria-hidden="true"/><span><strong>{label}</strong>{description&&<span className="fy-ui-help">{description}</span>}</span></label>;
}
export function Card({as:Tag='section',className,...props}:HTMLAttributes<HTMLElement>&{as?:'section'|'article'|'div'}){return <Tag {...props} className={clsx('fy-ui-card',className)}/>;}
type StateProps={title:string;message:ReactNode;action?:ReactNode;heading?:'h1'|'h2'|'h3';className?:string};
export function EmptyState({title,message,action,heading:Heading='h2',className}:StateProps){return <Card className={clsx('fy-ui-state',className)}><Icon icon={Image} size="lg"/><Heading>{title}</Heading><p>{message}</p>{action&&<div className="fy-ui-state__actions">{action}</div>}</Card>;}
export function ErrorState({title,message,onRetry,retryLabel='Try again',action,heading:Heading='h2',className}:StateProps&{onRetry?:()=>void;retryLabel?:string}){return <Card className={clsx('fy-ui-state',className)} role="alert"><Icon icon={AlertCircle} size="lg"/><Heading>{title}</Heading><p>{message}</p><div className="fy-ui-state__actions">{onRetry&&<Button onClick={onRetry}>{retryLabel}</Button>}{action}</div></Card>;}
export function Tabs({label,items,value,onValueChange}:{label:string;items:Array<{value:string;label:ReactNode;panelId?:string;disabled?:boolean}>;value:string;onValueChange:(value:string)=>void}){
 return <div className="fy-ui-tabs" role="tablist" aria-label={label}>{items.map(item=><button key={item.value} type="button" role="tab" aria-selected={item.value===value} aria-controls={item.panelId} tabIndex={item.value===value?0:-1} disabled={item.disabled} onClick={()=>onValueChange(item.value)} onKeyDown={event=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;event.preventDefault();const enabled=items.filter(tab=>!tab.disabled),index=enabled.findIndex(tab=>tab.value===item.value);const next=enabled[event.key==='Home'?0:event.key==='End'?enabled.length-1:(index+(event.key==='ArrowRight'?1:-1)+enabled.length)%enabled.length];if(next){const buttons=event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('[role="tab"]');buttons?.[items.findIndex(tab=>tab.value===next.value)]?.focus();onValueChange(next.value);}}}>{item.label}</button>)}</div>;
}
