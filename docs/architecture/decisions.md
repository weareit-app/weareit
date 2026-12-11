# Current architecture decisions

An entry here binds only when code enforces it or a source holds the founder's own words. Each entry says which:

- **Source:** where the founder's decision is recorded (an issue, a pull request, a commit, or a file under `docs/spec/`).
- **Enforced by:** the check that fails when the rule is broken. Rules a check fully enforces are listed only in "Enforced by code" at the end; the config and the check are the source of truth, so this file doesn't restate them.
- **Not enforced yet:** a check could enforce it, and none does. Until one does, review applies it.
- **Inherited default, not founder-decided:** it came from the source proposals or an agent's write-up, and no record of the founder deciding it was found. Follow it unless there's reason not to, but never cite it as the founder's view. "Attributed to the founder" means a doc says the founder decided it, but no record of the founder's words was found.

The dated history of this file is in git and in pull requests.

## Product

- Invitations are optional for v0.1. **Source:** founder, 2026-10-16, `docs/spec/CONFLICTS.md` C10.
- Call giving money "support", never "donation", and claim no charitable status. **Source:** founder, 2026-10-16, `docs/spec/CONFLICTS.md` C11.
- First platforms are web and iOS, with iOS optional for v0.1. **Source:** founder, 2026-10-16, `docs/spec/CONFLICTS.md` C7.
- It helps people imagine a better personal and shared future, see a path toward it, and take part with others. Onboarding is an exploratory waitlist and a roadmap for It, offering personal possibilities, ways to help It, and optional support. *Inherited default, not founder-decided* (from the initial scaffold, 2026-10-16).

## Showing information

- Show information when it helps the person make the decision they are making now, not because the system knows it. In onboarding the question is "could this help me?"; evidence, sources, costs, and downsides belong where someone weighs acting on a way. Keep what is hidden in the data: ways keep their evidence levels, notes, sources, and future–way links. *Inherited default, not founder-decided* (commit c6f6da5, 2026-10-19, records it as a principle with no founder source).

## Contributions: people add pains, futures, and ways

*Attributed to the founder (2026-10-18, commit e689276, and the `own-contributions` change, which cites this file); no record of the founder's words was found.* These are privacy and moderation guardrails: keep them until the founder confirms or changes them.

- People can add their own pain, a future to a pain, or a way to a future in the MVP.
- Before signup the text stays on the device. It is sent only after signup, and only when the person explicitly chooses to send it for review.
- Nothing a person contributes is shown to anyone else until the founder approves it; the founder may edit the wording. The contributor sees their own, marked "In review" until a decision is made.
- Published content never says who contributed it, or implies that they have that pain. Who contributed what is kept privately, for review and abuse handling.
- An approved way gets an evidence level of "Not tested yet" unless the reviewer has a reason to set another.
- Each pain's futures are ordered by a per-pain position on the link. The contributor places their future, with a live preview of the joined sentence; the reviewer can change it.
- A future's line is one first-person sentence ending in a period, so any set of chosen futures joins with commas and "and". *Not enforced yet.*
- VERIFY before launch: limits on how many contributions an account can send, and reviewer guidance for contributions that suggest someone is in crisis.

## v0.1 launch

**Source:** founder, from the it-mvp assessment, 2026-10-16, conditions confirmed 2026-10-19 (commit 4c2d1d4); date moved in weareit-app/weareit#160.

