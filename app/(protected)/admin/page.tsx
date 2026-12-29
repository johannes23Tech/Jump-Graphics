import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import type { User } from "@supabase/supabase-js";
import {
  ArrowRight,
  ClipboardList,
  Images,
  Mail,
  Package,
  ScrollText,
  Settings,
  ShieldCheck,
  Users,
} from "lucide-react";

import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { buttonClasses } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { AuthorizationError, requireRole } from "@/lib/auth/require-role";
import { PERMISSIONS, type Permission } from "@/lib/permissions/permissions";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Admin | JUMP GRAPHICS",
};

export default function AdminPage() {
  return (
    <section className="mx-auto max-w-5xl px-4 py-14 sm:py-20">
      <p className="text-xs font-bold uppercase tracking-[0.22em] text-brand-gold-dark">
        Administration
      </p>
      <h1 className="mt-3 text-4xl font-black tracking-tight text-brand-black sm:text-5xl">
        Admin dashboard
      </h1>
      <p className="mt-3 max-w-2xl text-base leading-relaxed text-neutral-600">
        Manage orders, verify payments, assign designers and keep the public
        site up to date.
      </p>
      <div className="mt-8">
        <Suspense fallback={<AdminDashboardSkeleton />}>
          <AdminContent />
        </Suspense>
      </div>
    </section>
  );
}

function AdminDashboardSkeleton() {
  return (
    <div aria-hidden="true" className="space-y-6">
      <Skeleton className="h-44 w-full rounded-xl" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <Skeleton key={index} className="h-36 w-full rounded-xl" />
        ))}
      </div>
    </div>
  );
}

async function getAdminUser(): Promise<User | null> {
  try {
    return await requireRole(["admin", "owner"]);
  } catch (error) {
    if (error instanceof AuthorizationError) {
      return null;
    }

    throw error;
  }
}

async function can(permission: Permission): Promise<boolean> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("current_user_has_permission", {
    permission_code: permission,
  });

  return !error && data === true;
}

const toolCards = [
  {
    key: "designers",
    title: "Designers",
    description: "Grant or remove the designer role for registered accounts.",
    href: "/admin/designers",
    icon: Users,
    permission: PERMISSIONS.DESIGNERS_MANAGE,
  },
  {
    key: "services",
    title: "Services",
    description: "Edit the service catalogue, pricing and revision inclusions.",
    href: "/admin/services",
    icon: Package,
    permission: PERMISSIONS.SERVICES_MANAGE,
  },
  {
    key: "portfolio",
    title: "Portfolio",
    description: "Upload and manage the work shown in the homepage gallery.",
    href: "/admin/portfolio",
    icon: Images,
    permission: PERMISSIONS.SERVICES_MANAGE,
  },
  {
    key: "messages",
    title: "Messages",
    description: "Read project enquiries sent through the contact form.",
    href: "/admin/messages",
    icon: Mail,
    permission: PERMISSIONS.ORDERS_MANAGE,
  },
  {
    key: "settings",
    title: "Business settings",
    description: "Update contact details and the EFT banking details shown to customers.",
    href: "/admin/settings",
    icon: Settings,
    permission: PERMISSIONS.SETTINGS_MANAGE,
  },
  {
    key: "audit",
    title: "Audit log",
    description: "Review recorded administrative and order activity.",
    href: "/admin/audit",
    icon: ScrollText,
    permission: PERMISSIONS.AUDIT_READ,
  },
] as const;

async function AdminContent() {
  const user = await getAdminUser();

  if (!user) {
    return (
      <Alert variant="danger">
        <AlertTitle>Access denied</AlertTitle>
        <AlertDescription>
          This area is restricted to administrators and the owner.
        </AlertDescription>
      </Alert>
    );
  }

  const [
    canManageServices,
    canManageOrders,
    canEditSettings,
    canManageDesigners,
    canReadAudit,
  ] = await Promise.all([
    can(PERMISSIONS.SERVICES_MANAGE),
    can(PERMISSIONS.ORDERS_MANAGE),
    can(PERMISSIONS.SETTINGS_MANAGE),
    can(PERMISSIONS.DESIGNERS_MANAGE),
    can(PERMISSIONS.AUDIT_READ),
  ]);

  const permissions: Record<(typeof toolCards)[number]["key"], boolean> = {
    designers: canManageDesigners,
    services: canManageServices,
    portfolio: canManageServices,
    messages: canManageOrders,
    settings: canEditSettings,
    audit: canReadAudit,
  };

  const visibleTools = toolCards.filter((tool) => permissions[tool.key]);

  return (
    <div className="space-y-6">
      <Card className="overflow-hidden">
        <div className="flex flex-col gap-6 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7">
          <div className="flex items-start gap-4">
            <span
              aria-hidden="true"
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-black text-brand-gold-light"
            >
              <ClipboardList className="h-6 w-6" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-bold text-brand-black">
                  Orders &amp; payments
                </h2>
                <span className="inline-flex items-center gap-1 rounded-full bg-brand-gold/20 px-2.5 py-0.5 text-xs font-semibold text-brand-black ring-1 ring-inset ring-brand-gold/45">
                  <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                  Primary
                </span>
              </div>
              <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-neutral-600">
                Review customer orders, verify EFT proof of payment, assign
                designers and check deliverables. You are signed in as{" "}
                <span className="font-semibold text-brand-black">
                  {user.email ?? "an administrator"}
                </span>
                .
              </p>
            </div>
          </div>
          {canManageOrders ? (
            <Link
              href="/admin/orders"
              className={buttonClasses("gold", "md", "shrink-0")}
            >
              Review orders
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          ) : null}
        </div>
      </Card>

      {visibleTools.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibleTools.map((tool) => (
            <Link
              key={tool.key}
              href={tool.href}
              className="card-lift group flex h-full flex-col rounded-xl border border-neutral-200 bg-white p-6 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold-dark focus-visible:ring-offset-2"
            >
              <span
                aria-hidden="true"
                className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-surface text-brand-gold-dark"
              >
                <tool.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-base font-bold text-brand-black">
                {tool.title}
              </h3>
              <p className="mt-1.5 flex-1 text-sm leading-relaxed text-neutral-600">
                {tool.description}
              </p>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-black">
                Open {tool.title.toLowerCase()}
                <ArrowRight
                  className="h-4 w-4 text-brand-gold-dark transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </span>
            </Link>
          ))}
        </div>
      ) : null}
    </div>
  );
}
