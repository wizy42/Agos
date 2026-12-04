# Waitlist pages

One static page per product plus one shared signup function, for products that are not live yet.
Signups are stored as **Resend contacts**, one segment per product, so a launch email is one broadcast away.

| Product | Domain | Vercel project | Resend segment | Status |
|---|---|---|---|---|
| Afterlaunch (Launchpad) | afterlaunch.app (+ www → apex) | `afterlaunch-waitlist` (fra1) | `Waitlist · Afterlaunch` | live 2026-12-03 |
| Justeo (Ecorouter) | justeo.eu, www.justeo.eu | Scaleway function `waitlist` (fr-par) | bucket `signups/justeo/` | deployed 2026-12-04 |
| Wrangly (foag) | wrangly.eu, www.wrangly.eu | Scaleway function `waitlist` (fr-par) | bucket `signups/wrangly/` | deployed 2026-12-04 |
| Frosc (SupportAI) | frosc.dev, www.frosc.dev | Scaleway function `waitlist` (fr-par) | bucket `signups/frosc/` | deployed 2026-12-04 |

## How a site is deployed

Files deployed per project: `sites/<product>/index.html` as `index.html`, `api/join.js`, `vercel.json`, and a
minimal `package.json`. Project env vars:

- `RESEND_API_KEY` (sensitive): the `waitlist-pages (Vercel)` key in Resend. Rotate it in Resend and update every project if it leaks.
- `RESEND_SEGMENT_ID`: the product's segment.
- `ALLOWED_ORIGIN`: comma-separated origins allowed to POST (the function also accepts `*.vercel.app` previews).

`POST /api/join` with `{"email": "..."}` returns `{"ok":true}`, `400 invalid_email`, or `502 storage_failed`
(logged in the Vercel function logs). The hidden `company` field is a honeypot.

## When the real app ships

Move the domain from the `*-waitlist` project to the app's project, then send the segment a launch broadcast.
For Afterlaunch, DNS is on Vercel nameservers (switched from Namecheap basic DNS on 2026-12-03), so the move is
only a project-domain change in Vercel.

## EU sites (Scaleway, fr-par)

Justeo, Wrangly and Frosc are S2 products (`infra.json` forbids Vercel and Supabase cloud), so they run on one
Scaleway Serverless Function in Paris instead: Scaleway organization "Convergence", project `waitlists`,
namespace `waitlists`, function `waitlist` (Node 26, inline code, handler `handler.handle`).

- `eu/handler.mjs` is the whole function. It picks the page by `Host` (`?site=justeo|wrangly|frosc` on the default
  function URL, for testing), serves it, and handles `POST /join`.
- A signup is a private object `signups/<site>/<sha256(email)[:16]>.json` holding `{email, site, at}` in the bucket
  `convergence-waitlists` (fr-par). Signing up twice overwrites the same object, so there are no duplicates.
- Env: `BUCKET`, `REGION`. Secrets: `S3_ACCESS_KEY`, `S3_SECRET_KEY`, an API key of the IAM application
  `waitlist-function`, whose only policy is `ObjectStorageObjectsWrite` on the `waitlists` project.
- Responses: `{"ok":true}`, `400 invalid_email`, `503 not_configured` (secrets missing), `502 storage_failed`
  (see the function logs).
- Editing a page: change `sites/<site>/index.html`, run `python3 eu/build.py` from `waitlists/`, paste
  `eu/handler.mjs` into the function's inline editor, deploy.
- DNS (Namecheap): `www` is a CNAME and `@` an ALIAS to the function domain
  `waitlists7edzyezv-waitlist.functions.fnc.fr-par.scw.cloud`; each hostname is an endpoint on the function.
- Reading the list: download `signups/<site>/` from the bucket in the Scaleway console.

## Not deployed, and why

- **cahiea.fr (preval)**: the founder decided not to point DNS before V1-24; the Vercel project already has its landing.
- **Waydone, Flashly, BotAI**: already live with sign-up on Lovable.
