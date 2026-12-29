"use client";

import { useActionState } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { initialBusinessSettingsFormState } from "@/lib/business-settings/action-state";
import { updateBusinessSettings } from "@/lib/business-settings/actions";
import type { BusinessSettings } from "@/lib/business-settings/types";

export function BusinessSettingsForm({
  settings,
}: {
  settings: BusinessSettings;
}) {
  const [state, formAction, isPending] = useActionState(
    updateBusinessSettings,
    initialBusinessSettingsFormState,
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
          <Label htmlFor="phone">Phone (display)</Label>
          <Input
            id="phone"
            name="phone"
            type="text"
            defaultValue={settings.phone}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="phoneE164">Phone digits (country code, no +)</Label>
          <Input
            id="phoneE164"
            name="phoneE164"
            type="text"
            inputMode="numeric"
            pattern="\d{8,15}"
            defaultValue={settings.phoneE164}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            name="email"
            type="email"
            defaultValue={settings.email}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="whatsapp">WhatsApp digits (country code, no +)</Label>
          <Input
            id="whatsapp"
            name="whatsapp"
            type="text"
            inputMode="numeric"
            pattern="\d{8,15}"
            defaultValue={settings.whatsapp}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="instagram">Instagram handle</Label>
          <Input
            id="instagram"
            name="instagram"
            type="text"
            defaultValue={settings.instagram}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="instagramUrl">Instagram URL</Label>
          <Input
            id="instagramUrl"
            name="instagramUrl"
            type="url"
            defaultValue={settings.instagramUrl}
            required
          />
        </div>
      </div>

      <Button
        type="submit"
        variant="gold"
        size="md"
        disabled={isPending}
        aria-busy={isPending}
      >
        {isPending ? "Saving business settings…" : "Save business settings"}
      </Button>
    </form>
  );
}
