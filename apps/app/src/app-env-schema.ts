import { z } from "zod";

// The app's public variables: their schema and how they're parsed. Only
// `env.ts` reads them; this file reads nothing, so the example check in
// `app-env-schema.test.ts` can import it.

export const appEnvSchema = z.object({
  EXPO_PUBLIC_API_URL: z.url({
    protocol: /^https?$/,
    error: (issue) =>
      issue.input === undefined
        ? "is required (copy apps/app/.env.example to apps/app/.env)"
        : "must be an HTTP(S) URL",
  }),
  // RevenueCat's public iOS SDK key; App Store purchases are off without it.
  EXPO_PUBLIC_REVENUECAT_IOS_API_KEY: z.string().optional(),
  // Which site to build: the full app, or the pre-launch landing site, whose
  // routes live in `landing/` instead of `app/` (app.config.ts).
  EXPO_PUBLIC_SITE: z.enum(["app", "landing"]).default("app"),
  // The landing site's email signup form posts here: the Buttondown
  // embed-subscribe URL from Buttondown's embedding settings. The form is
  // hidden without it.
  EXPO_PUBLIC_SIGNUP_FORM_URL: z.url({ protocol: /^https$/ }).optional(),
});

export type AppEnvInput = z.input<typeof appEnvSchema>;

class InvalidAppEnvError extends Error {
  constructor(error: z.ZodError) {
    super(`Invalid environment variables:\n${z.prettifyError(error)}`);
    this.name = "InvalidAppEnvError";
  }
}

// An empty string counts as unset. Errors name the variable and rule, never
// the value.
export function parseAppEnv(
  input: Record<keyof AppEnvInput, string | undefined>,
) {
  const result = appEnvSchema.safeParse(
    Object.fromEntries(
      Object.entries(input).filter(([, value]) => value !== ""),
    ),
  );
  if (!result.success) throw new InvalidAppEnvError(result.error);
  return {
    apiUrl: result.data.EXPO_PUBLIC_API_URL,
    revenueCatIosApiKey: result.data.EXPO_PUBLIC_REVENUECAT_IOS_API_KEY ?? null,
    site: result.data.EXPO_PUBLIC_SITE,
    signupFormUrl: result.data.EXPO_PUBLIC_SIGNUP_FORM_URL ?? null,
  };
}

export type AppEnv = ReturnType<typeof parseAppEnv>;
