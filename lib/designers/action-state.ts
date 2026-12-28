export type DesignerRoleFormState = {
  status: "idle" | "error" | "success";
  message: string | null;
};

export const initialDesignerRoleFormState: DesignerRoleFormState = {
  status: "idle",
  message: null,
};
