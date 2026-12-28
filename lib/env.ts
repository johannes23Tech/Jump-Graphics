import { z } from "zod";

const supabaseUrlSchema = z.url({
  protocol: /^https?$/,
  error: "must be a valid http(s) URL.",
});

const publicEnvSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: supabaseUrlSchema,
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z
    .string()
    .trim()
    .min(1, "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY is required."),
});

const serverEnvSchema = z.object({
  SUPABASE_SECRET_KEY: z
    .string()
    .trim()
    .min(1, "SUPABASE_SECRET_KEY is required."),
});

export type PublicEnv = z.infer<typeof publicEnvSchema>;
export type ServerEnv = z.infer<typeof serverEnvSchema>;

function parseEnv<Schema extends z.ZodType>(
  schema: Schema,
  input: Record<string, string | undefined>,
  scope: "public" | "server",
): z.infer<Schema> {
  const result = schema.safeParse(input);

  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `${issue.path.join(".") || "env"}: ${issue.message}`)
      .join("; ");

    throw new Error(`Invalid ${scope} environment variables: ${details}`);
  }

  return result.data;
}

// NEXT_PUBLIC_* values are inlined by Next.js and are safe to read in the
// browser. Validation happens when this module is loaded.
export const publicEnv: PublicEnv = parseEnv(
  publicEnvSchema,
  {
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  },
  "public",
);

const isServer = typeof window === "undefined";

// Server secrets are validated at module load on the server. On the client,
// serverEnv is a guard object so importing publicEnv never evaluates or
// reveals SUPABASE_SECRET_KEY in the browser bundle.
const parsedServerEnv: ServerEnv | null = isServer
  ? parseEnv(
      serverEnvSchema,
      {
        SUPABASE_SECRET_KEY: process.env.SUPABASE_SECRET_KEY,
      },
      "server",
    )
  : null;

const serverOnlyEnvGuard = new Proxy({} as ServerEnv, {
  get() {
    throw new Error(
      "serverEnv is server-only and cannot be accessed in the browser.",
    );
  },
});

export const serverEnv: ServerEnv = parsedServerEnv ?? serverOnlyEnvGuard;
