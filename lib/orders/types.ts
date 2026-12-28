export const ORDER_STATUSES = [
  "awaiting_payment",
  "in_progress",
  "delivered",
  "completed",
  "cancelled",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export function isOrderStatus(value: unknown): value is OrderStatus {
  return (
    typeof value === "string" &&
    (ORDER_STATUSES as readonly string[]).includes(value)
  );
}

export type Order = {
  id: string;
  orderNumber: string;
  customerId: string;
  serviceId: string;
  serviceName: string;
  unitPriceCents: number;
  quantity: number;
  totalCents: number;
  brief: string;
  deadline: string | null;
  revisionsIncluded: number;
  status: OrderStatus;
  createdAt: string;
};

export type OrderRow = {
  id: string;
  order_number: string;
  customer_id: string;
  service_id: string;
  service_name: string;
  unit_price_cents: number;
  quantity: number;
  total_cents: number;
  brief: string;
  deadline: string | null;
  revisions_included: number;
  status: string;
  created_at: string;
};

export function mapOrderRow(row: OrderRow): Order {
  return {
    id: row.id,
    orderNumber: row.order_number,
    customerId: row.customer_id,
    serviceId: row.service_id,
    serviceName: row.service_name,
    unitPriceCents: row.unit_price_cents,
    quantity: row.quantity,
    totalCents: row.total_cents,
    brief: row.brief,
    deadline: row.deadline,
    revisionsIncluded: row.revisions_included,
    status: isOrderStatus(row.status) ? row.status : "awaiting_payment",
    createdAt: row.created_at,
  };
}
