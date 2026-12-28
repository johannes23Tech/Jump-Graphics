import type { Metadata } from "next";

import { ContactForm } from "@/components/contact/contact-form";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { brand } from "@/config/brand";
import { getBusinessSettings } from "@/lib/business-settings/get-business-settings";
import { whatsappUrl } from "@/lib/utils/whatsapp";

export const metadata: Metadata = {
  title: "Contact | JUMP GRAPHICS",
  description: `Get in touch with ${brand.name} by phone, email or WhatsApp, or send a project message.`,
};

const contactLinkClasses =
  "text-brand-black underline decoration-brand-gold underline-offset-4 transition-colors hover:text-brand-gold-dark";

export default async function ContactPage() {
  const settings = await getBusinessSettings();

  return (
    <main className="mx-auto max-w-5xl px-4 py-24">
      <h1 className="text-4xl font-black tracking-tight">Contact</h1>
      <p className="mt-4 max-w-3xl text-lg text-neutral-600">
        {brand.description}
      </p>

      <div className="mt-10 grid gap-10 lg:grid-cols-2">
        <div>
          <h2 className="text-xl font-bold text-brand-black">
            Get in touch directly
          </h2>
          <ul className="mt-6 space-y-4 text-base">
            <li>
              <span className="font-semibold text-neutral-700">Phone: </span>
              <a
                href={`tel:+${settings.phoneE164}`}
                className={contactLinkClasses}
              >
                {settings.phone}
              </a>
            </li>
            <li>
              <span className="font-semibold text-neutral-700">Email: </span>
              <a
                href={`mailto:${settings.email}`}
                className={contactLinkClasses}
              >
                {settings.email}
              </a>
            </li>
            <li>
              <span className="font-semibold text-neutral-700">WhatsApp: </span>
              <a
                href={whatsappUrl(settings.whatsapp)}
                target="_blank"
                rel="noopener noreferrer"
                className={contactLinkClasses}
              >
                Chat on WhatsApp
              </a>
            </li>
            <li>
              <span className="font-semibold text-neutral-700">
                Instagram:{" "}
              </span>
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={contactLinkClasses}
              >
                {settings.instagram}
              </a>
            </li>
          </ul>
        </div>

        <Card>
          <CardHeader>
            <h2 className="text-xl font-bold text-brand-black">
              Send us a message
            </h2>
            <p className="mt-1 text-sm text-neutral-600">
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
