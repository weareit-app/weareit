# Signup Worker

Double opt-in for the landing site's email list, which lives in a Resend contact segment. Resend's API needs a secret key, which can't sit in the static landing page, so this Cloudflare Worker holds it. The Worker stores nothing. Decision: `docs/architecture/decisions.md` (Hosting, email and deploys); spec: `openspec/changes/prelaunch-landing-site`; request and error shapes: `@it/api-contract/signup`.

## How it works

1. **Request a confirmation** (`POST /`, JSON `{ email, website }`). The Worker emails a link to `https://weareit.app/confirm#t=<token>` and adds nothing to Resend yet. The token holds the address and an expiry seven days out, signed with HMAC-SHA256 under `SIGNUP_SIGNING_KEY` (`src/confirm-token.ts`), so the Worker needs no storage to trust it later. The token comes after `#`, which browsers don't send to a server, so the address stays out of the static host's request logs.
2. **Confirm** (`POST /confirm`, JSON `{ token }`). The link opens a page with a "Confirm my email" button (`apps/app/src/components/landing/confirm-signup.tsx`); the button, not the link, confirms, because mail scanners open links in incoming email. The Worker checks the signature and expiry, then adds the address to the segment.

`website` is a hidden field people never see; a request that fills it gets a normal "ok" and nothing is sent. Only `ALLOWED_ORIGIN` (`wrangler.jsonc`) may post. Errors come back as codes (`EMAIL_INVALID`, `CONFIRM_LINK_INVALID`, `ORIGIN_NOT_ALLOWED`, `EMAIL_LIST_UNAVAILABLE`, `SIGNUP_FAILED`, `NOT_FOUND`), always as JSON with CORS headers for the landing site, and the landing page writes the words. A failed call to the email provider, unreachable included (status 0), is logged as `email_list_request_failed` with the operation and status code only, never the address. A bug is logged as `signup_request_failed` with the error's name only, and missing or invalid bindings as `worker_env_invalid`, naming each binding, never its value. Logs go to Workers Logs, which `wrangler.jsonc` turns on with its per-request invocation logs off, so those failure lines are all it keeps; the Free plan keeps them 3 days. In the Cloudflare dashboard they're under Workers & Pages, the Worker, then Observability (developers.cloudflare.com/workers/observability/logs/workers-logs, checked 2026-11-29).

The request handler (`src/handle-request.ts`) knows the provider only as an `EmailList` (`src/email-list.ts`): send an email, add a subscriber. Resend's implementation, with its segment and API paths, is `src/resend-email-list.ts`, so another provider means another implementation and a change to `src/index.ts`.

A contact who unsubscribed and then presses an old link is added to the segment but stays unsubscribed, and Resend sends unsubscribed contacts no broadcasts (resend.com/docs/dashboard/contacts/managing-unsubscribe-list, checked 2026-11-29).

Each confirmation email counts against Resend's transactional sending: the Free plan allows 3,000 a month and 100 a day (resend.com/pricing, checked 2026-11-29).

The Worker depends on `@it/api-contract` (the shared signup schemas), `@it/log`, and Zod, which Wrangler bundles: 781 KiB, 123 KiB gzipped (`wrangler deploy --dry-run`, 2026-11-29).

## Setup (once)

1. **Resend.**
   - Verify `weareit.app` as a sending domain (Domains, then add the DNS records it lists in Cloudflare). The confirmation email comes from `FROM_ADDRESS` in `wrangler.jsonc`, and Resend refuses to send from an unverified domain ("The `domain.com` domain is not verified", resend.com/docs/api-reference/errors, checked 2026-11-29).
   - Create a segment for landing signups and note its ID.
   - Create an API key with **full access**: a "sending access" key "can only send emails" (resend.com/docs/api-reference/api-keys/create-api-key, checked 2026-11-29), and confirming adds a contact.
2. **Signing key.** Make a long random secret (the Worker refuses one under 32 characters); nobody needs to remember it:

   ```sh
   openssl rand -base64 32
   ```

   Changing it later makes links already sent stop working.
3. **Cloudflare.** From this folder, sign in and store the three secrets. `login` signs Wrangler in to your Cloudflare account in the browser. Wrangler asks for each secret's value; nothing goes in a file.

   Each script runs `pnpm dlx --allow-build=esbuild --allow-build=workerd wrangler@4.162.0` (the `wrangler` script). Without the flags, `pnpm dlx` stopped to ask which of Wrangler's dependencies with install scripts to build, `esbuild` (its bundler) and `workerd` (Cloudflare's runtime, which sets up its platform binary); with them it ran straight through (both seen 2026-11-29 with pnpm 11.25.0).

   ```sh
   pnpm run wrangler login
   pnpm secret RESEND_API_KEY
   pnpm secret RESEND_SEGMENT_ID
   pnpm secret SIGNUP_SIGNING_KEY
   ```

4. **Deploy.** `pnpm run deploy`, with `run`: plain `pnpm deploy` is pnpm's own command, "Deploy a package from a workspace" (`pnpm help deploy`, pnpm 11.25.0, checked 2026-11-29). It bundles `src/index.ts` and serves it at `https://signup.weareit.app`, a Custom Domain: "Cloudflare will create DNS records and issue necessary certificates on your behalf" (developers.cloudflare.com/workers/configuration/routing/custom-domains, checked 2026-11-29). The Worker has no `workers.dev` address.
5. **Landing site.** Set the Render static site's `EXPO_PUBLIC_SIGNUP_URL` to `https://signup.weareit.app/` and redeploy it.
6. **Check.** Sign up once on `weareit.app`, open the email, press Confirm, and check the address appears in the Resend segment.

To test the landing page against a preview build on another origin, change `ALLOWED_ORIGIN` for that deploy only; confirmation links then open on that origin too.

## Testing locally

Node's tests can't catch everything Cloudflare's runtime enforces: a `fetch` called without its `this` passed every test and threw only in production (2026-11-29). So also run the Worker in workerd itself with `wrangler dev`: the `signup-worker-dev` entry in `.claude/launch.json`, on port 8788. It reads secrets from `apps/signup-worker/.dev.vars` (git-ignored); give it a fake `RESEND_API_KEY` so nothing can send, plus any `RESEND_SEGMENT_ID` and a `SIGNUP_SIGNING_KEY` of at least 32 characters. Post with `Origin: https://weareit.app`: a working Worker answers a real-looking address with 502 `EMAIL_LIST_UNAVAILABLE` and logs `email_list_request_failed` with status 401, Resend refusing the fake key (seen 2026-11-29).

## Moving off it later

Point `EXPO_PUBLIC_SIGNUP_URL` at an endpoint on It's API that does the same two steps with the same schemas, redeploy the landing site, then delete the Worker (`pnpm run wrangler delete`) and revoke its Resend key. The list stays in Resend.
