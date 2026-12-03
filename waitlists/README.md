# Waitlist pages

One static page per product plus one shared signup function, for products that are not live yet.
Signups are stored as **Resend contacts**, one segment per product, so a launch email is one broadcast away.

| Product | Domain | Vercel project | Resend segment | Status |
|---|---|---|---|---|
| Afterlaunch (Launchpad) | afterlaunch.app (+ www → apex) | `afterlaunch-waitlist` (fra1) | `Waitlist · Afterlaunch` | live 2026-12-03 |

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

## Not deployed, and why

- **Justeo (Ecorouter)** and **Wrangly (foag)**: sovereignty S2, `infra.json` forbids Vercel. Waiting on the founder's call.
- **Frosc (SupportAI)**: no domain and no host decided.
- **cahiea.fr (preval)**: the founder decided not to point DNS before V1-24; the Vercel project already has its landing.
- **Waydone, Flashly, BotAI**: already live with sign-up on Lovable.
