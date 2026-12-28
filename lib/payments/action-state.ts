export type PaymentProofFormState = {
  status: "idle" | "error" | "success";
  message: string | null;
};

export const initialPaymentProofFormState: PaymentProofFormState = {
  status: "idle",
  message: null,
};

export type ReviewPaymentFormState = {
  status: "idle" | "error" | "success";
  message: string | null;
};

export const initialReviewPaymentFormState: ReviewPaymentFormState = {
  status: "idle",
  message: null,
};

export type EftDetailsFormState = {
  status: "idle" | "error" | "success";
  message: string | null;
};

export const initialEftDetailsFormState: EftDetailsFormState = {
  status: "idle",
  message: null,
};
