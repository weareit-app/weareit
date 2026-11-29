# Signup Worker

Double opt-in for the landing site's email list, which lives in a Resend contact segment. Resend's API needs a secret key, which can't sit in the static landing page, so this Cloudflare Worker holds it. It stores nothing. Decision: `docs/architecture/decisions.md` (Hosting, email and deploys); spec: `openspec/changes/prelaunch-landing-site`.

## How it works

1. **Sign up** (`POST /`, JSON `{ email, website }`). The Worker emails a link to `https://weareit.app/confirm?t=<token>` and adds nothing to Resend yet. The token holds the address and an expiry seven days out, signed with HMAC-SHA256 under `SIGNUP_SIGNING_KEY` (`src/confirm-token.ts`), so the Worker needs no storage to trust it later.
2. **Confirm** (`POST /confirm`, JSON `{ token }`). The link opens a page with a "Confirm my email" button (`apps/app/landing/confirm.tsx`); the button, not the link, confirms, because mail scanners open links in incoming email. The Worker checks the signature and expiry, then adds the address to the segment.

`website` is a hidden field people never see; a request that fills it gets a normal "ok" and nothing is sent. Only `ALLOWED_ORIGIN` (`wrangler.jsonc`) may post. Failures show in the Worker's logs in the Cloudflare dashboard as the Resend status code only, never the address.

Each confirmation email counts against Resend's transactional sending: the Free plan allows 3,000 a month and 100 a day (resend.com/pricing, checked 2026-11-29).

## Setup (once)

1. **Resend.**
   - Verify `weareit.app` as a sending domain (Domains, then add the DNS records it lists in Cloudflare). The confirmation email comes from `FROM_ADDRESS` in `wrangler.jsonc`, and Resend refuses to send from an unverified domain.
   - Create a segment for landing signups and note its ID.
   - Create an API key with **full access**: a "sending access" key can only send email, not add contacts.
2. **Signing key.** Make a long random secret; nobody needs to remember it:

   ```sh
   openssl rand -base64 32
   ```

   Changing it later makes links already sent stop working.
3. **Cloudflare.** From this folder, sign in and store the three secrets. `login` signs Wrangler in to your Cloudflare account in the browser. Wrangler asks for each secret's value; nothing goes in a file.

   Each script runs `pnpm dlx --allow-build=esbuild --allow-build=workerd wrangler@4.162.0` (the `wrangler` script). pnpm runs no dependency's install script unless allowed, and Wrangler's `esbuild` (its bundler) and `workerd` (Cloudflare's runtime, which sets up its platform binary) need theirs; without the flags pnpm asks which to build.

   ```sh
   pnpm run wrangler login
   pnpm secret RESEND_API_KEY
   pnpm secret RESEND_SEGMENT_ID
   pnpm secret SIGNUP_SIGNING_KEY
   ```

4. **Deploy.** `pnpm run deploy` (with `run`: plain `pnpm deploy` is pnpm's own command for copying a workspace package) bundles `src/index.ts` and serves it at `https://signup.weareit.app`. weareit.app's DNS is on Cloudflare, so the deploy creates that record and its certificate; the Worker has no `workers.dev` address.
5. **Landing site.** Set the Render static site's `EXPO_PUBLIC_SIGNUP_URL` to `https://signup.weareit.app/` and redeploy it.
6. **Check.** Sign up once on `weareit.app`, open the email, press Confirm, and check the address appears in the Resend segment.

To test the landing page against a preview build on another origin, change `ALLOWED_ORIGIN` for that deploy only; confirmation links then open on that origin too.

## Moving off it later

Point `EXPO_PUBLIC_SIGNUP_URL` at an endpoint on It's API that does the same two steps, redeploy the landing site, then delete the Worker (`pnpm run wrangler delete`) and revoke its Resend key. The list stays in Resend.
