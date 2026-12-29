"use client";

import { Menu, MessageCircle, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { BrandLogo } from "@/components/layout/brand-logo";
import { buttonClasses } from "@/components/ui/button";
import { brand } from "@/config/brand";
import { navigation } from "@/config/site";
import { cn } from "@/lib/utils/cn";

type HeaderNavProps = {
  accountHref: string;
  accountLabel: string;
  signedIn: boolean;
  whatsappHref?: string;
};

function isActivePath(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function HeaderNav({
  accountHref,
  accountLabel,
  signedIn,
  whatsappHref,
}: HeaderNavProps) {
  const pathname = usePathname();
  const [openPath, setOpenPath] = useState<string | null>(null);
  const open = openPath === pathname;

  const whatsappContent = (
    <>
      <span className="inline-flex items-center gap-2">
        <MessageCircle
          className="h-4 w-4 text-brand-gold-dark"
          aria-hidden="true"
        />
        WhatsApp inquiry
      </span>
      <span className="text-xs font-medium text-neutral-600">
        Pre-filled message
      </span>
    </>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-neutral-200/80 bg-white/90 backdrop-blur-md">
      <div className="relative mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold-dark focus-visible:ring-offset-4"
          aria-label={`${brand.name} home`}
        >
          <BrandLogo className="border border-neutral-200" />
          <span className="text-[15px] font-black tracking-tight text-brand-black sm:text-base">
            {brand.name}
          </span>
        </Link>

        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-7 md:flex"
        >
          {navigation.map((item) => {
            const active = isActivePath(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "nav-link rounded-sm py-1 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold-dark focus-visible:ring-offset-4",
                  active
                    ? "text-brand-black"
                    : "text-neutral-700 hover:text-brand-black",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-6 md:flex">
          <Link
            href={accountHref}
            className="nav-link rounded-sm py-1 text-sm font-medium text-neutral-700 transition-colors hover:text-brand-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold-dark focus-visible:ring-offset-4"
          >
            {accountLabel}
          </Link>
          <Link href="/services" className={buttonClasses("gold", "sm")}>
            Order a design
          </Link>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <Link
            href="/services"
            className={buttonClasses("gold", "sm", "px-3")}
            aria-label="Order a design"
          >
            Order
          </Link>
          <button
            type="button"
            onClick={() => setOpenPath(open ? null : pathname)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-neutral-300 text-brand-black transition-colors hover:bg-brand-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold-dark focus-visible:ring-offset-2"
          >
            {open ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {open ? (
        <div
          id="mobile-menu"
          className="border-t border-neutral-200 bg-white px-4 pb-6 pt-3 shadow-lg shadow-neutral-900/5 md:hidden"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col">
            {navigation.map((item) => {
              const active = isActivePath(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex min-h-12 items-center rounded-lg px-3 text-base font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold-dark",
                    active
                      ? "bg-brand-surface text-brand-black"
                      : "text-neutral-700 hover:bg-brand-surface hover:text-brand-black",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <div className="mt-3 space-y-2 border-t border-neutral-200 pt-4">
            <Link
              href={accountHref}
              className="flex min-h-12 items-center justify-between rounded-lg border border-neutral-200 px-4 text-base font-semibold text-brand-black transition-colors hover:border-brand-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold-dark"
            >
              <span>{accountLabel}</span>
              <span className="text-xs font-medium text-neutral-600">
                {signedIn ? "Manage orders" : "Sign in to view orders"}
              </span>
            </Link>
            {whatsappHref ? (
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-12 items-center justify-between gap-3 rounded-lg border border-neutral-200 px-4 text-base font-semibold text-brand-black transition-colors hover:border-brand-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold-dark"
              >
                {whatsappContent}
              </a>
            ) : (
              <Link
                href="/contact"
                className="flex min-h-12 items-center justify-between gap-3 rounded-lg border border-neutral-200 px-4 text-base font-semibold text-brand-black transition-colors hover:border-brand-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold-dark"
              >
                {whatsappContent}
              </Link>
            )}
          </div>
        </div>
      ) : null}
    </header>
  );
}
