"use client";

import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { cn } from "@/lib/utils";

// shadcn-style Sheet on Radix Dialog. Portalled to <body>, so it escapes any
// ancestor that creates a containing block (e.g. a backdrop-filter header).
// Slide/fade keyframes live in globals.css and are disabled for reduced motion.

const Sheet = DialogPrimitive.Root;
const SheetTrigger = DialogPrimitive.Trigger;
const SheetClose = DialogPrimitive.Close;
const SheetTitle = DialogPrimitive.Title;

function SheetContent({
  className,
  children,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Content>) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="sheet-overlay fixed inset-0 z-110 bg-ink/60" />
      <DialogPrimitive.Content
        className={cn(
          "sheet-content fixed inset-y-0 right-0 z-110 flex h-dvh w-[85vw] max-w-[380px] flex-col overflow-y-auto border-l border-bone bg-paper text-ink shadow-2xl focus:outline-none",
          className,
        )}
        {...props}
      >
        {children}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

export { Sheet, SheetTrigger, SheetClose, SheetContent, SheetTitle };
