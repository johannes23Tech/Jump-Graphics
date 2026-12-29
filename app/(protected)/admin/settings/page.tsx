import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { BusinessSettingsForm } from "@/components/admin/business-settings-form";
import { PaymentDetailsForm } from "@/components/admin/payment-details-form";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { AuthorizationError, requirePermission } from "@/lib/auth/require-role";
import type { BusinessSettings } from "@/lib/business-settings/types";
import type { EftDetails } from "@/lib/payments/types";
import { PERMISSIONS } from "@/lib/permissions/permissions";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Business settings | JUMP GRAPHICS",
};

type SettingsLoadResult =
  | { ok: true; settings: BusinessSettings; eftDetails: EftDetails }
  | { ok: false; reason: "forbidden" | "missing" | "error"; message?: string };

export default function AdminSettingsPage() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-14 sm:py-20">
      <Link
        href="/admin"
        className="text-sm font-medium text-neutral-600 underline decoration-brand-gold underline-offset-4 hover:text-brand-black"
      >
        Back to admin
      </Link>
      <h1 className="mt-3 text-4xl font-black tracking-tight text-brand-black">
        Business settings
      </h1>
      <p className="mt-3 text-neutral-600">
        These contact details appear on the public website.
      </p>

      <div className="mt-8">
        <Suspense
          fallback={
            <p className="text-sm text-neutral-600">Loading settings…</p>
          }
        >
          <SettingsContent />
        </Suspense>
      </div>
    </section>
  );
}

async function loadAdminSettings(): Promise<SettingsLoadResult> {
  try {
    await requirePermission(PERMISSIONS.SETTINGS_MANAGE);
  } catch (error) {
    if (error instanceof AuthorizationError) {
      return { ok: false, reason: "forbidden" };
    }

    throw error;
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("business_settings")
    .select("phone, phone_e164, email, whatsapp, instagram, instagram_url")
    .eq("id", 1)
    .maybeSingle();

  if (error) {
    return {
      ok: false,
      reason: "error",
      message: `Failed to load business settings: ${error.message}`,
    };
  }

  if (!data) {
    return { ok: false, reason: "missing" };
  }

  const row = data as {
    phone: string;
    phone_e164: string;
    email: string;
    whatsapp: string;
    instagram: string;
    instagram_url: string;
  };

  const { data: eftData, error: eftError } = await supabase
    .from("payment_settings")
    .select("bank_name, account_name, account_number, branch_code")
    .eq("id", 1)
    .maybeSingle();

  if (eftError) {
    return {
      ok: false,
      reason: "error",
      message: `Failed to load EFT payment details: ${eftError.message}`,
    };
  }

  const eftRow = eftData as {
    bank_name: string | null;
    account_name: string | null;
    account_number: string | null;
    branch_code: string | null;
  } | null;

  return {
    ok: true,
    settings: {
      phone: row.phone,
      phoneE164: row.phone_e164,
      email: row.email,
      whatsapp: row.whatsapp,
      instagram: row.instagram,
      instagramUrl: row.instagram_url,
    },
    eftDetails: {
      bankName: eftRow?.bank_name ?? null,
      accountName: eftRow?.account_name ?? null,
      accountNumber: eftRow?.account_number ?? null,
      branchCode: eftRow?.branch_code ?? null,
    },
  };
}

async function SettingsContent() {
  const result = await loadAdminSettings();

  if (!result.ok) {
    if (result.reason === "forbidden") {
      return (
        <Alert variant="danger">
          <AlertTitle>Access denied</AlertTitle>
          <AlertDescription>
            Updating business settings requires the{" "}
            <code>settings.manage</code> permission.
          </AlertDescription>
        </Alert>
      );
    }

    if (result.reason === "missing") {
      return (
        <Alert variant="warning">
          <AlertTitle>Settings row missing</AlertTitle>
          <AlertDescription>
            Apply migration <code>0003_business_settings.sql</code> to seed the
            settings row.
          </AlertDescription>
        </Alert>
      );
    }

    return (
      <Alert variant="danger">
        <AlertTitle>Could not load settings</AlertTitle>
        <AlertDescription>{result.message}</AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <h2 className="text-xl font-bold text-brand-black">
            Contact details
          </h2>
          <p className="mt-1 text-sm text-neutral-600">
            Update the phone, email, WhatsApp, and Instagram details shown
            across the site.
          </p>
        </CardHeader>
        <CardContent>
          <BusinessSettingsForm settings={result.settings} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="text-xl font-bold text-brand-black">
            EFT payment details
          </h2>
          <p className="mt-1 text-sm text-neutral-600">
            Banking details shown to signed-in customers on unpaid orders.
          </p>
        </CardHeader>
        <CardContent>
          <PaymentDetailsForm details={result.eftDetails} />
        </CardContent>
      </Card>
    </div>
  );
}
