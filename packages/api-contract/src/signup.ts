import { z } from "zod";

// The landing site's email signup, between the landing page (apps/app) and
// the signup Worker (apps/signup-worker). Plain JSON over two paths rather
// than oRPC: the Worker stays a small fetch handler until signups move to
// It's API.

export const signupPaths = {
  requestConfirmation: "/",
  confirm: "/confirm",
} as const;
// The two steps of a signup, named as in `signupPaths`.
export type SignupStep = keyof typeof signupPaths;

// Resend accepts up to 320 characters (resend.com/docs/api-reference/
// contacts/create-contact, checked 2026-11-29).
export const emailAddressSchema = z.string().trim().max(320).pipe(z.email());

export const requestConfirmationSchema = z.object({
  email: emailAddressSchema,
  // A field people never see; bots that fill every field fill it.
  website: z.string().default(""),
});
export type RequestConfirmationInput = z.input<
  typeof requestConfirmationSchema
>;

export const confirmSignupRequestSchema = z.object({
  token: z.string().min(1),
});
export type ConfirmSignupRequest = z.infer<typeof confirmSignupRequestSchema>;

// What can go wrong, by what happened; the app writes the words people see.
const signupErrorCodes = [
  "EMAIL_INVALID",
  "CONFIRM_LINK_INVALID",
  "ORIGIN_NOT_ALLOWED",
  "EMAIL_LIST_UNAVAILABLE",
  // Anything unexpected: a bug, or the Worker's own settings.
  "SIGNUP_FAILED",
  "NOT_FOUND",
] as const;
const signupErrorCodeSchema = z.enum(signupErrorCodes);
export type SignupErrorCode = z.infer<typeof signupErrorCodeSchema>;

export const signupErrorSchema = z.object({ error: signupErrorCodeSchema });
