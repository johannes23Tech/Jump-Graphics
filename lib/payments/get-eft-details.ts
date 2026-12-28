import "server-only";

import type { EftDetails } from "@/lib/payments/types";
import { createClient } from "@/lib/supabase/server";

/**
 * Loads the EFT banking details for signed-in customers and staff. The table
 * is not readable anonymously, so this must only be called in authenticated
 * request contexts.
 */
export async function getEftDetails(): Promise<EftDetails> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("payment_settings")
    .select("bank_name, account_name, account_number, branch_code")
    .eq("id", 1)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to load EFT details: ${error.message}`);
  }

  const row = data as {
    bank_name: string | null;
    account_name: string | null;
    account_number: string | null;
    branch_code: string | null;
  } | null;

  return {
    bankName: row?.bank_name ?? null,
    accountName: row?.account_name ?? null,
    accountNumber: row?.account_number ?? null,
    branchCode: row?.branch_code ?? null,
  };
}
