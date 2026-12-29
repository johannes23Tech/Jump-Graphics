import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { Button, buttonClasses } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { signOut } from "@/lib/auth/actions";
import { requireUser } from "@/lib/auth/require-user";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Your account | JUMP GRAPHICS",
};

export default function AccountPage() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-14 sm:py-20">
      <p className="text-xs font-bold uppercase tracking-[0.22em] text-brand-gold-dark">
        Client portal
      </p>
      <h1 className="mt-3 text-4xl font-black tracking-tight text-brand-black sm:text-5xl">
        Your account
      </h1>
      <p className="mt-3 max-w-xl text-base leading-relaxed text-neutral-600">
        View your details and jump straight to your design orders.
      </p>
      <div className="mt-8">
        <Suspense
          fallback={
            <div
              className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm"
              aria-busy="true"
              aria-label="Loading your account"
            >
              <Skeleton className="h-6 w-28" />
              <Skeleton className="mt-2 h-4 w-56" />
              <Skeleton className="mt-6 h-4 w-16" />
              <Skeleton className="mt-2 h-5 w-44" />
              <div className="mt-6 flex flex-wrap gap-3">
                <Skeleton className="h-11 w-28" />
                <Skeleton className="h-11 w-36" />
                <Skeleton className="h-11 w-28" />
              </div>
            </div>
          }
        >
          <AccountContent />
        </Suspense>
      </div>
    </section>
  );
}

async function AccountContent() {
  const user = await requireUser();
  const supabase = await createClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, email")
    .eq("id", user.id)
    .maybeSingle();

  const fullName =
    profile && typeof profile.full_name === "string" ? profile.full_name : null;
  const email = user.email ?? profile?.email ?? "—";

  const { data: roleAssignmentRows } = await supabase
    .from("user_roles")
    .select("role_id")
    .eq("user_id", user.id);
  const roleIds = [
    ...new Set(
      ((roleAssignmentRows ?? []) as Array<{ role_id: number }>).map(
        (row) => row.role_id,
      ),
    ),
  ];
  let roleCodes: string[] = [];

  if (roleIds.length > 0) {
    const { data: roleRows } = await supabase
      .from("roles")
      .select("code")
      .in("id", roleIds);
    roleCodes = ((roleRows ?? []) as Array<{ code: string }>).map(
      (row) => row.code,
    );
  }

  const isDesigner = roleCodes.includes("designer");
  const isStaff = roleCodes.includes("admin") || roleCodes.includes("owner");

  return (
    <Card>
      <CardHeader>
        <h2 className="text-xl font-bold text-brand-black">Profile</h2>
        <p className="mt-1 text-sm text-neutral-600">
          Signed in to your JUMP GRAPHICS account.
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        <dl className="space-y-4 text-sm">
          {fullName ? (
            <div>
              <dt className="font-medium text-neutral-600">Name</dt>
              <dd className="mt-1 text-base text-brand-black">{fullName}</dd>
            </div>
          ) : null}
          <div>
            <dt className="font-medium text-neutral-600">Email</dt>
            <dd className="mt-1 text-base text-brand-black">{email}</dd>
          </div>
        </dl>

        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <Link href="/account/orders" className={buttonClasses("gold", "md")}>
            View my orders
          </Link>
          <Link href="/services" className={buttonClasses("outline", "md")}>
            Start a new order
          </Link>
          {isDesigner ? (
            <Link href="/designer" className={buttonClasses("outline", "md")}>
              Designer workspace
            </Link>
          ) : null}
          {isStaff ? (
            <Link href="/admin" className={buttonClasses("outline", "md")}>
              Open admin dashboard
            </Link>
          ) : null}
          <Link href="/" className={buttonClasses("ghost", "md")}>
            Back to home
          </Link>
          <form action={signOut}>
            <Button
              type="submit"
              variant="primary"
              size="md"
              className="w-full sm:w-auto"
            >
              Sign out
            </Button>
          </form>
        </div>
      </CardContent>
    </Card>
  );
}
