export type ServiceFormState = {
  status: "idle" | "error" | "success";
  message: string | null;
};

export const initialServiceFormState: ServiceFormState = {
  status: "idle",
  message: null,
};
