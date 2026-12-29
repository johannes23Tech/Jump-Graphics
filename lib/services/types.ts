export type Service = {
  id: string;
  slug: string;
  name: string;
  description: string;
  priceCents: number;
  revisionsIncluded: number;
  isActive: boolean;
  sortOrder: number;
  createdAt?: string | null;
};

export type ServiceRow = {
  id: string;
  slug: string;
  name: string;
  description: string;
  price_cents: number;
  revisions_included: number;
  is_active: boolean;
  sort_order: number;
  created_at?: string | null;
};

export function mapServiceRow(row: ServiceRow): Service {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.description,
    priceCents: row.price_cents,
    revisionsIncluded: row.revisions_included,
    isActive: row.is_active,
    sortOrder: row.sort_order,
    createdAt: row.created_at ?? null,
  };
}
