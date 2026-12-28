import type { Metadata } from "next";
import Link from "next/link";

import { buttonClasses } from "@/components/ui/button";
import { brand } from "@/config/brand";
import { getBusinessSettings } from "@/lib/business-settings/get-business-settings";
import { whatsappUrl } from "@/lib/utils/whatsapp";

export const metadata: Metadata = {
  title: `${brand.name} | Design that elevates brands.`,
  description: brand.description,
};

const steps = [
  {
    number: "01",
    title: "Choose a service",
    description: "Browse our rate card and select the design you need.",
  },
  {
    number: "02",
    title: "Share your brief",
    description:
      "Tell us about your project, your text and your deadline.",
  },
  {
    number: "03",
    title: "Pay by EFT",
    description:
      "Pay via electronic transfer and upload your proof of payment.",
  },
  {
    number: "04",
    title: "Receive your design",
    description:
      "We design, you review, and we deliver your final files.",
  },
];

const reasons = [
  {
    title: "Fast, professional turnaround",
    description:
      "Clear timelines and efficient delivery for your design project.",
  },
  {
    title: "Two revision rounds on eligible standard orders",
    description:
      "We refine your design with two revision rounds included on eligible standard orders.",
  },
  {
    title: "Secure EFT payment and private file delivery",
    description:
      "Pay by EFT and receive your final files privately and securely.",
  },
];

export default async function HomePage() {
  const settings = await getBusinessSettings();

  return (
    <>
      <section className="bg-brand-surface py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-semibold uppercase tracking-widest text-brand-gold-dark">
            {brand.tagline}
          </p>
          <h1 className="mt-4 max-w-4xl text-5xl font-black tracking-tight text-balance text-brand-black md:text-6xl lg:text-7xl">
            YOUR IDEAS. OUR CREATIVITY. YOUR IMPACT.
          </h1>
          <p className="mt-6 max-w-xl text-lg text-neutral-600">
            Professional graphic design for individuals, churches, businesses
            and organisations across South Africa.
          </p>
          <div className="mt-10 flex flex-col gap-4 sm:flex-row">
            <Link href="/services" className={buttonClasses("gold", "lg")}>
              Order a design
            </Link>
            <Link href="/rate-card" className={buttonClasses("outline", "lg")}>
              View rate card
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-white py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-black tracking-tight text-brand-black sm:text-4xl">
            HOW IT WORKS
          </h2>
          <ol className="mt-12 grid gap-10 md:grid-cols-2 lg:grid-cols-4">
            {steps.map((step) => (
              <li key={step.number}>
                <p className="text-4xl font-black tracking-tight text-brand-gold-dark">
                  {step.number}
                </p>
                <h3 className="mt-4 text-lg font-bold text-brand-black">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                  {step.description}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-brand-black py-24 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-black tracking-tight sm:text-4xl">
            WHY JUMP GRAPHICS
          </h2>
          <div className="mt-12 grid gap-10 md:grid-cols-3">
            {reasons.map((reason) => (
              <div key={reason.title}>
                <h3 className="text-lg font-bold text-brand-gold">
                  {reason.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-neutral-400">
                  {reason.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-brand-surface py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-black tracking-tight text-brand-black sm:text-4xl">
            READY TO START?
          </h2>
          <p className="mt-4 max-w-xl text-lg text-neutral-600">
            {brand.description}
          </p>
          <div className="mt-10 flex flex-col gap-4 sm:flex-row">
            <a
              href={whatsappUrl(settings.whatsapp)}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClasses("gold", "lg")}
            >
              Chat on WhatsApp
            </a>
            <a
              href={`mailto:${settings.email}`}
              className={buttonClasses("outline", "lg")}
            >
              {settings.email}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
