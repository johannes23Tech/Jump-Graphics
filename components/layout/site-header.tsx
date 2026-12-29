import Link from "next/link";
import { Suspense } from "react";

import { HeaderNav } from "@/components/layout/header-nav";
import { BrandLogo } from "@/components/layout/brand-logo";
import { brand } from "@/config/brand";
import { CATALOG_CATEGORIES } from "@/config/catalog";
import { navigation } from "@/config/site";
import { getBusinessSettings } from "@/lib/business-settings/get-business-settings";
import { createClient } from "@/lib/supabase/server";
import { whatsappInquiryUrl } from "@/lib/utils/whatsapp";

const SIGNED_OUT_ACCOUNT = {
  accountHref: "/login?next=%2Faccount",
  accountLabel: "Client portal",
  signedIn: false,
} as const;

const SIGNED_IN_ACCOUNT = {
  accountHref: "/account",
  accountLabel: "My account",
  signedIn: true,
} as const;

async function AuthAwareHeader() {
  let signedIn = false;
  let whatsappHref: string | undefined;

  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    signedIn = Boolean(data.user);
  } catch {
    signedIn = false;
  }

  try {
    const settings = await getBusinessSettings();
    whatsappHref = whatsappInquiryUrl(settings.whatsapp);
  } catch {
    whatsappHref = undefined;
  }

  return (
    <HeaderNav
      {...(signedIn ? SIGNED_IN_ACCOUNT : SIGNED_OUT_ACCOUNT)}
      whatsappHref={whatsappHref}
    />
  );
}

/**
 * Static header shown while the auth-aware header resolves. Kept free of
 * client routing hooks so it can be part of the prerendered fallback.
 */
function HeaderFallback() {
  return (
    <header className="sticky top-0 z-40 border-b border-[#E5E7EB]/90 bg-white/92 backdrop-blur-md">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center gap-2.5 px-4 sm:gap-3 sm:px-6 lg:gap-3.5 lg:px-8">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5"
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
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="nav-link rounded-sm py-1 text-[13px] font-medium text-neutral-700 transition-colors hover:text-[#111827] xl:text-sm"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden min-w-0 flex-1 justify-center lg:flex">
          <form
            action="/services"
            method="get"
            role="search"
            className="flex min-h-12 w-full max-w-[300px] items-center rounded-full border border-[#E5E7EB] bg-[#FAF8F3]/80 p-1 pl-1.5 xl:max-w-[400px]"
          >
            <label htmlFor="fallback-category" className="sr-only">
              Service category
            </label>
            <select
              id="fallback-category"
              name="category"
              defaultValue=""
              className="h-9 w-[104px] shrink-0 rounded-full bg-transparent pl-2.5 pr-1 text-[11px] font-bold text-[#111827] outline-none xl:w-[124px] xl:text-xs"
            >
              <option value="">All Services</option>
              {CATALOG_CATEGORIES.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.label}
                </option>
              ))}
            </select>
            <span aria-hidden="true" className="h-6 w-px shrink-0 bg-[#E5E7EB]" />
            <label htmlFor="fallback-query" className="sr-only">
              Search services
            </label>
            <input
              id="fallback-query"
              name="q"
              type="search"
              placeholder="Search services…"
              className="h-9 min-w-0 flex-1 bg-transparent px-2.5 text-sm text-[#111827] outline-none placeholder:text-neutral-500"
            />
            <button
              type="submit"
              aria-label="Search services"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#111827] text-white"
            >
              <span aria-hidden="true">→</span>
            </button>
          </form>
        </div>

        <div className="hidden shrink-0 items-center gap-2.5 lg:flex xl:gap-3">
          <Link
            href={SIGNED_OUT_ACCOUNT.accountHref}
            className="nav-link rounded-sm py-1 text-[13px] font-medium text-neutral-700 transition-colors hover:text-[#111827] xl:text-sm"
          >
            {SIGNED_OUT_ACCOUNT.accountLabel}
          </Link>
          <Link
            href="/services"
            className="inline-flex h-10 items-center justify-center whitespace-nowrap rounded-full bg-[#8CE043] px-4 text-xs font-bold text-[#111827] shadow-sm xl:px-5 xl:text-sm"
          >
            Order a design
          </Link>
        </div>

        <div className="ml-auto flex items-center gap-2 lg:hidden">
          <Link
            href="/services"
            className="inline-flex h-9 items-center justify-center rounded-full bg-[#8CE043] px-3.5 text-xs font-bold text-[#111827] shadow-sm sm:h-10 sm:px-4"
            aria-label="Order a design"
          >
            Order
          </Link>
        </div>
      </div>
    </header>
  );
}

export function SiteHeader() {
  return (
    <Suspense fallback={<HeaderFallback />}>
      <AuthAwareHeader />
    </Suspense>
  );
}
