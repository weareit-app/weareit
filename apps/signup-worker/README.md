# Signup Worker

Adds an email address from the landing site's signup to a Resend contact segment. Resend's API needs a secret key, which can't sit in the static landing page, so this Cloudflare Worker holds it. It stores nothing: the list lives in Resend. Decision: `docs/architecture/decisions.md` (Hosting, email and deploys); spec: `openspec/changes/prelaunch-landing-site`.

The page posts JSON `{ email, website }`. `website` is a hidden field people never see; a request that fills it gets a normal "ok" and is dropped. Only `ALLOWED_ORIGIN` (`wrangler.jsonc`) may post.

## Setup (once)

1. **Resend.** In the Resend dashboard, create a segment for landing signups and note its ID. Create an API key with **full access**: a "sending access" key can only send email, not add contacts.
2. **Cloudflare.** From this folder, sign in and store the two secrets. Wrangler asks for each value; nothing goes in a file.

   ```sh
   pnpm dlx wrangler@4.162.0 login
   pnpm secret RESEND_API_KEY
   pnpm secret RESEND_SEGMENT_ID
   ```

3. **Deploy.** `pnpm deploy` prints the Worker's address, `https://weareit-signup.<account>.workers.dev`.
4. **Landing site.** Set the Render static site's `EXPO_PUBLIC_SIGNUP_URL` to that address and redeploy it.
5. **Check.** Sign up once on `weareit.app` and confirm the address appears in the Resend segment. Failures show in the Worker's logs in the Cloudflare dashboard, as the Resend status code only, never the address.

To test the landing page against a preview build on another origin, change `ALLOWED_ORIGIN` for that deploy only.

## Moving off it later

Point `EXPO_PUBLIC_SIGNUP_URL` at an endpoint on It's API that does the same thing, redeploy the landing site, then delete the Worker (`pnpm dlx wrangler@4.162.0 delete`) and revoke its Resend key. The list stays in Resend.
