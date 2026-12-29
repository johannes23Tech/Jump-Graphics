import Link from "next/link";
import { Suspense } from "react";

import { HeaderNav } from "@/components/layout/header-nav";
import { buttonClasses } from "@/components/ui/button";
import { brand } from "@/config/brand";
import { navigation } from "@/config/site";
import { createClient } from "@/lib/supabase/server";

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

  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    signedIn = Boolean(data.user);
  } catch {
    signedIn = false;
  }

  return (
    <HeaderNav {...(signedIn ? SIGNED_IN_ACCOUNT : SIGNED_OUT_ACCOUNT)} />
  );
}

/**
 * Static header shown while the auth-aware header resolves. Kept free of
 * client routing hooks so it can be part of the prerendered fallback.
 */
function HeaderFallback() {
  return (
    <header className="sticky top-0 z-40 border-b border-neutral-200/80 bg-white/90 backdrop-blur-md">
      <div className="relative mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5"
          aria-label={`${brand.name} home`}
        >
          <span
            aria-hidden="true"
            className="flex h-8 w-8 items-center justify-center rounded-md bg-brand-black text-sm font-black tracking-tight text-brand-gold-light"
          >
            J
          </span>
          <span className="text-[15px] font-black tracking-tight text-brand-black sm:text-base">
            {brand.name}
          </span>
        </Link>

        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-7 md:flex"
        >
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="nav-link rounded-sm py-1 text-sm font-medium text-neutral-700 transition-colors hover:text-brand-black"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-6 md:flex">
          <Link
            href={SIGNED_OUT_ACCOUNT.accountHref}
            className="nav-link rounded-sm py-1 text-sm font-medium text-neutral-700 transition-colors hover:text-brand-black"
          >
            {SIGNED_OUT_ACCOUNT.accountLabel}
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
