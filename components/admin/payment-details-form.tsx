"use client";

import { useActionState } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { initialEftDetailsFormState } from "@/lib/payments/action-state";
import { saveEftDetails } from "@/lib/payments/actions";
import type { EftDetails } from "@/lib/payments/types";

export function PaymentDetailsForm({ details }: { details: EftDetails }) {
  const [state, formAction, isPending] = useActionState(
    saveEftDetails,
    initialEftDetailsFormState,
  );

  return (
    <form action={formAction} className="space-y-6">
      {state.status === "error" && state.message ? (
        <Alert variant="danger">
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      ) : null}

      {state.status === "success" && state.message ? (
        <Alert variant="success">
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="bankName">Bank name</Label>
          <Input
            id="bankName"
            name="bankName"
            type="text"
            defaultValue={details.bankName ?? ""}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="accountName">Account name</Label>
          <Input
            id="accountName"
            name="accountName"
            type="text"
            defaultValue={details.accountName ?? ""}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="accountNumber">Account number</Label>
          <Input
            id="accountNumber"
            name="accountNumber"
            type="text"
            inputMode="numeric"
            defaultValue={details.accountNumber ?? ""}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="branchCode">Branch code</Label>
          <Input
            id="branchCode"
            name="branchCode"
            type="text"
            inputMode="numeric"
            defaultValue={details.branchCode ?? ""}
          />
        </div>
      </div>

      <p className="text-xs text-neutral-600">
        These details are shown only to signed-in customers on unpaid orders.
        Leave fields blank until they are ready to share.
      </p>

      <Button
        type="submit"
        variant="gold"
        size="md"
        disabled={isPending}
        aria-busy={isPending}
      >
        {isPending ? "Saving payment details…" : "Save payment details"}
      </Button>
    </form>
  );
}
