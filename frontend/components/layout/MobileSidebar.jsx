'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Sidebar } from './Sidebar';
import { Menu } from 'lucide-react';
import * as VisuallyHidden from '@radix-ui/react-visually-hidden';

export function MobileSidebar() {
  const [open, setOpen] = useState(false);

  return (
    <div className="lg:hidden">
      <Button variant="ghost" size="icon" onClick={() => setOpen(true)}>
        <Menu className="h-5 w-5" />
        <span className="sr-only">Toggle menu</span>
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="p-0 max-w-[280px] h-screen rounded-none border-r fixed left-0 top-0 translate-x-0 translate-y-0 data-[state=open]:slide-in-from-left data-[state=closed]:slide-out-to-left">
          <VisuallyHidden.Root>
            <DialogTitle>Navigation Menu</DialogTitle>
          </VisuallyHidden.Root>
          <div onClick={() => setOpen(false)}>
            <Sidebar />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
