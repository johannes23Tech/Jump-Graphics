export type ContactFormState = {
  status: "idle" | "error" | "success";
  message: string | null;
};

export const initialContactFormState: ContactFormState = {
  status: "idle",
  message: null,
};
