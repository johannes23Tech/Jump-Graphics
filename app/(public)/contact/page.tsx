import type { Metadata } from "next";
import {
  AtSign,
  Clock,
  Mail,
  MessageCircle,
  Phone,
} from "lucide-react";

import { ContactForm } from "@/components/contact/contact-form";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { CopyEmailButton } from "@/components/ui/copy-email-button";
import { brand } from "@/config/brand";
import { getBusinessSettings } from "@/lib/business-settings/get-business-settings";
import { whatsappInquiryUrl } from "@/lib/utils/whatsapp";

export const metadata: Metadata = {
  title: "Contact | JUMP GRAPHICS",
  description: `Get in touch with ${brand.name} by phone, email or WhatsApp, or send a project message.`,
};

const contactLinkClasses =
  "font-semibold text-brand-black underline decoration-brand-gold underline-offset-4 transition-colors hover:text-brand-gold-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold-dark focus-visible:ring-offset-2 rounded-sm";

export default async function ContactPage() {
  const settings = await getBusinessSettings();

  return (
    <main className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
      <header className="max-w-2xl">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-brand-gold-dark">
          Get in touch
        </p>
        <h1 className="mt-3 text-4xl font-black tracking-tight text-brand-black sm:text-5xl">
          Contact
        </h1>
        <p className="mt-4 text-base leading-relaxed text-neutral-700 sm:text-lg">
          {brand.description} Tell us about your project and we&apos;ll help you
          get started.
        </p>
      </header>

      <div className="mt-10 grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
        <section aria-labelledby="direct-contact-heading">
          <h2
            id="direct-contact-heading"
            className="text-xl font-bold text-brand-black"
          >
            Get in touch directly
          </h2>

          <ul className="mt-5 space-y-4">
            <li>
              <a
                href={`tel:+${settings.phoneE164}`}
                className="card-lift flex items-start gap-4 rounded-xl border border-neutral-200 bg-white p-5 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold-dark focus-visible:ring-offset-2"
              >
                <span
                  aria-hidden="true"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-surface text-brand-gold-dark"
                >
                  <Phone className="h-5 w-5" />
                </span>
                <span>
                  <span className="block text-xs font-bold uppercase tracking-[0.16em] text-neutral-600">
                    Phone
                  </span>
                  <span className="mt-1 block text-base font-semibold text-brand-black">
                    {settings.phone}
                  </span>
                </span>
              </a>
            </li>

            <li>
              <div className="card-lift rounded-xl border border-neutral-200 bg-white p-5 shadow-sm">
                <div className="flex items-start gap-4">
                  <span
                    aria-hidden="true"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-surface text-brand-gold-dark"
                  >
                    <Mail className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-neutral-600">
                      Email
                    </p>
                    <a
                      href={`mailto:${settings.email}`}
                      className={`${contactLinkClasses} mt-1 inline-block break-all text-sm`}
                    >
                      {settings.email}
                    </a>
                    <div className="mt-3">
                      <CopyEmailButton
                        email={settings.email}
                        showEmail={false}
                        className="px-3 py-2 text-xs"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </li>

            <li>
              <a
                href={whatsappInquiryUrl(settings.whatsapp)}
                target="_blank"
                rel="noopener noreferrer"
                className="card-lift flex items-start gap-4 rounded-xl border border-neutral-200 bg-white p-5 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold-dark focus-visible:ring-offset-2"
              >
                <span
                  aria-hidden="true"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-surface text-brand-gold-dark"
                >
                  <MessageCircle className="h-5 w-5" />
                </span>
                <span>
                  <span className="block text-xs font-bold uppercase tracking-[0.16em] text-neutral-600">
                    WhatsApp
                  </span>
                  <span className="mt-1 block text-base font-semibold text-brand-black">
                    Chat on WhatsApp
                  </span>
                  <span className="mt-1 block text-xs text-neutral-600">
                    Opens with a pre-filled inquiry message.
                  </span>
                </span>
              </a>
            </li>

            <li>
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="card-lift flex items-start gap-4 rounded-xl border border-neutral-200 bg-white p-5 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold-dark focus-visible:ring-offset-2"
              >
                <span
                  aria-hidden="true"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-surface text-brand-gold-dark"
                >
                  <AtSign className="h-5 w-5" />
                </span>
                <span>
                  <span className="block text-xs font-bold uppercase tracking-[0.16em] text-neutral-600">
                    Instagram
                  </span>
                  <span className="mt-1 block text-base font-semibold text-brand-black">
                    {settings.instagram}
                  </span>
                </span>
              </a>
            </li>
          </ul>

          <p className="mt-5 flex items-start gap-2.5 rounded-lg border border-neutral-200 bg-brand-surface px-4 py-3 text-xs leading-relaxed text-neutral-600">
            <Clock
              className="mt-0.5 h-4 w-4 shrink-0 text-brand-gold-dark"
              aria-hidden="true"
            />
            <span>
              We reply as soon as we can. For order-specific updates, sign in
              to the client portal to view your order status.
            </span>
          </p>
        </section>

        <Card>
          <CardHeader>
            <h2 className="text-xl font-bold text-brand-black">
              Send us a message
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-neutral-600">
              Tell us about your project and we will get back to you.
            </p>
          </CardHeader>
          <CardContent>
            <ContactForm />
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
