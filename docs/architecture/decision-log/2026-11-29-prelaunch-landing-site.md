# 2026-11-29

Until launch, `weareit.app` serves a landing-only build of the app (`EXPO_PUBLIC_SITE=landing`, routes in `apps/app/landing/`): the living mark, "It can be better.", an email signup, and an About page. The founder chose a build setting on master over a separate branch, a hosted mailing list on a free plan (Buttondown) over storing signups in It's database, and indexable landing pages with `noindex` on every full-app build. Change: `openspec/changes/prelaunch-landing-site`.
