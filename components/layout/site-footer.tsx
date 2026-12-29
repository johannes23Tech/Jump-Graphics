import Link from "next/link";
import { cacheLife } from "next/cache";

import { BrandLogo } from "@/components/layout/brand-logo";
import { NewsletterForm } from "@/components/layout/newsletter-form";
import { CopyEmailButton } from "@/components/ui/copy-email-button";
import { brand } from "@/config/brand";
import { footerLinks } from "@/config/site";
import { getBusinessSettings } from "@/lib/business-settings/get-business-settings";
import { whatsappInquiryUrl } from "@/lib/utils/whatsapp";

const linkClasses =
  "rounded-sm text-sm text-neutral-300 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold-light focus-visible:ring-offset-2 focus-visible:ring-offset-brand-black";

const headingClasses =
  "text-[11px] font-black uppercase tracking-[0.2em] text-white";

async function getCurrentYear() {
  "use cache";
  cacheLife("max");
  return new Date().getFullYear();
}

export async function SiteFooter() {
  const [year, settings] = await Promise.all([
    getCurrentYear(),
    getBusinessSettings(),
  ]);

  return (
    <footer className="relative bg-brand-black text-white">
      <div className="footer-accent h-[3px] w-full" aria-hidden="true" />
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-[1.45fr_0.65fr_0.65fr_1.1fr] lg:gap-8">
          <div className="min-w-0">
            <div className="flex items-center gap-2.5">
              <BrandLogo className="border border-white/15" />
              <p className="text-lg font-black tracking-tight">{brand.name}</p>
            </div>
            <p className="mt-3 text-xs font-bold uppercase tracking-[0.18em] text-brand-gold-light">
              {brand.slogan}
            </p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-neutral-300">
              {brand.description}
            </p>
            <div className="mt-5">
              <Link
                href="/services"
                className="inline-flex h-10 items-center justify-center rounded-full bg-[#8CE043] px-5 text-xs font-bold text-[#111827] shadow-sm transition-[background-color,transform] duration-200 hover:bg-[#7BCE36] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8CE043] focus-visible:ring-offset-2 focus-visible:ring-offset-brand-black active:scale-[0.97]"
              >
                Order a design
              </Link>
            </div>
            <NewsletterForm />
          </div>

          <div className="min-w-0">
            <h3 className={headingClasses}>Services</h3>
            <ul className="mt-4 space-y-3">
              {footerLinks.services.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={linkClasses}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="min-w-0">
            <h3 className={headingClasses}>Company</h3>
            <ul className="mt-4 space-y-3">
              {footerLinks.company.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={linkClasses}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="min-w-0">
            <h3 className={headingClasses}>Contact</h3>
            <ul className="mt-4 space-y-3">
              <li>
                <a
                  href={`tel:+${settings.phoneE164}`}
                  className={linkClasses}
                >
                  {settings.phone}
                </a>
              </li>
              <li className="min-w-0">
                <CopyEmailButton
                  email={settings.email}
                  tone="dark"
                  className="w-full justify-between rounded-2xl px-3 py-2.5 text-xs sm:text-xs"
                />
              </li>
              <li>
                <a
                  href={whatsappInquiryUrl(settings.whatsapp)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={linkClasses}
                >
                  WhatsApp
                </a>
              </li>
              <li>
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={linkClasses}
                >
                  {settings.instagram}
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-6 text-sm text-neutral-300 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>
            © {year} {brand.name}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <ul className="flex items-center gap-6">
              {footerLinks.legal.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={linkClasses}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
            <span className="inline-flex items-center rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-semibold text-neutral-200">
              English (ZA)
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
