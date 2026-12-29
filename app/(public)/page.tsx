import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import {
  ArrowRight,
  Building2,
  Church,
  Clock,
  FileText,
  Heart,
  Info,
  Layers,
  LogIn,
  MessageCircle,
  Palette,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";

import { WorkGallery } from "@/components/portfolio/work-gallery";
import { WorkGallerySkeleton } from "@/components/portfolio/work-gallery-skeleton";
import { buttonClasses } from "@/components/ui/button";
import { CopyEmailButton } from "@/components/ui/copy-email-button";
import { Reveal } from "@/components/ui/reveal";
import { brand } from "@/config/brand";
import type { PortfolioItem } from "@/config/portfolio";
import { getBusinessSettings } from "@/lib/business-settings/get-business-settings";
import { getPortfolioItems } from "@/lib/portfolio/get-portfolio-items";
import { cn } from "@/lib/utils/cn";
import { whatsappInquiryUrl } from "@/lib/utils/whatsapp";

export const metadata: Metadata = {
  title: `${brand.name} | Design that elevates brands.`,
  description: brand.description,
};

const steps = [
  {
    number: "01",
    title: "Choose a service",
    description: "Browse our rate card and select the design you need.",
    icon: Palette,
  },
  {
    number: "02",
    title: "Share your brief",
    description:
      "Tell us about your project, your text and your deadline.",
    icon: FileText,
  },
  {
    number: "03",
    title: "Pay by EFT",
    description:
      "Pay via electronic transfer and upload your proof of payment.",
    note: "Work begins once we verify your EFT payment — upload your proof of payment and we'll review it.",
    icon: ShieldCheck,
  },
  {
    number: "04",
    title: "Receive your design",
    description: "We design, you review, and we deliver your final files.",
    icon: Sparkles,
  },
];

const reasons = [
  {
    title: "Fast, professional turnaround",
    description:
      "Clear timelines and efficient delivery for your design project.",
    icon: Clock,
  },
  {
    title: "Two revision rounds on eligible standard orders",
    description:
      "We refine your design with two revision rounds included on eligible standard orders.",
    note: "Eligible standard orders include the revision rounds shown on each service in the rate card.",
    icon: Layers,
  },
  {
    title: "Secure EFT payment and private file delivery",
    description:
      "Pay by EFT and receive your final files privately and securely.",
    icon: ShieldCheck,
  },
];

const audiences = [
  { label: "Individuals", icon: Users },
  { label: "Churches", icon: Church },
  { label: "Businesses", icon: Building2 },
  { label: "Organisations", icon: Heart },
];

export default async function HomePage() {
  const [settings, items] = await Promise.all([
    getBusinessSettings(),
    getPortfolioItems(),
  ]);

  return (
    <>
      {/* Hero */}
      <section className="hero-backdrop bg-grain relative isolate overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="ambient-orb ambient-orb-a orb-gold -left-24 top-[-14%] h-[420px] w-[420px]" />
          <div className="ambient-orb ambient-orb-b orb-teal right-[-10%] top-[16%] h-[460px] w-[460px]" />
          <div className="ambient-orb ambient-orb-c orb-warm bottom-[-26%] left-[30%] h-[380px] w-[380px]" />
        </div>

        <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-12 px-4 pb-20 pt-14 sm:px-6 sm:pb-24 sm:pt-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:px-8 lg:pb-28 lg:pt-24">
          <div>
            <p
              className="hero-animate text-xs font-bold uppercase tracking-[0.22em] text-brand-gold-dark sm:text-sm"
              style={{ animationDelay: "0ms" }}
            >
              {brand.tagline.toUpperCase()}
            </p>
            <h1
              className="hero-animate mt-5 max-w-2xl text-balance text-[2.35rem] font-black leading-[1.02] tracking-[-0.04em] text-brand-black sm:text-6xl sm:leading-[0.98] lg:text-7xl"
              style={{ animationDelay: "120ms" }}
            >
              YOUR IDEAS.
              <br />
              <span className="text-brand-gold-dark">OUR CREATIVITY.</span>
              <br />
              YOUR IMPACT.
            </h1>
            <p
              className="hero-animate mt-6 max-w-xl text-pretty text-lg leading-relaxed text-neutral-700"
              style={{ animationDelay: "240ms" }}
            >
              {brand.description} From a single poster to a complete brand
              identity, we turn your ideas into work that stands out.
            </p>
            <div
              className="hero-animate mt-9 flex flex-col gap-3 sm:flex-row sm:items-center"
              style={{ animationDelay: "360ms" }}
            >
              <Link href="/services" className={buttonClasses("gold", "lg")}>
                Order a design
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link href="/rate-card" className={buttonClasses("outline", "lg")}>
                View rate card
              </Link>
            </div>

            <div
              className="hero-animate mt-5 space-y-4"
              style={{ animationDelay: "480ms" }}
            >
              <p className="text-sm text-neutral-600">
                EFT payments · Two revision rounds on eligible standard orders
              </p>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-semibold">
                <Link
                  href="/login?next=%2Faccount"
                  className="inline-flex min-h-10 items-center gap-2 rounded-sm text-brand-black underline decoration-brand-gold underline-offset-4 transition-colors hover:text-brand-gold-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold-dark focus-visible:ring-offset-2"
                >
                  <LogIn
                    className="h-4 w-4 text-brand-gold-dark"
                    aria-hidden="true"
                  />
                  Client portal
                </Link>
                <a
                  href={whatsappInquiryUrl(settings.whatsapp)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-10 items-center gap-2 rounded-sm text-brand-black underline decoration-brand-gold underline-offset-4 transition-colors hover:text-brand-gold-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold-dark focus-visible:ring-offset-2"
                >
                  <MessageCircle
                    className="h-4 w-4 text-brand-gold-dark"
                    aria-hidden="true"
                  />
                  WhatsApp inquiry
                </a>
              </div>
            </div>
          </div>

          <div
            className="hero-animate group relative mx-auto h-[430px] w-full max-w-[540px] sm:h-[520px] lg:h-[560px]"
            style={{ animationDelay: "600ms" }}
          >
            <HeroWorkPreview items={items} />
          </div>
        </div>
      </section>

      {/* Trust strip */}
      <section
        aria-label="Who we design for"
        className="border-y border-neutral-200 bg-white"
      >
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-7 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-gold-dark">
            Designed for
          </p>
          <ul className="grid grid-cols-2 gap-x-8 gap-y-4 sm:grid-cols-4">
            {audiences.map((audience) => (
              <li
                key={audience.label}
                className="flex items-center gap-2.5 text-sm font-semibold text-brand-black"
              >
                <audience.icon
                  className="h-4 w-4 shrink-0 text-brand-gold-dark"
                  aria-hidden="true"
                />
                {audience.label}
              </li>
            ))}
          </ul>
          <p className="text-sm text-neutral-600">
            Serving clients across South Africa
          </p>
        </div>
      </section>

      {/* Selected Work */}
      <Suspense fallback={<WorkGallerySkeleton />}>
        <SelectedWorkSection />
      </Suspense>

      {/* How it works */}
      <section
        id="how-it-works"
        className="bg-grid-lines relative border-y border-neutral-200/70 bg-brand-surface py-20 sm:py-24 lg:py-28"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-brand-gold-dark">
              The Process
            </p>
            <h2 className="mt-3 text-3xl font-black tracking-tight text-brand-black sm:text-4xl">
              HOW IT WORKS
            </h2>
            <p className="mt-4 text-base leading-relaxed text-neutral-700 sm:text-lg">
              Four clear steps from your brief to final files.
            </p>
          </Reveal>

          <ol className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => (
              <li key={step.number} className="h-full">
                <Reveal delay={index * 80} className="h-full">
                  <div className="card-lift flex h-full flex-col rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-brand-black text-sm font-black text-brand-gold-light">
                        {step.number}
                      </span>
                      <step.icon
                        className="h-5 w-5 text-brand-gold-dark"
                        aria-hidden="true"
                      />
                    </div>
                    <h3 className="mt-5 text-lg font-bold text-brand-black">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                      {step.description}
                    </p>
                    {step.note ? (
                      <p className="mt-4 rounded-lg border border-brand-gold/35 bg-brand-gold/10 p-3 text-xs leading-relaxed text-neutral-700">
                        <span className="font-bold text-brand-black">
                          Good to know:{" "}
                        </span>
                        {step.note}
                      </p>
                    ) : null}
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Why JUMP GRAPHICS */}
      <section className="why-glow relative overflow-hidden py-20 text-white sm:py-24 lg:py-28">
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-brand-gold-light">
              Why {brand.name}
            </p>
            <h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">
              Design that works as hard as you do.
            </h2>
          </Reveal>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {reasons.map((reason, index) => (
              <Reveal key={reason.title} delay={index * 80} className="h-full">
                <div className="flex h-full flex-col rounded-xl border border-white/10 bg-white/[0.04] p-7 shadow-[0_24px_60px_-30px_rgba(0,0,0,0.8)] backdrop-blur-sm transition-[transform,border-color,background-color] duration-300 hover:-translate-y-1 hover:border-brand-gold-light/40 hover:bg-white/[0.06]">
                  <reason.icon
                    className="h-6 w-6 text-brand-gold-light"
                    aria-hidden="true"
                  />
                  <h3 className="mt-5 text-lg font-bold text-brand-gold-light">
                    {reason.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-neutral-200">
                    {reason.description}
                  </p>
                  {reason.note ? (
                    <p className="mt-4 flex items-start gap-2 rounded-lg border border-white/10 bg-black/25 p-3 text-xs leading-relaxed text-neutral-200">
                      <Info
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-gold-light"
                        aria-hidden="true"
                      />
                      <span>{reason.note}</span>
                    </p>
                  ) : null}
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Ready to start */}
      <section className="bg-grain relative isolate overflow-hidden bg-white py-20 sm:py-24 lg:py-28">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="ambient-orb ambient-orb-b orb-gold -right-24 top-[-18%] h-[380px] w-[380px] opacity-45" />
          <div className="ambient-orb ambient-orb-c orb-teal bottom-[-32%] left-[-8%] h-[400px] w-[400px] opacity-35" />
        </div>

        <div className="relative z-10 mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:px-8">
          <Reveal>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-brand-gold-dark">
              Ready to start?
            </p>
            <h2 className="mt-3 max-w-xl text-3xl font-black tracking-tight text-brand-black sm:text-4xl">
              Tell us what you&apos;re imagining.
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-neutral-700 sm:text-lg">
              Choose a service on our rate card to begin an order, or send us a
              message and we&apos;ll help you find the right starting point.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/services" className={buttonClasses("gold", "lg")}>
                Order a design
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <a
                href={whatsappInquiryUrl(settings.whatsapp)}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonClasses("outline", "lg")}
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                Chat on WhatsApp
              </a>
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-semibold">
              <Link
                href="/login?next=%2Faccount"
                className="inline-flex min-h-10 items-center gap-2 rounded-sm text-brand-black underline decoration-brand-gold underline-offset-4 transition-colors hover:text-brand-gold-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold-dark focus-visible:ring-offset-2"
              >
                <LogIn
                  className="h-4 w-4 text-brand-gold-dark"
                  aria-hidden="true"
                />
                Client portal
              </Link>
              <Link
                href="/rate-card"
                className="inline-flex min-h-10 items-center gap-2 rounded-sm text-brand-black underline decoration-brand-gold underline-offset-4 transition-colors hover:text-brand-gold-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold-dark focus-visible:ring-offset-2"
              >
                View rate card
              </Link>
            </div>
          </Reveal>

          <Reveal delay={120}>
            <div className="rounded-2xl border border-neutral-200 bg-brand-surface p-7 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-gold-dark">
                Prefer email?
              </p>
              <p className="mt-3 text-xl font-black tracking-tight text-brand-black">
                Send your brief directly.
              </p>
              <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                Copy our email address and share your project details — we
                will get back to you with next steps.
              </p>
              <div className="mt-5">
                <CopyEmailButton email={settings.email} />
              </div>
              <p className="mt-4 text-xs text-neutral-600">
                Or call{" "}
                <a
                  href={`tel:+${settings.phoneE164}`}
                  className="font-semibold text-brand-black underline decoration-brand-gold underline-offset-4 transition-colors hover:text-brand-gold-dark"
                >
                  {settings.phone}
                </a>
              </p>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}

async function SelectedWorkSection() {
  const items = await getPortfolioItems();
  return <WorkGallery items={items} />;
}

function HeroWorkPreview({ items }: { items: PortfolioItem[] }) {
  if (items.length === 0) {
    return <HeroBrandCard />;
  }

  const previewItems = items.slice(0, 3);

  if (previewItems.length === 1) {
    return (
      <div className="flex h-full items-center justify-center">
        <HeroWorkCard
          item={previewItems[0]}
          highPriority
          className="w-[68%] max-w-[320px] -rotate-[2deg] group-hover:-translate-y-1.5 group-hover:rotate-0"
        />
        <HeroWorkCaption />
      </div>
    );
  }

  if (previewItems.length === 2) {
    return (
      <>
        <HeroWorkCard
          item={previewItems[0]}
          highPriority
          className="absolute left-[2%] top-[10%] w-[52%] -rotate-[5deg] group-hover:-translate-x-1.5 group-hover:-translate-y-1 group-hover:-rotate-[7deg]"
        />
        <HeroWorkCard
          item={previewItems[1]}
          className="absolute right-[2%] top-[18%] w-[50%] rotate-[4deg] group-hover:translate-x-1.5 group-hover:-translate-y-1.5 group-hover:rotate-[6deg]"
        />
        <HeroWorkCaption />
      </>
    );
  }

  return (
    <>
      <HeroWorkCard
        item={previewItems[0]}
        highPriority
        className="absolute right-0 top-2 w-[58%] rotate-[4deg] group-hover:translate-x-1.5 group-hover:-translate-y-1.5 group-hover:rotate-[6deg]"
      />
      <div className="hero-float absolute left-0 top-[16%] w-[46%]">
        <HeroWorkCard
          item={previewItems[1]}
          className="-rotate-[6deg] group-hover:-translate-x-2 group-hover:-translate-y-1 group-hover:-rotate-[8deg]"
        />
      </div>
      <HeroWorkCard
        item={previewItems[2]}
        className="absolute left-[28%] top-[28%] w-[52%] rotate-[2deg] group-hover:-translate-y-2.5 group-hover:rotate-0"
      />
      <HeroWorkCaption />
    </>
  );
}

function HeroWorkCard({
  item,
  className,
  highPriority = false,
}: {
  item: PortfolioItem;
  className?: string;
  highPriority?: boolean;
}) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border border-white/80 bg-white p-2 shadow-[0_30px_60px_-25px_rgba(20,20,20,0.45)] transition-transform duration-700 ease-out",
        className,
      )}
    >
      <div className="relative flex aspect-[4/5] items-center justify-center overflow-hidden rounded-lg bg-brand-muted p-1.5">
        <Image
          src={item.image}
          alt=""
          width={item.width}
          height={item.height}
          sizes="(max-width: 1024px) 45vw, 260px"
          loading="eager"
          fetchPriority={highPriority ? "high" : "auto"}
          className="h-full w-full rounded-md bg-white object-contain"
        />
      </div>
    </div>
  );
}

function HeroWorkCaption() {
  return (
    <div className="absolute bottom-1 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-full border border-neutral-200 bg-white/95 px-3.5 py-1.5 text-[11px] font-semibold tracking-wide text-neutral-700 shadow-sm backdrop-blur">
      Selected work
    </div>
  );
}

function HeroBrandCard() {
  return (
    <div className="flex h-full items-center justify-center">
      <div
        aria-hidden="true"
        className="absolute right-[8%] top-[8%] h-24 w-24 rotate-6 rounded-2xl border border-brand-gold/30 bg-white/70 shadow-sm"
      />
      <div
        aria-hidden="true"
        className="absolute bottom-[12%] left-[4%] h-20 w-20 -rotate-6 rounded-xl bg-brand-black/[0.04]"
      />
      <div className="relative w-[72%] max-w-[330px] -rotate-[2deg] rounded-2xl border border-neutral-200 bg-white p-4 shadow-[0_30px_70px_-30px_rgba(20,20,20,0.45)] transition-transform duration-700 ease-out group-hover:rotate-0 sm:p-5">
        <div className="flex aspect-square items-center justify-center rounded-xl border border-neutral-100 bg-white p-4">
          <Image
            src="/brand/logo.png"
            alt=""
            width={512}
            height={512}
            loading="eager"
            fetchPriority="high"
            sizes="(max-width: 1024px) 40vw, 260px"
            className="h-full w-full object-contain"
          />
        </div>
        <div className="mt-4 flex items-center justify-between gap-3 border-t border-neutral-100 pt-4">
          <div className="min-w-0">
            <p className="text-xs font-black uppercase tracking-[0.18em] text-brand-black">
              {brand.name}
            </p>
            <p className="mt-0.5 text-[11px] text-neutral-500">
              {brand.tagline}
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-brand-gold/20 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-brand-gold-dark ring-1 ring-inset ring-brand-gold/40">
            Portfolio
          </span>
        </div>
      </div>
    </div>
  );
}
