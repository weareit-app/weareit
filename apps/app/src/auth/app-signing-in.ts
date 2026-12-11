import {
  type FirstPartyApp,
  firstPartyAppIdSchema,
  firstPartyApps,
} from "@it/api-contract/first-party-apps";
import { z } from "zod";

// The query an app's authorization request opens It's sign-in page with. The
// API server signs it (`sig`), and only a signed query continues the
// authorization after sign-in, so an unsigned one names no app.
const signedRequestSchema = z.object({
  // biome-ignore lint/style/useNamingConvention: an OAuth parameter name.
  client_id: firstPartyAppIdSchema,
  sig: z.string().min(1),
});

// The app a sign-in page URL was opened for, with the line the page shows
// about what it will see.
export function appSigningIn(search: string): FirstPartyApp | null {
  const query = signedRequestSchema.safeParse(
    Object.fromEntries(new URLSearchParams(search)),
  );
  return query.success ? firstPartyApps[query.data.client_id] : null;
}
