# TrackSphere

**Stay Connected. Stay Protected.**

TrackSphere is an original, consent-based subscription SaaS monorepo for family safety, digital wellbeing, personal cloud backup, approved remote assistance, and work-hour enterprise device management.

## Product Boundaries (Enforced by Architecture)
- **No phone-number-only or IMEI-only tracking.** Devices pair via expiring single-use QR/6-digit codes with ownership confirmation and visible permissions on the phone.
- **No hidden/covert surveillance.** Never hides the app icon, disables Play Protect, silently captures screenshots/camera/mic, intercepts SMS/WhatsApp/calls, or monitors the clipboard continuously.
- **Owner-only personal archives.** Family membership, billing, and device ownership never grant access to another person's private messages, calls, or media.
- **Always-free safety controls.** Pause sharing, revoke access, unpair, data export, deletion, account recovery, and essential SOS are never paywalled.
- **Honest states & labeled demo data.** All sample figures and maps are labeled as synthetic demo data. No unverified compliance or certification claims are made.

## Monorepo Structure
```
apps/web            Next.js 16 App Router (public site, live demo, 12-module dashboard, admin console, API routes)
apps/api            NestJS backend scaffold for managed hosting (workers, webhooks, signaling)
apps/android        Kotlin & Jetpack Compose Android companion scaffold
packages/shared     Single configurable INR plan catalog, add-ons, compatibility matrix & unit tests
packages/database   Normalized PostgreSQL + PostGIS + Row-Level Security migrations & seed data
docs/               OpenAPI 3.1 spec & implementation checklist
```

## Local Development
```bash
npm install
npm test            # Runs unit tests in packages/shared
npm run typecheck   # Strict TypeScript check on apps/web
npm run build       # Production Next.js build
npm run dev         # Starts local server at http://localhost:3000
```

Optional local infrastructure (PostgreSQL+PostGIS, Redis, MinIO S3):
```bash
cp .env.example .env.local
docker compose up -d
```

## Demo Credentials (Sandbox Only)
- Email: `demo@tracksphere.example`
- Password: `TrackSphereDemo!2026`

## Deployment
- **Web (`apps/web`)**: Deployed on Vercel with root directory `apps/web` (monorepo workspace transpilation enabled via `next.config.ts`).
- **Database**: Apply `packages/database/migrations/001_initial_schema.sql` and `seeds/001_plans_and_roles.sql` to Supabase / PostgreSQL 16 with PostGIS.
- **Rollback**: Redeploy previous ready deployment from the Vercel dashboard or revert the commit on `main`.
