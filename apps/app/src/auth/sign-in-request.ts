// The apps that send people to It's sign-in page to sign in with their It
// account, keyed by OAuth client ID (apps/api-server/src/first-party-clients.ts),
// with the line the page shows about what each will see.
const appsSigningIn = {
  "prove-how-desktop": {
    name: "Prove.how",
    sharedLine:
      "Signing in lets Prove.how see your name, email address, goals, and tasks.",
  },
} as const;

export type AppSigningIn = (typeof appsSigningIn)[keyof typeof appsSigningIn];

// The app a sign-in page URL was opened for. The API server signs the query it
// sends people here with (`sig`), and only a signed query continues the
// authorization after sign-in, so an unsigned one gets no line.
export function appSigningIn(search: string): AppSigningIn | null {
  const params = new URLSearchParams(search);
  if (!params.get("sig")) return null;
  const clientId = params.get("client_id");
  if (!clientId || !Object.hasOwn(appsSigningIn, clientId)) return null;
  return appsSigningIn[clientId as keyof typeof appsSigningIn];
}
