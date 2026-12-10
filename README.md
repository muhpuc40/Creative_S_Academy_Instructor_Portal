# Creative S Academy · Instructor panel

The instructor panel (`instructor.creative-s-academy.com`). Next.js 16 (App Router) + TypeScript + Tailwind v4,
the same setup as the affiliate panel. All data comes from the Laravel API (`/api/v1/instructor/...`).
A private panel: no SEO, never indexed.

## Run locally

```bash
npm install
cp .env.example .env.local     # then check the URLs
npm run dev                    # http://localhost:3002
```

Laravel must be running (`NEXT_PUBLIC_API_URL`). Ports: student website 3000, affiliate panel 3001, this panel 3002.

## What's here

| Path | |
|---|---|
| `/login`, `/register`, `/forgot-password` | Log in / create an account / reset password (code by email or SMS, the same flow as the other panels) |
| `/` | Dashboard: the profile as students see it (name, photo, title) and the batches note |
| `/settings` | Profile (photo, name, title, bio; email and phone read-only), password, signed-in devices |
| `/api/auth/*`, `/api/account/*` | Route handlers between the browser and Laravel |
| `/.well-known/assetlinks.json` | Android App Links file for a future Kotlin app (empty until configured) |

A new instructor is active as soon as the code is verified. An admin assigns them to batches in the admin panel.

## How login works

The browser never talks to Laravel and never sees the token.
`/api/auth/*` calls Laravel and keeps the Sanctum token in the httpOnly cookie `csa_ins_token`.
`csa_ins_device` remembers this browser, so a known device skips the code step.
The cookie names differ from the student website (`csa_*`) and the affiliate panel (`csa_aff_*`),
so all three can be signed in on localhost at once.

`src/proxy.ts` sends logged-out visitors to `/login` (and signed-in ones away from the auth pages).
The pages still ask Laravel (`GET /me`); an expired token goes through `/api/auth/expired`.

## Folders

```
src/app/(auth)        login, register, forgot-password pages
src/app/(panel)       the signed-in panel (sidebar + topbar): dashboard, settings
src/app/api           auth and account route handlers, app-links
src/components        auth/ (forms), panel/ (shell), settings/ (cards), app/ (Open in app bar), ui/
src/config            site.ts (URLs, app package), nav.ts (sidebar)
src/lib/auth          cookies, Laravel client, session (GET me)
src/lib               instructor.ts (reads for the pages), account.ts / account-client.ts (Settings)
```

## Android app (later, Kotlin)

The app talks to the same Laravel API directly (`/api/v1/instructor/...` with `Authorization: Bearer <token>`).
When it is published, set `NEXT_PUBLIC_ANDROID_PACKAGE` and `ANDROID_CERT_SHA256` and rebuild:
Android phones then see an "Open in app" bar, and `/.well-known/assetlinks.json` lets panel links open in the app.
A WebView inside the app can add `CSAInstructorApp` to its user agent to hide the bar.
