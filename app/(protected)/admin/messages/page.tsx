import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { AuthorizationError, requirePermission } from "@/lib/auth/require-role";
import { PERMISSIONS } from "@/lib/permissions/permissions";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Contact messages | JUMP GRAPHICS",
};

type ContactMessage = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  message: string;
  createdAt: string;
};

type ContactMessageRow = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  message: string;
  created_at: string;
};

type MessagesLoadResult =
  | { ok: true; messages: ContactMessage[] }
  | { ok: false; reason: "forbidden" | "error"; message?: string };

export default function AdminMessagesPage() {
  return (
    <section className="mx-auto max-w-4xl px-4 py-14 sm:py-20">
      <Link
        href="/admin"
        className="text-sm font-medium text-neutral-600 underline decoration-brand-gold underline-offset-4 hover:text-brand-black"
      >
        Back to admin
      </Link>
      <h1 className="mt-3 text-4xl font-black tracking-tight text-brand-black">
        Contact messages
      </h1>
      <p className="mt-3 text-neutral-600">
        Messages submitted through the public contact form. This information is
        private and only visible to staff with the{" "}
        <code>orders.manage</code> permission.
      </p>

      <div className="mt-8">
        <Suspense
          fallback={
            <p className="text-sm text-neutral-600">Loading messages…</p>
          }
        >
          <MessagesContent />
        </Suspense>
      </div>
    </section>
  );
}

async function loadMessages(): Promise<MessagesLoadResult> {
  try {
    await requirePermission(PERMISSIONS.ORDERS_MANAGE);
  } catch (error) {
    if (error instanceof AuthorizationError) {
      return { ok: false, reason: "forbidden" };
    }

    throw error;
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("contact_messages")
    .select("id, name, email, phone, message, created_at")
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) {
    return {
      ok: false,
      reason: "error",
      message: `Failed to load contact messages: ${error.message}`,
    };
  }

  return {
    ok: true,
    messages: ((data ?? []) as ContactMessageRow[]).map((row) => ({
      id: row.id,
      name: row.name,
      email: row.email,
      phone: row.phone,
      message: row.message,
      createdAt: row.created_at,
    })),
  };
}

function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat("en-ZA", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Africa/Johannesburg",
  }).format(new Date(iso));
}

async function MessagesContent() {
  const result = await loadMessages();

  if (!result.ok) {
    if (result.reason === "forbidden") {
      return (
        <Alert variant="danger">
          <AlertTitle>Access denied</AlertTitle>
          <AlertDescription>
            Viewing contact messages requires the{" "}
            <code>orders.manage</code> permission.
          </AlertDescription>
        </Alert>
      );
    }

    return (
      <Alert variant="danger">
        <AlertTitle>Could not load contact messages</AlertTitle>
        <AlertDescription>{result.message}</AlertDescription>
      </Alert>
    );
  }

  if (result.messages.length === 0) {
    return (
      <Card>
        <CardHeader>
          <h2 className="text-xl font-bold text-brand-black">
            No messages yet
          </h2>
          <p className="mt-1 text-sm text-neutral-600">
            Messages sent through the contact form will appear here.
          </p>
        </CardHeader>
      </Card>
    );
  }

  return (
    <ul className="space-y-4">
      {result.messages.map((message) => (
        <li key={message.id}>
          <Card>
            <CardHeader>
              <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                <h2 className="text-lg font-bold text-brand-black">
                  {message.name}
                </h2>
                <p className="text-xs text-neutral-600">
                  {formatDateTime(message.createdAt)}
                </p>
              </div>
              <div className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-sm">
                <a
                  href={`mailto:${message.email}`}
                  className="text-brand-black underline decoration-brand-gold underline-offset-4 hover:text-brand-gold-dark"
                >
                  {message.email}
                </a>
                {message.phone ? (
                  <span className="text-neutral-600">{message.phone}</span>
                ) : null}
              </div>
            </CardHeader>
            <CardContent>
              <p className="whitespace-pre-wrap break-words text-sm text-neutral-700">
                {message.message}
              </p>
            </CardContent>
          </Card>
        </li>
      ))}
    </ul>
  );
}
