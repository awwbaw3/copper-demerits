# Project Roadmap — Copper Demerits (`copperdemerits.com`)

**Source of Truth** for Copper Athletic Club's **Ring of Honor** Bar Demerit Leaderboard.

## Phase 1: Core Architecture & Database Design (Completed — v1.0.0)
- [x] Vite + React 19 + TypeScript + Tailwind CSS v4 scaffolded with Copper Athletic Club dark sports lounge aesthetic (`#121212`, `#B87333`, `#C86D51`).
- [x] Supabase PostgreSQL migration (`supabase/schema.sql`) with `members`, `staff_aliases`, `demerits`, RLS policies, and `slips` Storage bucket.

## Phase 2: Ring of Honor Public Experience & Admin Hub (Completed — v1.0.0)
- [x] Public Leaderboard (`/`), The Docket (`/docket`), Slip Submission (`/submit`), and Admin Control (`/admin`).

## Phase 3: Cloud Deployment & Edge DNS (Completed — v1.0.0)
- [x] GitHub repository (`awwbaw3/copper-demerits`), Netlify site (`36044d56-88f0-4a30-9e6c-23b645aca925`), and Cloudflare DNS (`copperdemerits.com`).

## Phase 4: Mobile PWA Optimization & Authentic Slip Enforcement (Completed — v1.1.0)
- [x] Eliminated all fabricated statistics and hardcoded seed slips.
- [x] Added Progressive Web App (`manifest.webmanifest`, `sw.js`, mobile bottom navigation bar).

## Phase 5: Multi-Slip Photo Extraction, Timestamp Accounting & 3-Layer Deduplication (Completed — v1.2.0)
- [x] Accounted for the **3 physical slips** in `docs/20261017_211324.jpg` (`8:50 PM` Burtis +1, `8:56 PM` Burtis +2, `9:09 PM` Rick +3) and **1 physical slip scan** in `docs/Scan_20261017_212309.jpg` (`9:09 PM` Rick +3).
- [x] Implemented 3-layer deduplication (SHA-256 + Rotation-Aware 64-bit Perceptual dHash + Citation Timestamp/Content Match).

## Phase 6: Isolated `copper_demerits` Schema & Itemized Demerit Type / Period Leaderboard Engine (Completed — v1.3.1)
- [x] Isolated all Copper Demerits tables (`members`, `staff_aliases`, `demerits`, `normalize_demerit_slip()`) inside the `copper_demerits` PostgreSQL schema on `Supabase5` (`iqbpnkttwtugxkospdqt`), leaving `public` 100% clean for its Fantasy Sports Sync tables.
- [x] Added itemized `demerit_items` (`type`, `description`, `points`) to track the exact number and category of demerits on each slip.
- [x] Added `docs/28318.jpg` (`David Lee`, `6:27 PM`, `1 - so far` demerit for `"back talk, insubordinate"`, signed `"The Boss Lady"` → `Sarah`) as the 4th verified slip in `copper_demerits`.
- [x] Upgraded the Leaderboard (`/`) to calculate demerit leaders across selectable time periods (`All-Time`, `This Month`, `This Week`, `Oct 17 Session`, `Custom Date Range`) and by **Demerit Type**.

## Phase 7: Graphical `copperac.com` & Detroit / Michigan Sports Jumbotron Redesign (Completed — v1.4.0)
- [x] Updated all 4 slips in `copper_demerits` to be attributed to **Sarah** (`"The Boss Lady"`, `"YOUR BOSS!"`, `"Sarah (Cursive Signature)"`, `"The Boss - AKA Sarah"`).
- [x] Integrated authentic `copperac.com` interior photography (`CAC_Homepage_Wall.jpg`, `CAC_Homepage_About.jpg`, `CAC_Taps_web.jpg`) and official Stag logo (`CopperLogo_Web.png`).
- [x] Built animated Detroit Pro Teams (Lions, Red Wings, Bad Boys Pistons, Tigers) & Michigan / MSU visual badges and Copper Moscow Mule Mug point meters (`src/components/MichiganSportsGraphics.tsx`).

