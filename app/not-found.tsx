import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { buttonClasses } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Page not found | JUMP GRAPHICS",
};

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main
        id="main-content"
        className="hero-backdrop bg-grain relative flex flex-1 items-center overflow-hidden"
      >
        <div className="relative z-10 mx-auto w-full max-w-3xl px-4 py-20 text-center sm:px-6 sm:py-28">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-brand-gold-dark">
            Error 404
          </p>
          <p
            aria-hidden="true"
            className="mt-4 text-7xl font-black leading-none tracking-[-0.05em] text-brand-black sm:text-8xl"
          >
            4<span className="text-brand-gold-dark">0</span>4
          </p>
          <h1 className="mt-5 text-3xl font-black tracking-tight text-brand-black sm:text-4xl">
            This page took a different route.
          </h1>
          <p className="mx-auto mt-4 max-w-lg text-base leading-relaxed text-neutral-700">
            The page you&apos;re looking for doesn&apos;t exist or may have
            moved. Head back home or browse our services to get started.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/" className={buttonClasses("gold", "lg")}>
              Back to home
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link href="/services" className={buttonClasses("outline", "lg")}>
              Browse services
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
