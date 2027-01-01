export interface SitePageSpec {
  slug: string;
  category: "Features" | "Solutions" | "Resources" | "Company" | "Legal";
  title: string;
  subtitle: string;
  badge?: string;
  highlights: { heading: string; body: string }[];
  notice?: string;
}

export const SITE_PAGES: Record<string, SitePageSpec> = {
  features: {
    slug: "features",
    category: "Features",
    title: "Every safety tool built on explicit consent",
    subtitle: "Explore all 12 TrackSphere modules covering location sharing, family safety, personal encrypted backups, approved remote help, and enterprise fleet policies.",
    highlights: [
      { heading: "Location & Trips", body: "Authorized street/satellite view, accuracy circles, freshness labels, route replay, and expiring share links." },
      { heading: "Geofences & Family Safety", body: "Circular and polygon zones with duplicate-suppressed arrival alerts, check-ins, and SOS incident history." },
      { heading: "Digital Wellbeing", body: "Screen time trends, app launch analytics, bedtime schedules, and managed restrictions where OS APIs allow." },
      { heading: "Owner-Only Personal Archives", body: "Encrypted imports for calls, SMS/MMS, social exports, contacts VCF, browser reports, media, and cloud files." },
    ],
  },
  "gps-tracking": {
    slug: "gps-tracking",
    category: "Features",
    title: "Consent-based GPS location sharing",
    subtitle: "Pair devices using an expiring single-use QR code and foreground location service. Never phone-number-only or IMEI tracking.",
    highlights: [
      { heading: "Freshness & accuracy clarity", body: "Every marker clearly distinguishes Live, Delayed, Last Known, Paused, and Unavailable states with accuracy meters." },
      { heading: "Zero gap fabrication", body: "Route replay never invents paths through missing telemetry samples." },
      { heading: "One-tap pause & expiry", body: "Owners can pause sharing or revoke links instantaneously from Android or Web." },
    ],
  },
  "family-safety": {
    slug: "family-safety",
    category: "Solutions",
    title: "Family safety circles with respect for privacy",
    subtitle: "Invitation-based family groups, trusted contacts, safe arrival confirmations, low-battery warnings, and clear SOS alerts.",
    highlights: [
      { heading: "No silent surveillance", body: "Family membership and paying for a plan never unlock another person's private message or media archives." },
      { heading: "SOS disclaimer built in", body: "TrackSphere notifies trusted contacts and logs delivery status, and clearly states it does not guarantee emergency responder dispatch." },
    ],
  },
  "parental-controls": {
    slug: "parental-controls",
    category: "Solutions",
    title: "Age-appropriate digital wellbeing & supervision",
    subtitle: "Screen time trends, bedtime and study reminders, and hard app limits strictly through official Android supervision APIs.",
    highlights: [
      { heading: "Reminders vs enforced limits", body: "Standard consumer installs receive wellbeing reminders; hard blocking requires supported guardian supervision or managed enrollment." },
      { heading: "Disclosed to the user", body: "Every permission, recipient, and schedule is visible right on the child's device." },
    ],
  },
  "lost-phone-recovery": {
    slug: "lost-phone-recovery",
    category: "Features",
    title: "Device health & lost phone recovery",
    subtitle: "Monitor battery, charging state, free storage, OS patch level, and trigger authorized locate, ring, or recovery message actions.",
    highlights: [
      { heading: "Authorized recovery", body: "Lost-mode lock and factory wipe are restricted exclusively to eligible Android Enterprise managed devices with fresh MFA." },
      { heading: "Immediate audit trail", body: "Every locate, sync, or recovery request records the actor, timestamp, and device approval status." },
    ],
  },
  "employee-device-management": {
    slug: "employee-device-management",
    category: "Solutions",
    title: "Disclosed employee device management",
    subtitle: "Company-owned enrollment, work-hour location boundaries, check-in/out attendance, and strict separation of personal vs work data.",
    highlights: [
      { heading: "Work-hour enforcement", body: "Both Android and backend enforce scheduled tracking windows so off-shift privacy is protected automatically." },
      { heading: "Archive isolation", body: "Organization administrators can never read an employee's personal photos, calls, or messages." },
    ],
  },
  business: {
    slug: "business",
    category: "Solutions",
    title: "Business fleet & Android Enterprise platform",
    subtitle: "Free work-hour fleet management with SSO-ready architecture, signed webhooks, compliance policies, and audit logs.",
    highlights: [
      { heading: "Bulk provisioning", body: "Onboard teams via Android Enterprise zero-touch or disclosed QR enrollment with department roles." },
      { heading: "API & webhooks", body: "Export attendance, health metrics, and compliance events through signed HTTPS webhooks." },
    ],
  },
  about: {
    slug: "about",
    category: "Company",
    title: "About TrackSphere",
    subtitle: "We believe safety technology should protect people without eroding trust or bypassing operating-system privacy guarantees.",
    highlights: [
      { heading: "Consent by architecture", body: "Access grants expire, pause stops uploads immediately, and personal vaults remain strictly owner-only." },
      { heading: "Honest capability states", body: "We label unavailable, permission-required, and managed-device-only features clearly rather than hiding limits." },
    ],
  },
  contact: {
    slug: "contact",
    category: "Company",
    title: "Contact TrackSphere",
    subtitle: "Reach product support, enterprise onboarding, privacy inquiries, or security reporting.",
    highlights: [
      { heading: "Product support", body: "Email placeholder: support@tracksphere.example (response times depend on configured support desk)." },
      { heading: "Enterprise & security", body: "Dedicated onboarding for teams needing Android Enterprise setup, SSO, or DPDP/GDPR architecture reviews." },
    ],
    notice: "This deployment uses placeholder contact addresses until production email infrastructure is connected.",
  },
  help: {
    slug: "help",
    category: "Resources",
    title: "Help & Pairing Guide",
    subtitle: "Step-by-step instructions for installing the TrackSphere companion, scanning your expiring QR code, and verifying permissions.",
    highlights: [
      { heading: "Step 1: Generate an expiring pairing code", body: "Open Devices → Add Device in the dashboard to generate a 6-digit single-use code valid for 10 minutes." },
      { heading: "Step 2: Review permissions on Android", body: "The app explains why Location, Notifications, or Usage Access is requested before displaying the system prompt." },
      { heading: "Step 3: Verify visible status & controls", body: "An active notification indicates live sharing. Pause, revoke, export, or delete at any time with zero paywall." },
    ],
  },
  faq: {
    slug: "faq",
    category: "Resources",
    title: "Frequently Asked Questions",
    subtitle: "Straightforward answers about TrackSphere capabilities, privacy rules, and INR plans.",
    highlights: [
      { heading: "Can TrackSphere track a phone by number or IMEI only?", body: "No. TrackSphere strictly requires an authenticated account, single-use pairing code, and explicit permission on the device." },
      { heading: "Can it read WhatsApp or Snapchat chats secretly?", body: "No. Only app usage duration/launches (with Usage Access) and voluntary owner-provided archive imports are supported." },
      { heading: "Are screenshots or screen sharing silent?", body: "Never. Every WebRTC screen share or screenshot requires fresh local device approval and shows a persistent indicator with Stop." },
      { heading: "Can I pause sharing or delete my data on the Free plan?", body: "Yes. Pause, revoke, unpair, export, deletion, SOS, and account recovery are never paywalled." },
    ],
  },
  blog: {
    slug: "blog",
    category: "Resources",
    title: "Engineering & Trust Notes",
    subtitle: "Technical articles on consent-first mobile architecture, Android 14+ foreground services, and privacy-preserving telemetry.",
    highlights: [
      { heading: "Why we reject covert tracking", body: "Designing sustainable family safety software around official Play policies and revocable grants." },
      { heading: "Handling offline GPS queues cleanly", body: "Using WorkManager, idempotency keys, and authorization re-checks before uploading deferred samples." },
    ],
  },
  security: {
    slug: "security",
    category: "Resources",
    title: "Security & Trust Architecture",
    subtitle: "Least-privilege access, encryption in transit and at rest, scoped sharing grants, redacted audit trails, and immediate revocation.",
    highlights: [
      { heading: "No unverified certification claims", body: "TrackSphere is a startup build; third-party SOC 2 / ISO 27001 audits are not yet claimed." },
      { heading: "Immediate revocation enforcement", body: "Revoking a grant terminates API read access, queued sync acceptance, and temporary links immediately." },
      { heading: "Aggregate-only admin console", body: "Platform operators see health and revenue aggregates by default—never unrestricted customer locations or archives." },
    ],
  },
  "report-misuse": {
    slug: "report-misuse",
    category: "Company",
    title: "Report Misuse or Unauthorized Tracking",
    subtitle: "TrackSphere prohibits covert installation, coercion, harassment, or unauthorized surveillance. Submit an urgent report below.",
    highlights: [
      { heading: "Zero-tolerance policy", body: "Confirmed misuse leads to immediate device revocation, account suspension, and preservation of redacted audit metadata as legally required." },
      { heading: "Immediate self-protection", body: "Any device owner can open TrackSphere on their phone and tap Pause or Unpair immediately—no password from anyone else is required." },
    ],
  },
  "data-deletion": {
    slug: "data-deletion",
    category: "Company",
    title: "Data Export & Account Deletion",
    subtitle: "Request a portable export or permanently delete device history, personal archives, or your entire account.",
    highlights: [
      { heading: "Deletion scope", body: "Production deletion workflows cover primary PostgreSQL rows, S3/Blob stored objects, search indexes, caches, and queued jobs." },
      { heading: "Always free", body: "Data export and deletion are available on every plan, including expired or downgraded accounts." },
    ],
  },
  privacy: {
    slug: "privacy",
    category: "Legal",
    title: "Privacy Policy (Draft for Legal Review)",
    subtitle: "Draft privacy terms aligned with India's Digital Personal Data Protection (DPDP) Act and EU GDPR principles.",
    highlights: [
      { heading: "Purpose limitation & minimization", body: "Telemetry is collected solely for consented purposes with explicit recipient lists and configurable retention windows." },
      {heading:"Family accounts",body:"Private storage contains your Gmail identifier, acceptance time, password and recovery verifiers, pairing and session information, latest check-in and shared battery status. Gmail ownership is unverified. The phone can stay linked for 30 days. You can pause sharing or disconnect."},
      {heading:"Temporary location",body:"The latest approved position and accuracy are available for at most 90 seconds in a session lasting up to 15 minutes. Stop clears the reading. Expired readings are cleared on a later write."},
      {heading:"Support invitations",body:"The first holder of an unused link can connect. Connection details can include network addresses and are stored until stop or a write after expiry. Sessions expire within ten minutes. Chat, chosen files and optional screen video travel directly to the other browser. A recipient can save copies. Local file previews stay in your browser."},
    ],
    notice: "Draft for professional legal review. Not legal advice and does not represent verified regulatory compliance.",
  },
  terms: {
    slug: "terms",
    category: "Legal",
    title: "Terms of Service (Draft for Legal Review)",
    subtitle: "Rules governing personal, family, guardian, and enterprise use of TrackSphere.",
    highlights: [
      { heading: "Authorized ownership requirement", body: "You may only enroll devices you own or are legally authorized to supervise or manage with disclosed notice." },
      { heading: "Subscription boundaries", body: "A paid subscription never overrides device permissions, user consent, or operating-system restrictions." },
    ],
    notice: "Draft for professional legal review before commercial launch.",
  },
  refunds: {
    slug: "refunds",
    category: "Legal",
    title: "Refund & Cancellation Policy (Draft)",
    subtitle: "Clear renewal pricing, downgrade retention notices, and cancellation options with no dark patterns.",
    highlights: [
      { heading: "Cancel anytime", body: "Canceling stops future renewals immediately while preserving export and privacy controls." },
      { heading: "Downgrade transparency", body: "History retention adjustments are disclosed with export prompts before downgrades take effect." },
    ],
    notice: "Draft for legal review. Payment checkout runs in sandbox mode until live Razorpay/Stripe credentials are configured.",
  },
  "acceptable-use": {
    slug: "acceptable-use",
    category: "Legal",
    title: "Acceptable Use Policy (Draft)",
    subtitle: "Prohibited activities including stalkerware use, credential interception, Play Protect tampering, and unauthorized monitoring.",
    highlights: [
      { heading: "Strictly prohibited", body: "Hidden installation, silent sensor activation, impersonation, IMEI/phone-number lookup attempts, or bypassing OS security controls." },
      { heading: "Enforcement", body: "Violations trigger immediate revocation and permanent account termination." },
    ],
    notice: "Draft for professional legal review.",
  },
};
