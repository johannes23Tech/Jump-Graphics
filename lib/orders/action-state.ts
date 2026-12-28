export type OrderFormState = {
  status: "idle" | "error" | "success";
  message: string | null;
};

export const initialOrderFormState: OrderFormState = {
  status: "idle",
  message: null,
};

export type FulfilmentFormState = {
  status: "idle" | "error" | "success";
  message: string | null;
};

export const initialFulfilmentFormState: FulfilmentFormState = {
  status: "idle",
  message: null,
};