## Phase 8: Cloudflare D1 + R2 Edge Backend & Bar Profile Claiming / Login Gate (Completed — v1.5.0)
- [x] Migrated database and slip storage from Supabase to **Cloudflare D1 (`copper-demerits-db`)**, **Cloudflare R2 (`copper-demerits-slips`)**, and **Cloudflare Worker (`copper-demerits-api` on `https://api.copperdemerits.com`)** aligned with the `copperdemerits.com` Cloudflare zone.
- [x] Removed `copper_demerits` schema from `Supabase5` (`iqbpnkttwtugxkospdqt`).
- [x] Added **Staff & Patron Profile Claiming** (`src/components/ClaimProfileModal.tsx` + `POST /api/claim-profile`) with 4-digit Bar PINs and Detroit/Michigan team badges, and required profile sign-in before uploading slips on `/submit`.

## Phase 16: First-Time Demerit Onboarding, Flexible Sign-In, Self-Service & Referee PIN Reset & Duplicate Fix (Completed — v1.6.27)
- [x] Streamlined 3-step First-Time Claiming UX with direct pre-selection from Scoreboard cards and Slip Modals.

## Phase 17: Prominent Multi-Slip & Batch Photo Scanner UI across Drop Slip & Ref Booth (Completed — v1.6.29)
- [x] Surfaced Single vs. Multi-Slip / Batch Scan mode toggle and upfront slip-count selector (`Auto-Detect (1–4)`, `2 Slips`, `3 Slips`, `4 Slips`) directly on `/submit`.
- [x] Added multi-file batch upload (`multiple` photos from camera roll) and individual slip cropping (`cropNormalizedRegionFromDataUrl`) with quadrant fallback (`getFallbackMultiSlipCropBox`) from multi-slip photos.
- [x] Cropped and updated the 4 live slips from `76bb65b1254226a781b6b3d9.jpg` (Ballz, Caitlyn, Beans, Ballz) in Cloudflare R2 & D1 and fixed same-patron blank-time deduplication in `DemeritsContext.tsx`.
- [x] Added Ref Booth (`/admin`) Multi-Slip & Batch Scanner quick-launch banner and `/submit?mode=multi` deep link.
- [x] Flexible Sign-In supporting Display Name, Bar Nickname/Alias (`staff_aliases`), 10-Digit Phone Number, or Email Address + 4–8 digit PIN, plus Quick-Tap Roster Chips.
- [x] Self-Service PIN Reset (`POST /api/reset-pin`) verifying phone (or last 4 digits) or email and clearing brute-force lockouts.
- [x] Referee PIN Reset & Account Unlock (`POST /api/admin/reset-pin`) in the Ref Booth (`/admin`) for instant bar assistance.
- [x] Eliminated false `"86% possible duplicate"` perceptual dHash rejections on tightly cropped Cherry Printers forms and added a 1-tap `"Log It Anyway — This Is a New Ticket"` override button.

## Phase 15: Complete Historical Slip Orientation Normalization & Countertop Cropping (Completed — v1.6.25)
- [x] Audited all 11 demerit slips on the live site across dimensions and visual orientation.
- [x] Corrected sideways orientation on Kristi's slip (Oct 18, `924x604`) and Ziggie's slip (Oct 22, `624x432`) by rotating 270° upright landscape.
- [x] Cropped excess countertop background on Rick (`392x272`), Ziggie Oct 21 (`444x344`), Deb Jarvis (`720x564`), and Jai (`587x430`).
- [x] Uploaded all 6 optimized assets to Cloudflare R2 bucket `copper-demerits-slips`.
- [x] Updated all live `image_url` rows in Cloudflare D1 database `copper-demerits-db`.
- [x] Verified 100% of slips (11 of 11) on `copperdemerits.com` are landscape and upright.

## Phase 14: Receipt Auto-Crop, Auto-Rotate & 4-Layer Duplicate Prevention Engine (Completed — v1.6.24)
- [x] Re-architected paper boundary detection with row/column density histograms and neutral chroma profiling in `src/lib/imageAutoCrop.ts` to ignore specular countertop reflections.
- [x] Intelligent sideways camera photo orientation detection: automatically applies 270° clockwise rotation to portrait photos of landscape receipts so text is upright.
- [x] Verified 100% handwriting transcription accuracy from Gemini 2.5 Flash and Workers AI Vision when receiving upright pre-rotated slips.
- [x] Pre-storage client duplicate interception in `SubmitSlipPage.tsx`: blocks storage in R2 and submission if a matching citation already exists (0 bytes stored).
- [x] Upgraded fuzzy infraction matching (`infractionTextSimilarity`) and midnight rollover tolerance (±1 day) in `src/lib/imageDedup.ts`.
- [x] 3-layer server-side duplicate prevention in Cloudflare Worker `POST /api/demerits` returning `HTTP 409 Conflict`.
- [x] Purged duplicate Rick slip row from Cloudflare D1 database `copper-demerits-db`.
- [x] Deployed updated Cloudflare Worker to `api.copperdemerits.com` (Version `29a6322f-5dbc-4f0d-ae48-bece3f950332`).

