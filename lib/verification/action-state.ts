export type VerificationFormState = {
  status: "idle" | "error" | "success";
  message: string | null;
};

export const initialVerificationFormState: VerificationFormState = {
  status: "idle",
  message: null,
};