- **Go** on the full v0.1 despite weak demand evidence (one informal tester, no interviews or analytics). Launching is how the evidence gets gathered.
- **Launch target:** web. The iOS app ships only if ready, and is kept working throughout.
- **Launch date:** Monday Nov 2, 2026 (#160). That date has passed; since 2026-11-29 `weareit.app` serves a landing-only build, and no record of a new date was found.
- **Smallest version over delay:** if the build is clearly slipping, ship the smallest version of the slipping feature rather than delay launch.
- **Launch measures are never cut:** selected fixes, the stage funnel (see `visit-measurement`), and support conversion ship in v0.1.
- **Signup review line:** if more than about half of the people who reach the signup gate leave there, revisit required signup.
- **Re-assess about a month after launch.**

## Platform and stack

- oRPC for typed API contracts and Kysely for SQL access. **Source:** founder, 2026-10-16, `docs/spec/CONFLICTS.md` C1 and C2.
- Product content is database-backed with a first-party CMS; PostgreSQL is the source of truth, and Git must not become a competing one. **Source:** founder, 2026-10-16, `docs/spec/CONFLICTS.md` C8.
- Neon for PostgreSQL. **Source:** founder, 2026-10-19, weareit-app/weareit#6.
- Store uploaded and other non-bundled images in Cloudflare R2, served from It's own domain, reached only through the provider-neutral asset boundary over the S3-compatible API. Images that ship with the app stay in the build. **Source:** founder, 2026-10-19, weareit-app/weareit#6 (issue body).
- Browsable API docs exist only on a developer's local server (`API_DOCS=1`); production neither serves nor loads them. Serving them publicly, or adding hand-written REST paths, is a new decision for when a real outside consumer appears. Say "developers" for this audience: "contribute" means people adding pains, futures, and ways. **Source:** founder, 2026-10-21, commit 368685f. That production never serves them is *not enforced yet*.
- Expo Router is the universal app and route system; revisit a separate Next.js app only if a demonstrated Expo limitation requires it. *Inherited default, not founder-decided.*
- pnpm workspaces; contributor setup stays tool-agnostic. *Inherited default, not founder-decided.*
- NativeWind 5 is a pre-release its authors say is not for production: re-evaluate it before launch or switch to a stable compatible release. *Inherited default, not founder-decided.* The pins are in `docs/architecture/dependency-policy.md`.
- Keep the database behind a provider-neutral PostgreSQL connection boundary. *Inherited default, not founder-decided.*
- TanStack Query for server state; other TanStack packages only for concrete needs. *Inherited default, not founder-decided.*
- No general offline sync in the MVP; pre-signup onboarding keeps local drafts and recovers after a restart on each platform. *Inherited default, not founder-decided.*
- The CMS starts small: edit drafts, validate references and required provenance, preview onboarding, publish a versioned snapshot, and keep revisions and publication history for review and rollback. No page builder or workflow engine for the MVP. *Inherited default, not founder-decided.*

## Identity and privacy

- **The privacy rules are written in `AGENTS.md`** (its "Privacy defaults (inherited)" section) and only there, each with its source. Two of them, pre-signup answers kept on the device and no stable anonymous identity, were not decided by the founder. They entered the repo in the initial scaffold (2026-10-16, commit `a436993`), with wording taken from the architecture proposal `docs/source/IT_MVP_IMPLEMENTATION_ARCHITECTURE_v0.2.md`, which lists a "stable anonymous identifier" among its must-nots. Later founder answers (`docs/spec/CONFLICTS.md` C9, spec 013) were given inside those rules and framed as changes to them. Asked on 2026-12-11 what the rules should be, the founder had no position. They are inherited defaults, open to change.
- On-device drafts do not expire automatically; the person can explicitly clear them. Inherited from the scaffold, not a founder decision.
- Signup is required after the personal and societal pages to continue (2026-10-16). Those two pages work without an account.
- Sign-in offers email OTP and email + password (2026-10-16).
- Passwords and passkeys (2026-10-17 founder review, spec 008): every account is created through an email code, so the email is verified first. Afterwards a person may add a password or register a passkey; both are optional. Passkeys are an addition to C3. Forgotten password means signing in with a code; no separate reset flow in v0.1. Passwords: 10–12 character minimum (exact number set in the plan), checked against known-breached passwords, no composition rules. Hashing uses Better Auth's built-in password hashing (scrypt); the plan records the algorithm and parameters here so that leaving Better Auth later does not force resets. Passkeys stay behind the same It-owned auth boundary.
- Use self-hosted Better Auth for email OTP, passwords and sessions, backed by PostgreSQL through its Kysely adapter. Send codes through configurable SMTP; development can log codes locally, while production must have SMTP configured. Authentication and content persistence remain on infrastructure It controls.
- Measurement was set on 2026-10-19 by spec 013, replacing the scaffold's coarse-counts rule and the 2026-10-16 C9 funnel, so that the visit in which a person signs up or signs in is linked to their account, to allow personalised fixes and research ("This project needs to be treated like science"). Details decided with it: on account deletion, linked visits are unlinked and kept; there is no opt-out and no small-number suppression in founder-only admin. See `decision-log/2026-10-19-measurement-privacy-invariant-changed-spec-013.md`.

## Payments

- Web payment uses an embedded Stripe form inside It, replacing hosted Checkout; the customer portal stays for self-service. **Source:** founder, 2026-10-16, `docs/spec/CONFLICTS.md` C5.
- Support can be one-time, monthly, or annual on web and iOS; iOS is optional for v0.1. VERIFY App Store rules for recurring support without in-app benefits before building iOS recurring. **Source:** founder, 2026-10-16, `docs/spec/CONFLICTS.md` C7.
- These are payment guardrails. *Inherited default, not founder-decided* (from the initial scaffold); keep them until the founder confirms or changes them:
  - Stripe is the primary web payment platform, and web support uses it directly.
  - It keeps its own provider-neutral transaction records, mapped to Stripe and store transaction IDs.
  - Provider webhooks are signature-verified and idempotent. Tests in `apps/api-server/src/stripe-support.test.ts` and `revenuecat-support.test.ts` cover signatures.
  - RevenueCat is optional and handles native store purchases only; it doesn't own It's account or access data.
  - Support grants no product access.

## Content graph: Thing / Type / Relation

The founder wants one way to link anything to shared Things, tagged by people and LLMs (`docs/research/thing-type-relation/research.md`, from the founder's intake). The design below is *inherited default, not founder-decided*: it came from the 2026-10-16 assessment.

- Any record can link to a **Thing** (Basketball) of a **Type** (Sport) through a named **Relation**. A Type can be described as a Thing only at the level above, never on its own level.
- Existing records (pains, dreams, ideas, skills, occupations, roadmap items) keep their own form and link to Things; they don't become Things.
- Every link is a claim that records who or what made it, its confidence, and its review state. LLM-proposed links above a threshold are used without review; the rest are queued. The threshold starts high and drops only as founder audits of random samples show precision.
- The same subject from different sources is linked by a recorded equivalence, not merged.
- The layer must not block v0.1 and is built after launch. v0.1 gives every published record a stable ID, stores outside references (pain frameworks, ESCO, Wikidata) in one shape, stores Help answers as ESCO references, and keeps content versions on picks.
- It stays on PostgreSQL and Kysely; a graph database, graph extension, or formal tool needs its own decision. Tagging people's own data by LLM needs a separate privacy decision.

## Typography

*Attributed to the founder* (2026-10-18, with Hilary's input, in `docs/architecture/typography.md`); no record of the founder's words was found.

- Bitter SemiBold for display text and headings, Bitter Regular, Italic, and SemiBold for reading text, and Inter for interface text, both under the SIL Open Font License.
- Type is applied through role tokens (`font-display`, `font-heading`, `font-body`, `font-ui`, and their weights), not weight utilities. *Not enforced yet.*
- The hand-drawn logo stays the only place its letters appear.

## Graphics: `@shopify/react-native-skia` for the watercolor dot

**Source:** founder approval, 2026-10-17, commit e621fa3; spec `specs/007-watercolor-dot/spec.md` and its clarifications (being absorbed into `openspec/specs/brand-mark`).

- Skia draws the dot on iOS and in the dev lab. Web draws dot B with WebGL from the same shader (`apps/app/src/watercolor/webgl-dot.web.tsx`), not Skia's web runtime. *Inherited default, not founder-decided*: the founder's choice of dot B on web is recorded only in the retired decision log.
- Targets are iPhone 12 and newer, with up to 1 MB extra on web, loaded after the first screen. **Source:** founder answers in spec 007's clarifications.
- Generated dots are CC0 illustrations under `docs/architecture/licensing.md`, with seed, simulation settings, and pigments recorded as provenance; the drawing and simulation code is AGPL app code. The simulation stays outside the shipped app. **Source:** founder, 2026-10-17, spec 007.
- **Code that may not be copied:** sudoaquarelle.com publishes no license, so it is all-rights-reserved by default, and Mixbox is CC BY-NC 4.0. Neither's code nor data may be copied into It; simulation and color mixing are written from published papers (Curtis et al. 1997 and later) and the Kubelka-Munk equations. This is a licensing guardrail. *Inherited default, not founder-decided.*
- The painted orb (`apps/app/assets/brand/watercolor-orb.jpg`) is shown in the same place and size wherever a generated dot is not ready or cannot be drawn, on every platform; no screen waits for Skia. *Inherited default, not founder-decided.*

## Generated possibility content

The generator is `tools/possibilities/`, run by the `possibilities-*` skills; behavior is in `openspec/specs/possibility-generator` and the `possibility-kind-pools` change.

- Generated candidates are drafts in Git for review only; the database and CMS stay the source of truth, and nothing is published from the generator. *Inherited default, not founder-decided* (2026-10-17).
- In generated copy, honesty lives in fields (`status`, exemplar `limits` and `verified`, `speculative`), not in the prose, and any UI that shows generated items displays them. Copy is "plain but specific" and follows `docs/style/copy-style-guide.md`. *Inherited default, not founder-decided* (2026-10-17). That the UI shows the fields is *not enforced yet*.
- A real-world example counts only if its source was opened and located in the run; recalled examples are marked unverified. *Inherited default, not founder-decided.*
- Features are written as capability pitches, not user actions. *Attributed to the founder* (2026-10-19); no record of the founder's words was found.
- Fixes are brainstormed per kind, with ceilings rather than quotas, not by one writer who tags kinds afterwards; the founder reviews dreams before any fix is drafted and reviews each fix once. Output is dreams, fixes, and fix–dream links, not cards; a fix can serve several dreams. Ask and Use a resource are kinds; Leave and Switch are trial kinds until the pilot decides; there is no Give kind, because "support" is reserved for paying It. **Source:** founder, 2026-10-20, commit 7d86219 and `docs/research/fix-kind-ideation/research.md`.
- A dream is a desired end state for one pain, not a means of reaching it, and passes two checks: the why test (asking "why do you want that?" doesn't lead to something else inside the same pain) and the swap test (it wouldn't fit a different pain unchanged). Anything that produces the end state is a fix. Dreams cite no examples, lens and ambition belong to fixes, there's no set number of dreams per pain, and an isolated dream screen applies both checks before the founder's review, keeping failed dreams visible and collapsed. **Source:** founder, 2026-10-20, commit 6e12a87.

## Rendering

- Start with static output for public content and app routes; evaluate Expo Router's server output for dynamic share previews before adding a separate web framework or metadata server. *Inherited default, not founder-decided.*

## Hosting, email, and deploys

**Source:** founder, 2026-10-19, weareit-app/weareit#6. Revisit at the re-assessment about a month after launch.

- **Hosting:** Render. The web build is a static site at `weareit.app`; the API is an always-on paid web service in Virginia at `api.weareit.app`.
- **Staying portable:** no Render-only features or host-local disks; config only from environment variables; DNS stays on Cloudflare; Render setup lives in one small `render.yaml`; the API has a real build step rather than starting through `tsx`.
- **Database:** Neon in `aws-us-east-1`, starting on the Free plan.
- **Email:** Resend over SMTP behind the `sendEmail` boundary, starting on the Free plan; Postmark is the upgrade if volume or deliverability needs it. Resend keeps email data, including sign-in codes, for 30 days, and the privacy page says so.
- **Deploys:** master deploys to production only after CI passes; pull requests get previews of the static web build only; no staging; migrations run before each API deploy; rollback is a redeploy of an earlier deploy.
- **CI** runs on GitHub Actions' standard runners, free for public repositories. Runner costs and action pins: `docs/architecture/dependency-policy.md`.
- **Before launch** `weareit.app` serves a landing-only build; every full-app build carries `noindex, nofollow` until launch. The email signup goes to a small Cloudflare Worker (`apps/signup-worker`) that stores nothing and adds an address to a Resend segment only once confirmed (double opt-in). **Source:** founder, 2026-11-29, `openspec/changes/prelaunch-landing-site/proposal.md`. That full-app builds carry `noindex` is *not enforced yet*.
- The Worker speaks plain JSON over two paths rather than oRPC, with its schemas and error codes shared in `@it/api-contract/signup`, until signups move to It's API. *Inherited default, not founder-decided.*

## Component review

- Storybook (web only) shows components one at a time for pull-request review, and `pnpm storybook:review` reports what changed against the merge base. If a NativeWind or Expo update breaks Storybook's fidelity, fix the Storybook config or move the stories to an in-app gallery route; don't change the app to suit Storybook. Review is local until Render preview deploys can host it (weareit-app/weareit#72). Details: `docs/architecture/storybook.md`. *Attributed to the founder* (2026-10-20); no record of the founder's words was found.

## Code conventions

Decided with the founder in the repo conventions map (weareit-app/weareit#140) and its tickets, and carried out by the `repo-conventions` OpenSpec change. Each ticket's resolution comment records the founder's answers from grilling. Where a check enforces a convention, it is listed under "Enforced by code" and not repeated here.

### Docs and steering

**Source:** weareit-app/weareit#152.

- **Decision records** live only in this file, grouped by topic and edited in place. Git history and pull requests carry the dated history. The decision log folder was retired on 2026-12-11; *the founder has not yet confirmed that change*.
- **Judgement rules** that review applies and no check can enforce live only in `CODING_STANDARDS.md`. A rule a check can enforce becomes a check instead.
- **Workflow detail** (the OpenSpec workflow, Spec Kit retirement notes, and skill configuration) lives in `docs/agents/`.
- **One steering file:** one root `AGENTS.md`, with no `CLAUDE.md` and no `.claude/rules/`; adding a `CLAUDE.md` would stop Claude Code loading nested `AGENTS.md` files (checked 2026-10-21 against code.claude.com/docs/en/memory). *Not enforced yet.*
- **Doc roles:** this file says what was decided and why. `docs/architecture/<topic>.md` says how a decided area works. An OpenSpec `design.md` covers one change; when it is archived, each decision that outlasts it gets an entry here.

### Domain model and API contract

**Source:** weareit-app/weareit#147.

- A type for a value with a schema is `z.infer` (or `z.input`), never written by hand, and enum unions come from their schema. *Not enforced yet.*
- Tier-1 authoring schemas are built from the graph schemas with `pick` and `extend`; a rule both share lives on the graph schema. *Not enforced yet.*
- Wire shapes in `@it/api-contract` send dates as ISO datetime strings, and repository code maps database rows into them. *Not enforced yet.*

### API errors and logging

**Source:** weareit-app/weareit#170; the logging home was settled on PR #178.

- Each operation declares with `.errors()` the failures its caller acts on; a failure several operations share is declared once on a base built with `oc.errors(...)`.
- `UNAUTHORIZED` and `NOT_FOUND` keep their names; every code added since is named for what happened in the domain, such as `REVISION_CONFLICT`.
- Repositories and payment services throw `Error` subclasses with their details as fields, never sentinel strings. *Not enforced yet.*
- The words people see are written in the app, keyed by code, with one helper per feature that falls back to one generic sentence. The founder approves the copy.
- Log callers pass an event name and fields, never interpolated personal data. *Not enforced yet.*
- The API server logs an unexpected failure at error level with its cause, and a bad request at warn level without its cause, because the cause holds the input (founder, 2026-10-23). *Not enforced yet.*

### Skills

**Source:** weareit-app/weareit#151.

- `/ask-it` (`.claude/skills/ask-it/SKILL.md`) is the one list of skills.
- Vendored skills stay unmodified and are steered by docs. *Not enforced yet.*
- `tasks.md` is the only progress tracker; `/opsx:apply` drives a change (`docs/agents/openspec.md`).

### Tests

**Source:** weareit-app/weareit#150.

- No test run enforces a coverage threshold; review decides whether new code needs a test.

### Environment variables

**Source:** weareit-app/weareit#171.

- No public (`EXPO_PUBLIC_*`) variable holds a secret, and the server never reads one. *Not enforced yet.*
- The root `.env` is shared by the API server and the database scripts, a deliberate exception to per-app env files; `apps/app/.env` holds every `EXPO_PUBLIC_*` variable.

## Color

- Support It actions use `tide` buttons like every other action, not `ember`; `ember` stays for illustration and the watercolor orb. **Source:** project owner, 2026-10-28, weareit-app/weareit#234. *Not enforced yet.* Details in `docs/brand/colors.md`.

## Open implementation decisions

- Sender identity (from-address and reply-to) for service email.
- Role-based CMS authorization before inviting additional or outside editors; the initial single-admin token is a bootstrap gate.
- Stripe product identifiers and sandbox/live account setup.
- App Store Connect and RevenueCat product/webhook configuration before the first native purchase.
- Scope and text of the AGPL App Store exception.
- DCO versus CLA for outside contributions.
- Corporate form, mission protections, and trademark policy.

## Enforced by code

Each rule is decided in the source named, and the check is its definition. Change the rule by changing the check.

| Rule | Enforced by | Source |
| --- | --- | --- |
| No `docs/adr/` folder | `tools/decision-records/` (lefthook, CI) | #152 |
| Biome formats and lints JS and TS; ESLint adds type-aware, hooks, and legacy-Zod and `new ORPCError` bans; warnings fail; suppressions give a reason | `biome.jsonc`, `eslint.config.mjs` (`pnpm run lint`, lefthook) | #148, #62, #77 |
| Naming: kebab-case files, strict-case identifiers, named exports, no barrels, `interface`, import extensions, and their overrides | `biome.jsonc` | #165 |
| Package graph, pure-package allowlists, `@it/domain` module edges, oRPC only in the server, `@it/log` importers, no cycles | `.dependency-cruiser.cjs` (`pnpm run lint`, lefthook) | #149, #147, #170 |
| No unused files, exports, or dependencies; one version per dependency | knip (`knip.jsonc`), sherif (CI) | #149 |
| Only `env.ts` files and `test-env.ts` read `process.env` | Biome `noProcessEnv` | #171 |
| Env schemas: `NODE_ENV` required, all-or-none Stripe, SMTP, and RevenueCat groups, errors name the variable not the value, `.env.example` keys match | `apps/api-server/src/env.ts`, `apps/app/src/env.ts`, `packages/database/scripts/env.ts`, and their tests | #171 |
| Table types are generated, with the `Table` suffix, and match migrations; SQL enums equal Zod enums | `pnpm db:types --verify`, `packages/database/src/check-enums.test.ts` | #147 |
| Generated files are never edited by hand | `pnpm run check:generated` (CI) | repo-conventions 10.1 |
| Tests sit beside their code, each belongs to a runner, none in `apps/app/app/`, `*.spec.ts` only in `apps/app/e2e` | `tools/test-coverage` (CI, lefthook) | #150 |
| Postgres tests fail in CI without a database | the shared `test-env.ts` harness | #150 |
| `.agents/skills` matches `.claude/skills` | `tools/skills-sync/sync-skills.mjs --check` (CI, lefthook) | #151 |
| Python tools pass ruff 0.17.0 | `ruff.toml` (`pnpm run lint:py`, lefthook) | repo-conventions 10.2 |
| `pnpm check` runs CI's `check` job steps in order | `tools/check/` and its drift test | founder, 2026-10-30, commit a3d4db3 |
| Numbers and proper nouns in a fix appear in its cited example | `tools/possibilities/cards.py` lint | 2026-10-18 |