## Phase 13: Mobile Header Viewport & Horizontal Overflow Hardening (Completed — v1.6.23)
- [x] Zero-overflow viewport enforcement with overflow-x: hidden on html, body and w-full max-w-full on root container.
- [x] Header horizontal containment: overflow-x-clip on header and contain: paint on ticker ribbon.
- [x] Responsive button and label optimization for narrow mobile screens (320px–390px).

## Phase 12: Word-Targeted Slip Blur & Dynamic Symbol Masking Engine (Completed — v1.6.22)
- [x] Responsive word-targeted frosted-glass blur patches with [🦓 REF BLUR] tag preserving full readability of student names, dates, and non-sensitive infractions.
- [x] Guaranteed raw document integrity: original high-resolution physical scans in Cloudflare R2 remain untouched; blur is rendered non-destructively in client-side CSS.
- [x] Dynamic symbol masking ("F***ering the bartender") across public scoreboards, docket cards, recent citations ticker, and evidence viewer.
- [x] 1-tap [👁️ Reveal Slip] toggle for claimed patrons logged in with PIN and official Referees in Ref Booth.
- [x] Admin Ref Booth oversight enabling permanent 1-tap unblur/blur toggle for the entire public site.

## Phase 11: Slip Auto-Crop, Auto-Rotate & Orientation Engine (Completed — v1.6.21)
- [x] Automated slip paper cropping (`src/lib/imageAutoCrop.ts`): edge-contrast and luminance detection isolating paper slips from dark wood/copper/slate surfaces.
- [x] Automated slip orientation rotation: auto-detects landscape orientation and rotates 90° clockwise/upright before OCR and R2 upload.
- [x] Interactive 1-tap `[Rotate 90°]` and `[Rotate -90°]` buttons in `SubmitSlipPage.tsx`.
- [x] Interactive in-place viewer rotation in `SlipModalViewer.tsx` for all historical slip viewings.
- [x] Corrected Ziggie's newest slip in Cloudflare D1 and R2 with upright cropped photo and authentic infraction `"Fingering the bartender"`.

## Phase 10: Demerit Correction Auth Gating, PWA Superpowers & Public About Hub (Completed — v1.6.20)
- [x] Restricted demerit correction strictly to the cited patron (after claiming and logging in) or Referees in the Ref Booth.
- [x] Created `/about` page with complete bar lore, PWA installation instructions, and user-oriented changelog.
- [x] Added contextual PWA tooltips and discreet athletic version badges.

