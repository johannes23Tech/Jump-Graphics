export type OrderAssignment = {
  id: string;
  orderId: string;
  designerId: string;
  assignedBy: string | null;
  createdAt: string;
};

export type OrderAssignmentRow = {
  id: string;
  order_id: string;
  designer_id: string;
  assigned_by: string | null;
  created_at: string;
};

export function mapAssignmentRow(row: OrderAssignmentRow): OrderAssignment {
  return {
    id: row.id,
    orderId: row.order_id,
    designerId: row.designer_id,
    assignedBy: row.assigned_by,
    createdAt: row.created_at,
  };
}

export type OrderDeliverable = {
  id: string;
  orderId: string;
  uploadedBy: string;
  filePath: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  note: string | null;
  createdAt: string;
};

export type OrderDeliverableRow = {
  id: string;
  order_id: string;
  uploaded_by: string;
  file_path: string;
  file_name: string;
  file_size: number;
  mime_type: string;
  note: string | null;
  created_at: string;
};

export function mapDeliverableRow(row: OrderDeliverableRow): OrderDeliverable {
  return {
    id: row.id,
    orderId: row.order_id,
    uploadedBy: row.uploaded_by,
    filePath: row.file_path,
    fileName: row.file_name,
    fileSize: row.file_size,
    mimeType: row.mime_type,
    note: row.note,
    createdAt: row.created_at,
  };
}

export type OrderRevision = {
  id: string;
  orderId: string;
  requestedBy: string;
  message: string;
  resolvedAt: string | null;
  resolvedBy: string | null;
  createdAt: string;
};

export type OrderRevisionRow = {
  id: string;
  order_id: string;
  requested_by: string;
  message: string;
  resolved_at: string | null;
  resolved_by: string | null;
  created_at: string;
};

export function mapRevisionRow(row: OrderRevisionRow): OrderRevision {
  return {
    id: row.id,
    orderId: row.order_id,
    requestedBy: row.requested_by,
    message: row.message,
    resolvedAt: row.resolved_at,
    resolvedBy: row.resolved_by,
    createdAt: row.created_at,
  };
}

export type DesignerOption = {
  id: string;
  fullName: string | null;
  email: string | null;
};

export type AssignedDesigner = DesignerOption & {
  assignmentId: string;
  assignedAt: string;
};
