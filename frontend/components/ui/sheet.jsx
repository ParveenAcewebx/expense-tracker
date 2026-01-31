'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { X } from 'lucide-react';

const SheetContext = React.createContext({ open: false, onClose: () => {} });

function Sheet({ open, onOpenChange, children }) {
  return (
    <SheetContext.Provider value={{ open, onClose: () => onOpenChange(false) }}>
      {children}
    </SheetContext.Provider>
  );
}

function SheetContent({ className, children, side = 'right' }) {
  const { open, onClose } = React.useContext(SheetContext);

  React.useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  if (!open) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-50 bg-black/50 transition-opacity"
        onClick={onClose}
      />
      {/* Panel */}
      <div
        className={cn(
          'fixed z-50 bg-background shadow-xl transition-transform duration-300 ease-in-out flex flex-col',
          side === 'right' && 'inset-y-0 right-0 w-full sm:max-w-lg border-l',
          side === 'left' && 'inset-y-0 left-0 w-full sm:max-w-lg border-r',
          className
        )}
      >
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 z-10"
        >
          <X className="h-5 w-5" />
          <span className="sr-only">Close</span>
        </button>
        {children}
      </div>
    </>
  );
}

function SheetHeader({ className, ...props }) {
  return (
    <div className={cn('px-6 pt-6 pb-4 border-b', className)} {...props} />
  );
}

function SheetTitle({ className, ...props }) {
  return (
    <h2 className={cn('text-lg font-semibold', className)} {...props} />
  );
}

function SheetDescription({ className, ...props }) {
  return (
    <p className={cn('text-sm text-muted-foreground mt-1', className)} {...props} />
  );
}

function SheetBody({ className, ...props }) {
  return (
    <div className={cn('flex-1 overflow-y-auto px-6 py-4', className)} {...props} />
  );
}

export { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetBody };
