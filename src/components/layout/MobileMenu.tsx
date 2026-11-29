"use client";

import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { Link, usePathname } from "@/i18n/navigation";
import HashLink from "@/components/shared/HashLink";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import LocaleSwitcher from "./LocaleSwitcher";

interface NavLink {
  href: string;
  label: string;
}

interface MobileMenuProps {
  servicesLabel: string;
  services: NavLink[];
  links: NavLink[];
  audit: NavLink;
  title: string;
  openLabel: string;
  closeLabel: string;
}

const rowClass =
  "block rounded-sm px-2 py-3 text-base font-medium text-ink transition-colors hover:text-ochre-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ochre-deep";

/** Mobile/tablet (<1024px) menu: Radix Dialog sheet sliding in from the right. */
export default function MobileMenu({
  servicesLabel,
  services,
  links,
  audit,
  title,
  openLabel,
  closeLabel,
}: MobileMenuProps) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  // Close on any route change (including browser Back), adjusting state during
  // render rather than in an effect.
  const pathname = usePathname();
  const [lastPathname, setLastPathname] = useState(pathname);
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setOpen(false);
  }

  // Hide the chat widget, which would otherwise sit on top of the sheet.
  useEffect(() => {
    document.documentElement.toggleAttribute("data-bizvision-hidden", open);
    return () => document.documentElement.removeAttribute("data-bizvision-hidden");
  }, [open]);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button
          type="button"
          aria-label={openLabel}
          className="flex h-10 w-10 items-center justify-center rounded text-ink transition-colors hover:bg-bone focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ochre-deep lg:hidden"
        >
          <Menu size={20} aria-hidden="true" />
        </button>
      </SheetTrigger>

      <SheetContent aria-describedby={undefined}>
        <div className="flex h-[65px] shrink-0 items-center justify-between border-b border-bone px-6">
          <SheetTitle className="sr-only">{title}</SheetTitle>
          <span
            aria-hidden="true"
            className="font-display text-xl font-bold tracking-tight text-ink"
          >
            Biz<span className="text-ochre-deep">Vision</span>
          </span>
          <SheetClose asChild>
            <button
              type="button"
              aria-label={closeLabel}
              className="flex h-10 w-10 items-center justify-center rounded text-ink transition-colors hover:bg-bone focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ochre-deep"
            >
              <X size={20} aria-hidden="true" />
            </button>
          </SheetClose>
        </div>

        <nav aria-label={title} className="flex flex-1 flex-col px-6 pt-6">
          <p className="mb-1 px-2 font-mono text-[11px] uppercase tracking-[0.12em] text-ochre-deep">
            {servicesLabel}
          </p>
          <ul className="m-0 mb-4 list-none border-b border-bone p-0 pb-4">
            {services.map((item) => (
              <li key={item.href}>
                <Link href={item.href} onClick={close} className={rowClass}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <ul className="m-0 list-none p-0">
            {links.map((item) => (
              <li key={item.href}>
                <HashLink href={item.href} onClick={close} className={rowClass}>
                  {item.label}
                </HashLink>
              </li>
            ))}
          </ul>

          <Link
            href={audit.href}
            onClick={close}
            className="mt-6 inline-flex h-12 w-full items-center justify-center rounded bg-ochre px-6 text-base font-medium text-hero-text transition-colors hover:bg-ochre-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ochre-deep"
          >
            {audit.label}
          </Link>

          <div className="mt-auto border-t border-bone py-6">
            <LocaleSwitcher onSelect={close} />
          </div>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
