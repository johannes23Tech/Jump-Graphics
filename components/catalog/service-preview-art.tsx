import {
  getServiceCategoryId,
  type CatalogCategoryId,
} from "@/config/catalog";
import type { Service } from "@/lib/services/types";

type ServicePreviewArtProps = {
  service: Pick<Service, "slug" | "name">;
};

function EmailSignaturePreview() {
  return (
    <div className="absolute inset-0 bg-[linear-gradient(135deg,#FDF8F2_0%,#FFFFFF_48%,#F1E4BF_100%)] p-4 sm:p-5">
      <div className="flex h-full items-center justify-center">
        <div className="w-full max-w-[260px] rounded-2xl border border-white/80 bg-white p-3.5 shadow-[0_18px_35px_-22px_rgba(17,24,39,0.45)] transition-transform duration-500 group-hover:scale-[1.04]">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#141414] text-sm font-black text-[#D4A922]">
              JG
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-black leading-none tracking-tight text-[#111827]">
                Your Name
              </p>
              <p className="mt-1 text-[8px] font-semibold text-[#C49A1A]">
                Job title / role
              </p>
              <div className="mt-2 h-1 w-4/5 rounded-full bg-[#E5E7EB]" />
              <div className="mt-1 h-1 w-3/5 rounded-full bg-[#E5E7EB]" />
            </div>
          </div>
          <div className="mt-3 flex items-center gap-1.5 border-t border-[#E5E7EB] pt-2.5">
            <span className="h-1.5 w-14 rounded-full bg-[#141414]" />
            <span className="h-1.5 w-8 rounded-full bg-[#C49A1A]" />
            <span className="ml-auto h-3.5 w-3.5 rounded-full bg-[#C026D3]/20 ring-1 ring-[#C026D3]/40" />
          </div>
        </div>
      </div>
    </div>
  );
}

function BrandingPreview() {
  return (
    <div className="absolute inset-0 bg-[linear-gradient(135deg,#141414_0%,#24211A_55%,#7A6112_130%)] p-4 sm:p-5">
      <div className="flex h-full items-center justify-center gap-3">
        <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-[#FAF8F3] shadow-[0_18px_35px_-20px_rgba(0,0,0,0.8)] transition-transform duration-500 group-hover:-rotate-3 group-hover:scale-105 sm:h-24 sm:w-24">
          <span className="text-2xl font-black tracking-tighter text-[#141414] sm:text-3xl">
            J<span className="text-[#C49A1A]">.</span>
          </span>
        </div>
        <div className="space-y-2">
          <div className="flex gap-1.5">
            <span className="h-6 w-6 rounded-full bg-[#C49A1A] shadow-sm" />
            <span className="h-6 w-6 rounded-full bg-[#FAF8F3] shadow-sm" />
            <span className="h-6 w-6 rounded-full bg-[#C026D3] shadow-sm" />
            <span className="h-6 w-6 rounded-full bg-[#8CE043] shadow-sm" />
          </div>
          <p className="text-2xl font-black leading-none tracking-tight text-white">
            Aa
          </p>
          <div className="h-1 w-16 rounded-full bg-white/30" />
          <div className="h-1 w-10 rounded-full bg-white/20" />
        </div>
      </div>
    </div>
  );
}

function SocialMediaPreview() {
  return (
    <div className="absolute inset-0 bg-[linear-gradient(135deg,#FDF8F2_0%,#FBEFF0_48%,#F4E3C4_100%)] p-4 sm:p-5">
      <div className="grid h-full grid-cols-3 gap-2 transition-transform duration-500 group-hover:scale-[1.03]">
        <div className="flex flex-col justify-between rounded-xl bg-[#141414] p-2.5 text-white">
          <span className="h-5 w-5 rounded-full bg-[#C49A1A]" />
          <div>
            <p className="text-[8px] font-black leading-tight">NEW POST</p>
            <div className="mt-1.5 h-1 w-3/4 rounded-full bg-white/30" />
          </div>
        </div>
        <div className="flex flex-col justify-between rounded-xl bg-[#C026D3] p-2.5 text-white">
          <span className="text-lg font-black leading-none">“</span>
          <div>
            <div className="h-1 w-full rounded-full bg-white/50" />
            <div className="mt-1 h-1 w-2/3 rounded-full bg-white/30" />
          </div>
        </div>
        <div className="flex flex-col justify-between rounded-xl bg-[#FAF8F3] p-2.5 ring-1 ring-[#E5E7EB]">
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#8CE043] text-[10px] font-black text-[#111827]">
            +
          </span>
          <div>
            <div className="h-1 w-full rounded-full bg-[#141414]/70" />
            <div className="mt-1 h-1 w-1/2 rounded-full bg-[#C49A1A]" />
          </div>
        </div>
      </div>
    </div>
  );
}

function ChurchEventsPreview() {
  return (
    <div className="absolute inset-0 overflow-hidden bg-[linear-gradient(140deg,#FDF8F2_0%,#F3E5C2_100%)] p-4 sm:p-5">
      <div
        aria-hidden="true"
        className="absolute -right-8 -top-10 h-36 w-36 rounded-full border-[18px] border-[#C49A1A]/20"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-12 -left-8 h-32 w-32 rounded-full bg-[#C026D3]/10"
      />
      <div className="relative flex h-full items-center justify-center">
        <div className="w-full max-w-[220px] rounded-xl border border-white bg-white/90 p-3 shadow-[0_16px_35px_-22px_rgba(17,24,39,0.45)] backdrop-blur-sm transition-transform duration-500 group-hover:-translate-y-1 group-hover:rotate-[-1deg]">
          <div className="flex items-center justify-between">
            <span className="h-1.5 w-8 rounded-full bg-[#C49A1A]" />
            <span className="text-[7px] font-black uppercase tracking-[0.18em] text-neutral-500">
              Save the date
            </span>
          </div>
          <p className="mt-2 text-lg font-black leading-none tracking-tight text-[#111827]">
            EVENT
            <br />
            <span className="text-[#C026D3]">SUNDAY</span>
          </p>
          <div className="mt-2.5 flex items-center gap-2">
            <div className="h-1 flex-1 rounded-full bg-[#E5E7EB]" />
            <div className="h-1 w-8 rounded-full bg-[#141414]" />
          </div>
        </div>
      </div>
    </div>
  );
}

function PrintMarketingPreview() {
  return (
    <div className="absolute inset-0 bg-[linear-gradient(135deg,#EFE6D4_0%,#FAF8F3_55%,#FFFFFF_100%)] p-4 sm:p-5">
      <div className="relative flex h-full items-center justify-center">
        <div className="absolute h-[72%] w-[46%] -rotate-6 rounded-xl border border-[#E5E7EB] bg-white shadow-[0_14px_30px_-22px_rgba(17,24,39,0.4)] transition-transform duration-500 group-hover:-translate-x-1 group-hover:-rotate-8" />
        <div className="absolute h-[78%] w-[50%] rotate-3 rounded-xl border border-[#E5E7EB] bg-[#141414] p-3 shadow-[0_18px_35px_-20px_rgba(17,24,39,0.6)] transition-transform duration-500 group-hover:translate-x-1 group-hover:rotate-6">
          <div className="h-2 w-8 rounded-full bg-[#C49A1A]" />
          <p className="mt-2 text-base font-black leading-none tracking-tight text-white">
            PRINT
          </p>
          <div className="mt-2 space-y-1">
            <div className="h-1 w-4/5 rounded-full bg-white/25" />
            <div className="h-1 w-3/5 rounded-full bg-white/15" />
          </div>
          <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between">
            <div className="h-6 w-6 rounded-lg bg-[#C026D3]/70" />
            <div className="h-8 w-10 rounded-lg bg-[#FAF8F3]/90" />
          </div>
        </div>
      </div>
    </div>
  );
}

function DigitalWebPreview() {
  return (
    <div className="absolute inset-0 bg-[linear-gradient(135deg,#FDF8F2_0%,#F1F5F9_100%)] p-4 sm:p-5">
      <div className="flex h-full items-center justify-center">
        <div className="w-full max-w-[260px] overflow-hidden rounded-xl border border-[#E5E7EB] bg-white shadow-[0_18px_35px_-22px_rgba(17,24,39,0.4)] transition-transform duration-500 group-hover:scale-[1.03]">
          <div className="flex items-center gap-1 border-b border-[#E5E7EB] bg-[#FAF8F3] px-2.5 py-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-[#C026D3]/60" />
            <span className="h-1.5 w-1.5 rounded-full bg-[#C49A1A]/60" />
            <span className="h-1.5 w-1.5 rounded-full bg-[#8CE043]/80" />
            <span className="ml-2 h-1.5 w-16 rounded-full bg-[#D1D5DB]" />
          </div>
          <div className="grid grid-cols-[1.2fr_0.8fr] gap-2 p-2.5">
            <div>
              <div className="h-2 w-3/4 rounded-full bg-[#111827]" />
              <div className="mt-1.5 h-1 w-full rounded-full bg-[#D1D5DB]" />
              <div className="mt-1 h-1 w-4/5 rounded-full bg-[#D1D5DB]" />
              <div className="mt-2.5 h-4 w-14 rounded-full bg-[#8CE043]" />
            </div>
            <div className="rounded-lg bg-[#141414] p-2">
              <div className="h-1.5 w-5 rounded-full bg-[#C49A1A]" />
              <div className="mt-2 h-6 w-full rounded-md bg-white/15" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function DocumentsPreview() {
  return (
    <div className="absolute inset-0 bg-[linear-gradient(135deg,#F8F5EF_0%,#FFFFFF_55%,#F3E9D2_100%)] p-4 sm:p-5">
      <div className="flex h-full items-center justify-center gap-3">
        <div className="h-[82%] w-[38%] max-w-[110px] rotate-[-3deg] rounded-lg border border-[#E5E7EB] bg-white p-2.5 shadow-[0_16px_30px_-22px_rgba(17,24,39,0.4)] transition-transform duration-500 group-hover:-translate-y-1 group-hover:-rotate-6">
          <div className="h-4 w-4 rounded-full bg-[#141414]" />
          <div className="mt-1.5 h-1.5 w-10 rounded-full bg-[#111827]" />
          <div className="mt-1 h-1 w-8 rounded-full bg-[#C49A1A]" />
          <div className="mt-3 space-y-1">
            <div className="h-1 w-full rounded-full bg-[#E5E7EB]" />
            <div className="h-1 w-4/5 rounded-full bg-[#E5E7EB]" />
            <div className="h-1 w-full rounded-full bg-[#E5E7EB]" />
            <div className="h-1 w-3/5 rounded-full bg-[#E5E7EB]" />
          </div>
        </div>
        <div className="h-[86%] w-[42%] max-w-[120px] rotate-[2deg] rounded-lg border border-[#E5E7EB] bg-[#141414] p-2.5 shadow-[0_18px_35px_-22px_rgba(17,24,39,0.6)] transition-transform duration-500 group-hover:translate-y-1 group-hover:rotate-6">
          <div className="flex items-end gap-1.5 pt-3">
            <span className="h-5 w-2.5 rounded-t-sm bg-[#C49A1A]" />
            <span className="h-8 w-2.5 rounded-t-sm bg-[#C026D3]" />
            <span className="h-11 w-2.5 rounded-t-sm bg-[#8CE043]" />
            <span className="h-6 w-2.5 rounded-t-sm bg-white/60" />
          </div>
          <div className="mt-2 h-1 w-4/5 rounded-full bg-white/25" />
          <div className="mt-1 h-1 w-3/5 rounded-full bg-white/15" />
        </div>
      </div>
    </div>
  );
}

function PreviewByCategory({ categoryId }: { categoryId: CatalogCategoryId }) {
  switch (categoryId) {
    case "email-signature":
      return <EmailSignaturePreview />;
    case "branding":
      return <BrandingPreview />;
    case "social-media":
      return <SocialMediaPreview />;
    case "church-events":
      return <ChurchEventsPreview />;
    case "print-marketing":
      return <PrintMarketingPreview />;
    case "digital-web":
      return <DigitalWebPreview />;
    case "documents-admin":
      return <DocumentsPreview />;
    default:
      return <PrintMarketingPreview />;
  }
}

export function ServicePreviewArt({ service }: ServicePreviewArtProps) {
  const categoryId = getServiceCategoryId(service);
  return (
    <div
      aria-hidden="true"
      className="relative aspect-video w-full overflow-hidden"
    >
      <PreviewByCategory categoryId={categoryId} />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-white/10 opacity-70 transition-opacity duration-500 group-hover:opacity-40" />
    </div>
  );
}
