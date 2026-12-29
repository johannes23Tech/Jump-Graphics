"use client";

import { Menu, MessageCircle, Search, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { BrandLogo } from "@/components/layout/brand-logo";
import { brand } from "@/config/brand";
import { CATALOG_CATEGORIES } from "@/config/catalog";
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

function HeaderSearch({
  idPrefix,
  className,
  onSubmitted,
}: {
  idPrefix: string;
  className?: string;
  onSubmitted?: () => void;
}) {
  return (
    <form
      action="/services"
      method="get"
      role="search"
      onSubmit={onSubmitted}
      className={cn(
        "flex min-h-12 min-w-0 items-center rounded-full border border-[#E5E7EB] bg-[#FAF8F3]/80 p-1 pl-1.5 transition-[border-color,box-shadow,background-color] duration-200 focus-within:border-[#C49A1A] focus-within:bg-white focus-within:shadow-[0_0_0_3px_rgba(196,154,26,0.16)]",
        className,
      )}
    >
      <label htmlFor={`${idPrefix}-category`} className="sr-only">
        Service category
      </label>
      <select
        id={`${idPrefix}-category`}
        name="category"
        defaultValue=""
        className="h-9 w-[104px] shrink-0 cursor-pointer truncate rounded-full bg-transparent pl-2.5 pr-1 text-[11px] font-bold text-[#111827] outline-none focus-visible:ring-2 focus-visible:ring-[#C49A1A] xl:w-[124px] xl:text-xs"
      >
        <option value="">All Services</option>
        {CATALOG_CATEGORIES.map((category) => (
          <option key={category.id} value={category.id}>
            {category.label}
          </option>
        ))}
      </select>
      <span aria-hidden="true" className="h-6 w-px shrink-0 bg-[#E5E7EB]" />
      <label htmlFor={`${idPrefix}-query`} className="sr-only">
        Search services
      </label>
      <input
        id={`${idPrefix}-query`}
        name="q"
        type="search"
        placeholder="Search services…"
        className="h-9 min-w-0 flex-1 bg-transparent px-2.5 text-sm text-[#111827] outline-none placeholder:text-neutral-500"
      />
      <button
        type="submit"
        aria-label="Search services"
        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#111827] text-white transition-colors hover:bg-[#2a2a2a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A1A] focus-visible:ring-offset-2"
      >
        <Search className="h-4 w-4" aria-hidden="true" />
      </button>
    </form>
  );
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
    <header className="sticky top-0 z-40 border-b border-[#E5E7EB]/90 bg-white/92 backdrop-blur-md">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center gap-2.5 px-4 sm:gap-3 sm:px-6 lg:gap-3.5 lg:px-8">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold-dark focus-visible:ring-offset-4"
          aria-label={`${brand.name} home`}
        >
          <BrandLogo className="h-9 w-9 border border-[#E5E7EB] xl:h-10 xl:w-10" />
          <span className="text-[13px] font-black tracking-tight text-[#111827] sm:text-[15px] xl:text-base">
            {brand.name}
          </span>
        </Link>

        <nav
          aria-label="Main navigation"
          className="hidden shrink-0 items-center gap-4 lg:flex xl:gap-5"
        >
          {navigation.map((item) => {
            const active = isActivePath(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "nav-link rounded-sm py-1 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold-dark focus-visible:ring-offset-4 xl:text-sm",
                  active
                    ? "text-[#111827]"
                    : "text-neutral-700 hover:text-[#111827]",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden min-w-0 flex-1 justify-center lg:flex">
          <HeaderSearch
            idPrefix="header"
            className="w-full max-w-[300px] xl:max-w-[400px]"
          />
        </div>

        <div className="hidden shrink-0 items-center gap-2.5 lg:flex xl:gap-3">
          <Link
            href={accountHref}
            className="nav-link rounded-sm py-1 text-[13px] font-medium text-neutral-700 transition-colors hover:text-[#111827] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold-dark focus-visible:ring-offset-4 xl:text-sm"
          >
            {accountLabel}
          </Link>
          <Link
            href="/services"
            className="inline-flex h-10 items-center justify-center whitespace-nowrap rounded-full bg-[#8CE043] px-4 text-xs font-bold text-[#111827] shadow-sm transition-[background-color,transform,box-shadow] duration-200 hover:bg-[#7BCE36] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A1A] focus-visible:ring-offset-2 active:scale-[0.97] xl:px-5 xl:text-sm"
          >
            Order a design
          </Link>
        </div>

        <div className="ml-auto flex items-center gap-2 lg:hidden">
          <Link
            href="/services"
            className="inline-flex h-9 items-center justify-center rounded-full bg-[#8CE043] px-3.5 text-xs font-bold text-[#111827] shadow-sm transition-colors hover:bg-[#7BCE36] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold-dark focus-visible:ring-offset-2 sm:h-10 sm:px-4"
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
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E5E7EB] text-[#111827] transition-colors hover:border-[#C49A1A] hover:bg-[#FAF8F3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold-dark focus-visible:ring-offset-2"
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
          className="max-h-[calc(100vh-72px)] overflow-y-auto border-t border-[#E5E7EB] bg-white px-4 pb-6 pt-4 shadow-lg shadow-neutral-900/5 lg:hidden"
        >
          <HeaderSearch
            idPrefix="mobile"
            className="mb-4"
            onSubmitted={() => setOpenPath(null)}
          />
          <nav aria-label="Mobile navigation" className="flex flex-col">
            {navigation.map((item) => {
              const active = isActivePath(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setOpenPath(null)}
                  className={cn(
                    "flex min-h-12 items-center rounded-2xl px-3 text-base font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold-dark",
                    active
                      ? "bg-[#FAF8F3] text-[#111827]"
                      : "text-neutral-700 hover:bg-[#FAF8F3] hover:text-[#111827]",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <div className="mt-3 space-y-2 border-t border-[#E5E7EB] pt-4">
            <Link
              href={accountHref}
              onClick={() => setOpenPath(null)}
              className="flex min-h-12 items-center justify-between rounded-2xl border border-[#E5E7EB] px-4 text-base font-semibold text-[#111827] transition-colors hover:border-brand-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold-dark"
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
                className="flex min-h-12 items-center justify-between gap-3 rounded-2xl border border-[#E5E7EB] px-4 text-base font-semibold text-[#111827] transition-colors hover:border-brand-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold-dark"
              >
                {whatsappContent}
              </a>
            ) : (
              <Link
                href="/contact"
                onClick={() => setOpenPath(null)}
                className="flex min-h-12 items-center justify-between gap-3 rounded-2xl border border-[#E5E7EB] px-4 text-base font-semibold text-[#111827] transition-colors hover:border-brand-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold-dark"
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
