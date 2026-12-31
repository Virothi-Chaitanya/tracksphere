# TrackSphere Implementation Checklist

- [x] **Slice 1**: Monorepo, design system (`#0F172A`, `#2563EB`, `#10B981`, `#F8FAFC`, `#F59E0B`, `#EF4444`), Inter font, light/dark modes, public pages (22+ routes), isolated labeled demo.
- [x] **Slice 2**: Normalized PostgreSQL + PostGIS + RLS schema (`packages/database`), HMAC session auth with scrypt hashing, MFA-ready login, 12-module collapsible dashboard.
- [x] **Slice 3**: Expiring single-use QR/pairing code flow, ownership confirmation, compatibility matrix, Kotlin/Jetpack Compose Android companion scaffold, immediate pause/revoke.
- [x] **Slice 4**: Interactive street/satellite demo map, accuracy circles, freshness badges, route replay (no fabricated gaps), geofences, SOS disclaimer.
- [x] **Slice 5**: Family safety, digital wellbeing charts (Recharts), owner-only call/SMS/social archive sections, media/files/manual clipboard share, approved remote assistance UI.
- [x] **Slice 6**: Single INR entitlement catalog (`packages/shared`), annual 20% discount, add-on redundancy guard, server-verified sandbox quote endpoint, unit tests.
- [x] **Slice 7**: Aggregate-only admin console with redacted audit trail, business fleet work-hour limits, privacy/deletion API.
- [x] **Slice 8**: Production Next.js build verified, GitHub repository published, Vercel live deployment verified.

## Remaining External Dependencies (require live credentials / store approvals)
- Signed Play Store Android build (`apps/android`) with Play Foreground Location declaration.
- Live Supabase PostgreSQL + PostGIS database (`DATABASE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`).
- Live Razorpay (`RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`) & Stripe keys for real payments.
- Live Mapbox/Google Maps tiles (`NEXT_PUBLIC_MAPBOX_TOKEN`), FCM push keys, WebRTC TURN server, and SMTP email provider.
- Professional legal review of draft Privacy Policy, Terms, Refunds, and Acceptable Use pages (DPDP & GDPR).
