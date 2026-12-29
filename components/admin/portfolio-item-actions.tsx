"use client";

import { Eye, EyeOff, Trash2 } from "lucide-react";
import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { initialPortfolioFormState } from "@/lib/portfolio/action-state";
import {
  deletePortfolioItem,
  setPortfolioItemActive,
} from "@/lib/portfolio/actions";

type PortfolioItemActionsProps = {
  itemId: string;
  title: string;
  isActive: boolean;
};

export function PortfolioItemActions({
  itemId,
  title,
  isActive,
}: PortfolioItemActionsProps) {
  const [visibilityState, visibilityAction, visibilityPending] =
    useActionState(setPortfolioItemActive, initialPortfolioFormState);
  const [deleteState, deleteAction, deletePending] = useActionState(
    deletePortfolioItem,
    initialPortfolioFormState,
  );

  const errorMessage =
    (visibilityState.status === "error" && visibilityState.message) ||
    (deleteState.status === "error" && deleteState.message) ||
    null;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <form action={visibilityAction}>
          <input type="hidden" name="id" value={itemId} />
          <input
            type="hidden"
            name="active"
            value={isActive ? "false" : "true"}
          />
          <Button
            type="submit"
            variant="outline"
            size="sm"
            disabled={visibilityPending || deletePending}
            aria-busy={visibilityPending}
          >
            {isActive ? (
              <EyeOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4" aria-hidden="true" />
            )}
            {visibilityPending
              ? "Updating…"
              : isActive
                ? "Hide from homepage"
                : "Publish to homepage"}
          </Button>
        </form>

        <form
          action={deleteAction}
          onSubmit={(event) => {
            if (
              !window.confirm(
                `Delete “${title}”? This removes the item and its uploaded image.`,
              )
            ) {
              event.preventDefault();
            }
          }}
        >
          <input type="hidden" name="id" value={itemId} />
          <Button
            type="submit"
            variant="danger"
            size="sm"
            disabled={deletePending || visibilityPending}
            aria-busy={deletePending}
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            {deletePending ? "Deleting…" : "Delete"}
          </Button>
        </form>
      </div>

      {errorMessage ? (
        <p role="alert" className="text-xs font-medium text-red-700">
          {errorMessage}
        </p>
      ) : null}
    </div>
  );
}
