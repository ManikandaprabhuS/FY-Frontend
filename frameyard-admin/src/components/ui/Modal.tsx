import React, { useEffect, useRef, useId } from 'react';
import { X } from 'lucide-react';
import { createPortal } from 'react-dom';
let openModals=0,originalBodyOverflow='';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  accessibleFocus?: boolean;
  headerIcon?: React.ReactNode;
  headingLevel?: 'h2' | 'h3';
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  footer,
  size = 'md',
  className = '',
  accessibleFocus = false,
  headerIcon,
  headingLevel = 'h3',
}) => {
  const dialogRef=useRef<HTMLDivElement>(null);
  const titleId=useId();
  useEffect(()=>{
    if(!isOpen||!accessibleFocus)return;
    const previous=document.activeElement as HTMLElement|null;
    const dialog=dialogRef.current;
    const focusable=()=>Array.from(dialog?.querySelectorAll<HTMLElement>('button:not(:disabled),a[href],input:not(:disabled),select:not(:disabled),textarea:not(:disabled),[tabindex="0"]')??[]).filter(el=>el.getClientRects().length>0);
    focusable()[0]?.focus();
    const keydown=(event:KeyboardEvent)=>{
      if(event.key==='Escape'){event.stopPropagation();onClose();}
      if(event.key==='Tab'){
        const elements=focusable(),first=elements[0],last=elements[elements.length-1];
        if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus();}
        else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus();}
      }
    };
    dialog?.addEventListener('keydown',keydown);
    return()=>{dialog?.removeEventListener('keydown',keydown);previous?.focus();};
  },[isOpen,accessibleFocus]);
  // Disable body scroll when open
  useEffect(() => {
    if(!isOpen)return;
    if(openModals++===0)originalBodyOverflow=document.body.style.overflow;
    document.body.style.overflow='hidden';
    return()=>{openModals=Math.max(0,openModals-1);if(!openModals)document.body.style.overflow=originalBodyOverflow;};
  }, [isOpen]);

  if (!isOpen) return null;

  const sizeClasses = {
    sm: 'max-w-md',
    md: 'max-w-xl',
    lg: 'max-w-3xl',
    xl: 'max-w-5xl',
  }[size];

  const Title = headingLevel;
  const content = (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-3 sm:p-4 overflow-x-hidden overflow-y-auto">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/40 transition-opacity duration-300 animate-fade-in"
        onClick={onClose}
      />

      {/* Modal Content container */}
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-label={title} aria-labelledby={accessibleFocus?titleId:undefined} className={`relative w-full max-h-[calc(100vh-1.5rem)] bg-surface-container-lowest border border-outline-variant rounded-xl shadow-2xl z-10 overflow-hidden transform transition-all duration-300 ${sizeClasses} ${className}`}>
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-outline-variant bg-surface-container-low">
          <Title id={titleId} className="text-base font-bold text-on-surface">{headerIcon}{title}</Title>
          <button 
            onClick={onClose}
            aria-label="Close dialog"
            className="p-1.5 text-on-surface-variant hover:bg-surface-container hover:text-on-surface rounded-lg transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-6 max-h-[calc(100vh-10rem)] overflow-y-auto custom-scrollbar">
          {children}
        </div>

        {/* Footer */}
        {footer && (
          <div className="flex items-center justify-end gap-3 p-4 bg-surface border-t border-outline-variant">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
  return accessibleFocus ? createPortal(content, document.body) : content;
};

export default Modal;