## Phase 9: AI Referee Auto-Blur, Zero-Touch Vision OCR Slip Capture, Adaptive Smartphone Image Compression, Profile Editor, Claimed Nickname Stat Merging, Email/Phone Login & Complementary Local SEO (Completed — v1.6.6)
- [x] Purged `Matt Barnes` and all non-authentic / negative aliases from Cloudflare D1, Worker seed data, and UI placeholders.
- [x] Added **Zero-Touch AI Vision Slip OCR (`POST /api/extract-slip` via `@cf/mistralai/mistral-small-3.1-24b-instruct`)** so snapping or choosing a slip photo automatically verifies it is a genuine Demerit Slip, extracts all fields (single or multi-slip), and logs them to Cloudflare R2 & D1 with zero manual typing required.
- [x] Added **Adaptive Smartphone Slip Image Compression (`<82 KB` target, 95%–99% size reduction)** with EXIF/GPS stripping, pre-storage AI slip verification & deduplication (0 R2 bytes for duplicates or non-slip photos), and compressed all 7 existing R2 slip photos from `3.26 MB` down to `387.6 KB` (enabling **150,000+ slip photos** inside Cloudflare R2's $0/month 10 GB free tier).
- [x] Added **Real-Time AI Referee Monitor** (Cloudflare Workers AI `env.AI` + deterministic profanity/slur filter) that blocks offensive names/aliases and **auto-blurs + queues** flagged slip uploads for Site Admin (**Rick**) to review and override in the **Ref Booth (`/admin`)**.
- [x] Added **Self-Service Profile Editing ("My Locker")** with **4–8 digit Bar PINs**, frictionless post-claim editing of display name, email, phone, notification settings, tagline, and team badge, locked `/admin` behind `isAdminOrStaff`, and stripped all PII from public API responses.
- [x] Added **Email or 10-Digit Phone Requirement on Claim/Sign-Up**, **Returning User Email/Phone + PIN Sign-In**, and **Unclaimed-Only Claim List** (hiding already-claimed profiles from the claimable list).
- [x] Added **Claimed Profile & Admin-Only Nicknames (`My Bar Nicknames & Slip Aliases`)** with automatic slip stat merging so slips written with any linked nickname automatically merge their points and offenses into the correct profile.
- [x] Configured DNS-verified **`copperdemerits.com`** on Resend Free Tier (`referee@copperdemerits.com`) with **Opt-In 6-Digit Verified Email & Free Carrier SMS Gateway Notifications** capped at 25/day ($0 cost).
- [x] Added **Preset Jovial Bar Reactions**, **Unofficial Patron-Run Fan Site Disclaimer**, and **Complementary Local SEO (`index.html` JSON-LD `BarOrPub` attribution + dofollow backlink to `copperac.com`)**.

## Phase 10: Granular Notification Matrix, PIN Rate-Limiting Defense & Automated Happy Hour Docket (Completed — v1.6.9)
- [x] Zero-Leak Security Audit: Verified 0 API keys in git history or tracked repository files; all secrets encrypted in Cloudflare Worker environment variables.
- [x] Backend PIN Brute-Force Defense: Added rate-limiting table (`pin_failures`) on Cloudflare D1 with automatic 5-attempt/15-minute lockouts.
- [x] Strict Security Headers: Enforced `nosniff`, `DENY`, and `strict-origin-when-cross-origin` on all API responses.
- [x] Granular Opt-In Notification Triggers (Off by default): Independent 4-way selectors (`[Off] [Email] [Text] [Both]`) for 👑 Crown, 📉 Dethroned, 📋 New Citation, 📢 Ref Whistle, and 🍺 Friday Night Docket.
- [x] Automated Friday 5:00 PM EST Cron: Cloudflare Workers Cron trigger (`0 21 * * 5`) with Ref Booth preview trigger and safety caps.

## Phase 11: Front-Page Leaderboard Showcase & Clean Header UX (Completed — v1.6.10)
- [x] Showcased the Individual Leaderboard directly beneath the Penalty Box header, moving foul categories below player cards.
- [x] Renamed the slip upload button to "Add Your Demerit" with camera icon.
- [x] Streamlined header layout: purged "A sports bar. Not a gym." and "Official bar demerit jumbotron" taglines.
- [x] Removed "Actual Copper AC backbar" tag from Sarah's section.
- [x] Replaced "Oct 17 Game Night" with production period options: All-Time, This Month, This Week, Today, and Custom Dates.

## Phase 12: Prominent Progressive Web App (PWA) Onboarding & Installation Flow (Completed — v1.6.11)
- [x] Prominently display install action across mobile and desktop for all uninstalled patrons (`!isStandalone`).
- [x] Added animated glowing `[Install App]` action in top navigation bar.
- [x] Added dismissible top callout banner with 3-day local storage suppression cooldown.
- [x] Added universal cross-platform PWA installation guide modal (iOS Safari, Android Chrome, Desktop).
- [x] Integrated Chromium native `beforeinstallprompt` and `appinstalled` lifecycle events.

## Phase 13: Pure Leaderboard Ticker & Backbar Easy Share QR Code Experience (Completed — v1.6.12)
- [x] Purged all venue taglines and external cloud references from top scrolling ticker.
- [x] Dynamically compute pure leaderboard ticker updates: leaders, podium, verified demerit points, referee convictions, and recent citations.
- [x] Built client-side offline QR code generator (`/share`) powered by `qrcode` with target switching (`/`, `/submit`, `/docket`).
- [x] Integrated 1-tap Native Web Share, Copy Link, and Save PNG for flyers and social media.
- [x] Implemented printable Tabletop Placard / Backbar Card with `@media print` layout.
- [x] Ubiquitous discoverability: top header `[Share QR]`, desktop/mobile nav (`grid-cols-5`), Scoreboard jumbotron, and footer.

## Phase 14: Header Action Layout Optimization & Cloudflare Copy Elimination (Completed — v1.6.13)
- [x] Replaced header install button with prominent glowing `[Share QR]` button.
- [x] Dedicated top dismissible callout banner as the single clear PWA installation onboarding channel.
- [x] Streamlined desktop header navigation and maintained 5-button mobile bottom bar.
- [x] Completely eliminated Cloudflare references from all public and admin-facing copy.

## Phase 15: iPhone Safe-Zone Header Login Button & Font Legibility Overhaul (Completed — v1.6.14)
- [x] Added CSS safe-area insets (`env(safe-area-inset-top)`, `env(safe-area-inset-right)`, `env(safe-area-inset-left)`) to header container to protect against iPhone notch, Dynamic Island, and status bar touch collision.
- [x] Expanded upper login button and header buttons to Apple HIG 44x44pt minimum touch target standards with `touch-manipulation` and tactile active feedback.
- [x] Replaced narrow condensed headline typography with high-contrast, universally recognizable Apple system / Inter sans-serif typography (`font-sans font-black text-xs sm:text-sm`).
- [x] Enhanced `ClaimProfileModal.tsx` and mobile bottom bar with safe-area bottom padding and 44pt+ touch targets.

## Phase 16: Universal Profile Display Name Prioritization & Slip Attribution Rule (Completed — v1.6.15)
- [x] Standardized all application features to prioritize the patron's chosen profile display name (`patronDisplayName`) over the handwritten slip form text (`raw_student`) whenever a profile exists.
- [x] Updated `PhysicalSlipCard.tsx` to render the profile display name as the primary student name with a secondary `Slip: "${raw_student}"` note.
- [x] Standardized image alt text, card headers, and duplicate messages across `DocketPage.tsx`, `LeaderboardPage.tsx`, `SubmitSlipPage.tsx`, and `DemeritsContext.tsx`.
- [x] Dynamically computed Referee Sarah's sustained citation conviction rate in `Navbar.tsx`.
- [x] Fixed slip attribution for Kristine Boley in live Cloudflare D1 and purged phantom "Josh" member.

## Phase 17: Instant Quick QR Modal & Backbar QR Visibility (Completed — v1.6.16)
- [x] Integrated instant 1-tap Quick QR Modal into header button (`src/components/Navbar.tsx`) with in-memory QR code generation, 1-tap Text/Share sheet, and 1-tap Copy Link.
- [x] Fixed mobile header button label visibility by eliminating non-standard Tailwind breakpoint classes and rendering responsive, high-contrast labels (`[QR Code]` on mobile, `[Share QR]` on desktop).
- [x] Added `Share QR` item to desktop navigation bar.
- [x] Provided instant link to printable tabletop placards and downloadable flyer templates at `/share`.

## Phase 18: Mobile Accessibility & Friendly UX Overhaul (Completed — v1.6.17)
- [x] Prevented iOS Safari auto-zoom by enforcing `text-base sm:text-sm` / `text-base sm:text-xs` (>= 16px) across all inputs, selects, and textareas across all pages and modals.
- [x] Enforced Apple HIG 44×44px minimum touch targets across buttons, filters, date pickers, thumbnails, and modal actions.
- [x] Added global `touch-action: manipulation` across all buttons, inputs, and links to eliminate 300ms mobile tap delay.
- [x] Added tactile depression feedback (`active:scale-95`) across primary interactive elements and navigation pills.
- [x] Re-architected Hero Jumbotron on `LeaderboardPage` into a mobile-first responsive 2×2 grid with full 48px touch CTAs.
- [x] Upgraded secondary text contrast to `#D6C7B8` / `#E8B888` / `#DFC15E` for WCAG AA/AAA compliance.
- [x] Added global `:focus-visible` golden ring indicators and `aria-label` accessibility attributes.
- [x] Added friendly jovial bar copy and empty-state filter reset button.
- [x] Pushed all updates to both `dev` and `main` branches.

## Phase 19: Ref Booth Gating & Role Separation (Completed — v1.6.18)
- [x] Gated "Ref Booth" navigation link in desktop header to authenticated admins and staff (`isAdminOrStaff`).
- [x] Gated "Ref Booth" navigation link in mobile bottom navigation bar to authenticated admins and staff (`isAdminOrStaff`).
- [x] Dynamically switched mobile bottom navigation grid between `grid-cols-4` (public) and `grid-cols-5` (admin) for balanced touch targets.
- [x] Gated pending review alerts on the animated backbar ticker to authenticated staff/admins only.
- [x] Added direct "Ref Booth" navigation link in signed-in active session banner (`ClaimProfileModal.tsx`).
- [x] Added high-contrast "Return to Scoreboard" exit button on `/admin` access-denied lock screen.
- [x] Guarded auto-blurred slip post-submission routing to only redirect to `/admin` if signed in as admin/staff, otherwise gracefully navigating to `/docket`.
- [x] Maintained strict zero Netlify production deployments.

## Phase 20: Profile Merging & Slip Mistake Correction Engine (Completed — v1.6.19)
- [x] Unified Ziggie and David Lee in live Cloudflare D1 (`copper-demerits-db`): consolidated all 4 citations under single claimed account (`bd28ef26-f7c7-4eaf-96c1-f621ba3a7feb`), mapped both "david lee" and "ziggie" as slip aliases, and purged duplicate unclaimed roster entry.
- [x] Corrected slip `0d181001-765f-4314-ba70-e4a8e7cc0495` from OCR misread "Pulling a Deb Taco" to authentic bar infraction "Pulling a Deb Jarvis".
- [x] Implemented backend endpoint `POST /api/profiles/merge` in Cloudflare Worker (`cloudflare/worker.js`) supporting Referee Ref Booth merging and patron self-service merging (with PIN verification).
- [x] Enhanced backend endpoint `PATCH /api/demerits/:id` in Cloudflare Worker to support correcting raw student name, victim attribution, infractions, demerit items, points, date, and time with bar rule content moderation and RBAC.
- [x] Added self-service "Merge Profiles / Absorb Unclaimed Name" manager inside "My Locker" (`src/components/ClaimProfileModal.tsx`).
- [x] Added authoritative "Referee Roster & Profile Merger" tool inside Ref Booth (`src/pages/AdminPage.tsx`).
- [x] Built accessible `CorrectSlipMistakeModal` (`src/components/CorrectSlipMistakeModal.tsx`) with slip photo evidence thumbnail, preset bar foul pills, and rule validation.
- [x] Added "Correct Mistake" action button and correction audit trail badge to `SlipModalViewer.tsx` and Ref Booth slip cards.
- [x] Updated Vision OCR and Referee Monitor prompts in `cloudflare/worker.js` to distinguish lighthearted bar banter/gestures (giving the finger / flipping off bartender, pulling a Deb Jarvis, lingering/bickering) from inappropriate content.
- [x] Deployed Cloudflare Worker (`v1.6.19`) with version ID `770805e5-5b1c-4b05-9e0c-2d28015d56d9` to `api.copperdemerits.com`.
- [x] Verified zero Netlify production deployment.

## Phase 25: Universal Infraction Masking & Single Database Integrity (Completed — v1.6.26)
- [x] Eliminated unmasked infraction description leaks on Top 3 Leaderboard Jumbotron cards and Docket penalty badges.
- [x] Verified single authoritative Cloudflare D1 database (`copper-demerits-db`) and R2 bucket (`copper-demerits-slips`) powering all leaderboard, docket, and referee surfaces identically.
- [x] Upgraded `maskSensitiveInfraction` to cover all grammatical tenses and plurals.
- [x] Masked original offenses evidence label in `CorrectSlipMistakeModal`.
- [x] Documented user changelog and updated PWA version indicator to `v1.6.26`.


## Phase 26: First-Time Onboarding, Multi-Slip Cropping, Scan-Time Defaults & Instant Wall Pinning (Completed — v1.6.27 – v1.6.30)
- [x] Flexible Sign-In by Name/Nickname/Phone/Email, Self-Service PIN Reset (`POST /api/reset-pin`), and Referee 1-Tap PIN Reset & Unlock (`POST /api/admin/reset-pin`).
- [x] Prominent Single vs. Multi-Slip / Batch Scanner UI across `/submit` and `/admin` with per-slip quadrant cropping and R2 upload.
- [x] Scan-time default (`America/Detroit` / local `HH:MM` or latest time on the slip's authoritative date) when `Time:` is blank on physical slips, plus future-date OCR clamping and instant Wall of Slips (`/docket`) confirmation banner.

## Phase 27: Collapsed-by-Default Summarized Leaderboard & Expandable Slips / Stats (Completed — v1.6.35)
- [x] Collapsed-by-default homepage Ring of Honor leaderboard cards providing a compact, clean overview of standings and points.
- [x] 1-tap expandable card controls (`Show X Slips & Foul Details ▾` / `Hide Slips & Extra Stats ▴`) and clickable header cards revealing itemized Michigan sports penalty badges, handwritten quotes, and physical slip photo evidence strips.
- [x] Master `Expand All Slips (N)` / `Collapse All Slips (N)` toggle button in the `INDIVIDUAL LEADERBOARD` header with live view indicator.

