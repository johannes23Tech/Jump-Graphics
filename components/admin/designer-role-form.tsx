"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { initialDesignerRoleFormState } from "@/lib/designers/action-state";
import {
  grantDesignerRole,
  revokeDesignerRole,
} from "@/lib/designers/actions";

export function GrantDesignerRoleButton({ userId }: { userId: string }) {
  const [state, formAction, isPending] = useActionState(
    grantDesignerRole,
    initialDesignerRoleFormState,
  );

  return (
    <form action={formAction} className="space-y-1">
      <input type="hidden" name="userId" value={userId} />
      <Button
        type="submit"
        variant="gold"
        size="sm"
        disabled={isPending}
        aria-busy={isPending}
      >
        {isPending ? "Granting role…" : "Grant designer role"}
      </Button>
      {state.status === "error" && state.message ? (
        <p className="text-xs text-red-700">{state.message}</p>
      ) : null}
    </form>
  );
}

export function RevokeDesignerRoleButton({ userId }: { userId: string }) {
  const [state, formAction, isPending] = useActionState(
    revokeDesignerRole,
    initialDesignerRoleFormState,
  );

  return (
    <form action={formAction} className="space-y-1">
      <input type="hidden" name="userId" value={userId} />
      <Button
        type="submit"
        variant="outline"
        size="sm"
        disabled={isPending}
        aria-busy={isPending}
      >
        {isPending ? "Removing role…" : "Remove designer role"}
      </Button>
      {state.status === "error" && state.message ? (
        <p className="text-xs text-red-700">{state.message}</p>
      ) : null}
    </form>
  );
}
