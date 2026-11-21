"use client";

import { ChevronDown } from "lucide-react";
import * as NavigationMenu from "@radix-ui/react-navigation-menu";
import { Link } from "@/i18n/navigation";
import HashLink from "@/components/shared/HashLink";

interface NavLink {
  href: string;
  label: string;
}

interface DesktopNavProps {
  servicesLabel: string;
  services: NavLink[];
  links: NavLink[];
  audit: NavLink;
  ariaLabel: string;
}

const linkClass =
  "text-sm font-medium text-taupe hover:text-ink transition-colors whitespace-nowrap rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ochre-deep";

/**
 * Desktop nav: Services ▾ (Radix NavigationMenu: hover, click and keyboard —
 * Enter/Space/ArrowDown open, Esc closes) · plain links · audit pill.
 */
export default function DesktopNav({
  servicesLabel,
  services,
  links,
  audit,
  ariaLabel,
}: DesktopNavProps) {
  return (
    <NavigationMenu.Root aria-label={ariaLabel} className="relative hidden lg:block">
      <NavigationMenu.List className="m-0 flex list-none items-center gap-5 p-0 xl:gap-7">
        <NavigationMenu.Item className="relative">
          <NavigationMenu.Trigger
            className={`${linkClass} group inline-flex cursor-pointer items-center gap-1`}
          >
            {servicesLabel}
            <ChevronDown
              size={14}
              aria-hidden="true"
              className="transition-transform group-data-[state=open]:rotate-180"
            />
          </NavigationMenu.Trigger>
          <NavigationMenu.Content className="absolute left-0 top-full z-60 pt-3">
            <ul className="m-0 w-72 list-none rounded border border-bone bg-surface p-2 shadow-lg">
              {services.map((item) => (
                <li key={item.href}>
                  <NavigationMenu.Link asChild>
                    <Link
                      href={item.href}
                      className="block rounded-sm px-3 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-paper hover:text-ochre-deep focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ochre-deep"
                    >
                      {item.label}
                    </Link>
                  </NavigationMenu.Link>
                </li>
              ))}
            </ul>
          </NavigationMenu.Content>
        </NavigationMenu.Item>

        {links.map((item) => (
          <NavigationMenu.Item key={item.href}>
            <NavigationMenu.Link asChild>
              <HashLink href={item.href} className={linkClass}>
                {item.label}
              </HashLink>
            </NavigationMenu.Link>
          </NavigationMenu.Item>
        ))}

        <NavigationMenu.Item>
          <NavigationMenu.Link asChild>
            <Link
              href={audit.href}
              className="inline-flex h-9 items-center whitespace-nowrap rounded-full bg-ochre px-4 text-sm font-medium text-hero-text transition-colors hover:bg-ochre-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ochre-deep"
            >
              {audit.label}
            </Link>
          </NavigationMenu.Link>
        </NavigationMenu.Item>
      </NavigationMenu.List>
    </NavigationMenu.Root>
  );
}
