# 2026-11-29

The landing signup Worker (`apps/signup-worker`) speaks plain JSON over two paths rather than oRPC, an exception to AGENTS.md's "API: oRPC" line until signups move to It's API. It stays a small fetch handler with no server library; its request schemas and error codes are still shared without server code, in `@it/api-contract/signup`, and become an oRPC contract when signups move. AGENTS.md's API line and `docs/architecture/decisions.md` (Hosting, email and deploys) say so. Change: `openspec/changes/prelaunch-landing-site`.
