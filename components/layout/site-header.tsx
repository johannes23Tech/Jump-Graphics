import Link from "next/link";

import { buttonClasses } from "@/components/ui/button";
import { brand } from "@/config/brand";
import { navigation } from "@/config/site";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-neutral-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="font-black tracking-tight text-brand-black transition-colors hover:text-brand-gold-dark"
        >
          {brand.name}
        </Link>

        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-8 md:flex"
        >
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-neutral-700 transition-colors hover:text-brand-black"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <Link
            href="/login"
            className="hidden text-sm font-medium text-neutral-700 transition-colors hover:text-brand-black md:inline"
          >
            Sign in
          </Link>
          <Link href="/services" className={buttonClasses("gold", "sm")}>
            Order a design
          </Link>
        </div>
      </div>
    </header>
  );
}
