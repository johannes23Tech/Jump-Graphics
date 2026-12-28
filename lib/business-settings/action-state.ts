export type BusinessSettingsFormState = {
  status: "idle" | "error" | "success";
  message: string | null;
};

export const initialBusinessSettingsFormState: BusinessSettingsFormState = {
  status: "idle",
  message: null,
};
