export type PortfolioFormState = {
  status: "idle" | "error" | "success";
  message: string | null;
};

export const initialPortfolioFormState: PortfolioFormState = {
  status: "idle",
  message: null,
};
