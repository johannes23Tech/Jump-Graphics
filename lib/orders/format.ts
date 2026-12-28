import type { OrderStatus } from "@/lib/orders/types";

export type StatusBadgeVariant =
  | "neutral"
  | "warning"
  | "gold"
  | "success"
  | "danger";

const orderStatusLabels: Record<OrderStatus, string> = {
  awaiting_payment: "Awaiting payment",
  in_progress: "In progress",
  delivered: "Delivered",
  completed: "Completed",
  cancelled: "Cancelled",
};

const orderStatusVariants: Record<OrderStatus, StatusBadgeVariant> = {
  awaiting_payment: "warning",
  in_progress: "gold",
  delivered: "success",
  completed: "success",
  cancelled: "neutral",
};

export function orderStatusLabel(status: OrderStatus): string {
  return orderStatusLabels[status];
}

export function orderStatusBadgeVariant(status: OrderStatus): StatusBadgeVariant {
  return orderStatusVariants[status];
}
