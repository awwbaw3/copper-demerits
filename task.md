# Task Tracker — Copper Demerits (`copperdemerits.com`)

## Active Sprint — v1.6.36 (Authoritative "Number of Demerits" OCR Count)
- [x] Diagnose Natalie's `2026-11-29` 2-point slip in Cloudflare D1 (`727fb4fc-ffd2-4bd3-b903-bd61edd466e9`)
- [x] Repair Natalie's slip in D1 to `demerit_count = 1` with merged description
- [x] Update `sanitizeExtractedSlips` and `extractSlipsFromImageWithAI` prompt in `cloudflare/worker.js` so `demerit_count` is authoritative
- [x] Bump project version to `v1.6.36` across `package.json`, `cloudflare/worker.js`, `src/pages/AboutPage.tsx`, and update docs
- [x] Pass `npm run lint`, `npm run build`, and deploy Cloudflare Worker

### v1.6.35 (Collapsed-by-Default Summarized Leaderboard & Expandable Slips / Stats)
- [x] Refactor `src/pages/LeaderboardPage.tsx` so all patron cards default to collapsed state (`expandedPatrons` state)
- [x] Build summarized card layout displaying sports podium rank, patron name, tagline, glowing demerit count, Copper Mule Mug meter, and quick summary metrics
- [x] Add interactive per-card expand/collapse toggles (`Show X Slips & Foul Details ▾` / `Hide Slips & Extra Stats ▴`)
- [x] Make top summary card header clickable to expand/collapse while stopping propagation on claim profile and sign-in buttons
- [x] Add master `Expand All Slips (N)` / `Collapse All Slips (N)` toggle button in the `INDIVIDUAL LEADERBOARD` header
- [x] Display view mode status indicator (`Summarized View (Default)` vs. `X of Y Cards Expanded`)
- [x] Bump project version to `v1.6.35` across `package.json`, `src/App.tsx`, `src/pages/AboutPage.tsx`, `cloudflare/worker.js`, and update documentation
- [x] Pass `npm run lint` and `npm run build`

### v1.6.34 (Isolated 1-Page Physical Tabletop Placard & Backbar Tent Card Print Layout)
- [x] Add global `@media print` rules in `src/index.css` hiding `header`, `nav`, `footer`, `aside`, and `.print:hidden`
- [x] Add `@page { size: portrait; margin: 0.4in; }` and page-break isolation for `#printable-qr-sign`
- [x] Add explicit `print:hidden` on `src/components/Navbar.tsx` (`<header>` and mobile bottom `<nav>`) and `src/App.tsx` (`<footer>`)
- [x] Refactor `src/pages/SharePage.tsx` container and card so `#printable-qr-sign` prints as a centered, clean 1-page table tent card
- [x] Update footer version badge in `src/App.tsx` to `v1.6.34`
- [x] Pass `npm run lint` and `npm run build`, and deploy to Netlify production

### v1.6.33 (Dynamic Sports Rank Calculation & True Co-Leader Tie Detection)
- [x] Audit `src/pages/LeaderboardPage.tsx` and identify hardcoded `rankIcon: '🚨 CO-#1 LEADER'` on Burtis
- [x] Implement dynamic `getPatronRankInfo` with sports tie detection (`firstIndex + 1` with `tieCount > 1`)
- [x] Update `getPlayerCardTheme` to award `👑 #1 LEADER` (or `👑 CO-#1 LEADER` if tied), podium tiers (`🥈 T-#2`, `🥉 T-#3`), and `#N / T-#N IN THE BOX`
- [x] Remove hardcoded `Site Administrator & Ring of Honor Co-Leader` in `src/components/ClaimProfileModal.tsx`
- [x] Bind Sarah's Referee stats box dynamically to `periodSlips.length` and `totalPeriodPoints`
- [x] Pass `npm run lint` and `npm run build`, and deploy to Netlify production

### v1.6.32 (Relaxed, Readable Top Scoreboard Ticker Speed & Larger Typography)
- [x] Replace fixed `34s` `.animate-ticker` duration in `src/index.css` with dynamic `var(--ticker-duration, 120s)` and `:active` touch-pause support
- [x] Cap ticker slip highlights to the 12 most recent slips (`approvedSlips.slice(0, 12)`) and compute `tickerDurationSeconds = Math.max(115, tickerItems.length * 9)` in `src/components/Navbar.tsx`
- [x] Enlarge ticker banner height (`py-2 sm:py-2.5`) and typography (`text-sm sm:text-[15px] font-extrabold text-[#F5F2EB]`) in `src/components/Navbar.tsx`
- [x] Bump version to `v1.6.32`, pass `npm run lint` and `npm run build`, and deploy Cloudflare Worker + Netlify production

### v1.6.31 (Logged-In Patron Default Attribution & 1-Tap Self vs. Other Slip Confirmation)
- [x] Default `createDefaultDraft` and initial `slipDrafts` on `src/pages/SubmitSlipPage.tsx` to `currentMember.display_name` when signed in
- [x] Add upfront `[🙋‍♂️ Scanning For Myself (${currentMember.display_name})]` vs. `[👥 Scanning For Someone Else / Table]` toggle inside the Verified Bar Pass banner on `/submit`
- [x] Add 1-tap `pendingRecipientConfirm` card when a logged-in user scans a single slip and AI Vision reads a different name on the slip (`Yes — Log For Me` vs. `No — Log For "[Name on Slip]"`)
- [x] Bump version to `v1.6.31`, pass `npm run lint` and `npm run build`, and deploy Cloudflare Worker + Netlify production

### v1.6.30 (Scan-Time Default for Blank Slip Times, Future-Date OCR Guard & Instant Wall Pinning)
- [x] Verify Burtis's newly scanned slip in live Cloudflare D1 (`copper-demerits-db`), remove sideways duplicate (`19876c85-e9af-4b5f-86f6-591d1194cf7b`), and update upright scan (`4eef8600-e68e-431f-bbad-3a3c33da1260`) to `"Sass-ing the Boss Lady"` (`17:47`)
- [x] Fix future-dated OCR misreads on Bill's slips (`2026-11-26` and `2026-11-12` -> `2026-11-01`) and update all November 1 blank-time slips to their actual scan times
- [x] Default blank `Time:` fields to the exact scan time (or latest time on the slip's authoritative date + 1 min) in `cloudflare/worker.js`, `src/lib/moderation.ts`, `src/pages/SubmitSlipPage.tsx`, and `src/context/DemeritsContext.tsx`
- [x] Add future-date OCR sanity guard in `normalizeExtractedDate` (`cloudflare/worker.js`) and `submitDemeritSlip` (`src/context/DemeritsContext.tsx`)
- [x] Add `justLogged` confirmation banner, `NEW • JUST SCANNED` badge, and `Slip Date & Time` vs. `Just Scanned` sort toggle on `src/pages/DocketPage.tsx`
- [x] Bump version to `v1.6.30`, pass `npm run lint` and `npm run build`, and deploy Cloudflare Worker + Netlify production

### v1.6.29 (Multi-Slip Individual Ticket Cropping, Quadrant Fallback & Live 4-Slip Fix)
- [x] Inspect live 4-slip upload (`76bb65b1254226a781b6b3d9.jpg`) in Cloudflare D1 & R2
- [x] Crop all 4 individual slips (`76bb65b1254226a781b6b3d9_slip_1.jpg`..`_slip_4.jpg`) and upload to Cloudflare R2
- [x] Update the 4 D1 rows (`Ballz`, `Caitlyn`, `Beans`, `Ballz`) with their cropped `image_url`, `2026-11-01` date, staggered times, and corrected infraction text
- [x] Add `getFallbackMultiSlipCropBox` (`cloudflare/worker.js`) and `getFallbackClientCropBox` (`SubmitSlipPage.tsx`) so multi-slip photos always crop each individual ticket even if the Vision LLM returns a full-frame box
- [x] Fix `sanitizeAndDeduplicateSlips` (`src/context/DemeritsContext.tsx`) and stagger blank-time defaults (`cloudflare/worker.js`) so two slips for the same patron in one photo never collapse into one
- [x] Bump version to `v1.6.29`, pass `npm run lint` and `npm run build`, and deploy Cloudflare Worker + Netlify production

### v1.6.28 (Prominent Multi-Slip & Batch Photo Scanner UI)
- [x] Surface prominent `Single Slip Photo` vs. `Multi-Slip / Batch (2–4 Slips)` toggle and upfront slip count selector on `src/pages/SubmitSlipPage.tsx`
- [x] Add 3rd `Multi-Slip / Batch Upload` capture card and support `?mode=multi` URL query param on `/submit`
- [x] Enable multi-file gallery selection (`multiple`) for batch-processing multiple separate slip photos in one go
- [x] Add `cropNormalizedRegionFromDataUrl` and `skipPortraitAutoRotate` in `src/lib/imageAutoCrop.ts` so multi-slip photos crop each individual ticket (`image_url`) while preserving the full photo (`source_image_url`)
- [x] Pass `expectedSlipCount` from `extractSlipsFromPhotoAI` (`src/lib/moderation.ts`) to `POST /api/extract-slip` (`cloudflare/worker.js`)
- [x] Add `Multi-Slip / Batch Scanner` header button and quick-launch banner in `src/pages/AdminPage.tsx`
- [x] Bump version to `v1.6.28` across `package.json`, `Navbar.tsx`, `AboutPage.tsx`, and `cloudflare/worker.js`
- [x] Pass `npm run lint` and `npm run build` with 0 errors and deploy Cloudflare Worker + Netlify production

### v1.6.27 (First-Time Demerit Onboarding, PIN Reset & False Duplicate Slip Fix)
- [x] Unlock Thomas Lopez (`Beans`, `c01a25a2-15ba-4621-a0ae-d79aebf7b5ea`) in live Cloudflare D1 (`DELETE FROM pin_failures`) and map aliases (`thomas lopez`, `thomas`, `tom lopez`, `beans`)
- [x] Upgrade `POST /api/claim-profile` (`findMemberByFlexibleIdentifier`) to support Sign-In via Display Name, Bar Nickname/Alias, 10-Digit Phone, or Email + PIN
- [x] Auto-redirect unclaimed profiles entered on the Sign In tab directly to Claim mode with the member pre-selected
- [x] Add `POST /api/reset-pin` (Self-Service PIN Reset via phone/last-4 or email verification) and `POST /api/admin/reset-pin` (Referee/Admin 1-tap PIN Reset & Account Unlock)
- [x] Add `Referee PIN Reset & Account Unlock` tool in `src/pages/AdminPage.tsx`
- [x] Remove false `"86% possible duplicate"` perceptual dHash block on Cherry Printers blank form templates in `src/lib/imageDedup.ts` and `cloudflare/worker.js`
- [x] Add 1-tap `[Log It Anyway — This Is a New Ticket]` override button in `src/pages/SubmitSlipPage.tsx`
- [x] Bump version to `v1.6.27` across `package.json`, `Navbar.tsx`, `AboutPage.tsx`, and `cloudflare/worker.js`
- [x] Pass `npm run lint` and `npm run build` with 0 errors and deploy Cloudflare Worker + Netlify production

### v1.6.26 (Universal Infraction Masking Across Leaderboard Podium & Docket)
- [x] Investigate why "fingering" was appearing on leaderboard when unauthenticated
- [x] Clarify single database architecture (Cloudflare D1 copper-demerits-db) to user
- [x] Fix unmasked `item.description` on Leaderboard Top 3 Podium cards in `src/pages/LeaderboardPage.tsx`
- [x] Fix unmasked `item.description` on Docket itemized cards in `src/pages/DocketPage.tsx`
- [x] Fix unmasked offenses preview in `src/components/CorrectSlipMistakeModal.tsx`
- [x] Enhance `maskSensitiveInfraction` regex to handle all grammatical tenses and plurals in `src/lib/moderation.ts`
- [x] Version bump to v1.6.26 across `package.json`, `App.tsx`, `Navbar.tsx`, `AboutPage.tsx`, and `cloudflare/worker.js`
- [x] Pass all lint and build checks (`npm run lint`, `npm run build`)
- [ ] Commit and push to both `dev` and `main` per user rules

### v1.6.25 (Historical Slip Orientation Normalization & Countertop Cropping)
- [x] Audited all 11 slips in Cloudflare D1 and R2
- [x] Rotated Kristi (Oct 18) and Ziggie (Oct 22) sideways portrait slips 270° to upright landscape
- [x] Cropped countertop margins on 4 legacy receipts
- [x] Uploaded 6 optimized assets to Cloudflare R2 and updated live D1 database records

### v1.6.24 (Receipt Auto-Crop, Auto-Rotate & 4-Layer Duplicate Prevention Engine)
- [x] Investigate duplicate slip upload for Rick and why uploaded photos were not cropped or rotated
- [x] Delete duplicate slip row (`78b68933-9c65-48cf-83ba-567d13471bd0`) from Cloudflare D1 (`copper-demerits-db`)
- [x] Re-architect paper boundary detection with row/column density histograms and neutral chroma profiling in `src/lib/imageAutoCrop.ts`
- [x] Implement orientation detection for sideways portrait phone captures with automatic 270° upright rotation
- [x] Verify upright rotation delivers 100% accurate AI OCR handwriting extraction via Gemini / Workers AI
- [x] Upgrade perceptual dHash similarity matching and fuzzy infraction token matching in `src/lib/imageDedup.ts`
- [x] Add pre-storage citation duplicate check in `handleFileChange` on `src/pages/SubmitSlipPage.tsx` to block R2 uploads and duplicate submissions
- [x] Add pre-submission duplicate validation in `handleSubmit` on `src/pages/SubmitSlipPage.tsx`
- [x] Implement 3-layer server-side duplicate prevention in Cloudflare Worker `POST /api/demerits` returning `HTTP 409 Conflict`
- [x] Deploy updated Cloudflare Worker to `api.copperdemerits.com` (Version `29a6322f-5dbc-4f0d-ae48-bece3f950332`)
- [x] Update documentation across `CHANGELOG.md`, `docs/implementation-history.md`, `task.md`, and `docs/roadmap.md`
- [x] Bump version to `v1.6.24` across `package.json`, `App.tsx`, `Navbar.tsx`, and `AboutPage.tsx`
- [x] Pass all lint and build checks (`npm run lint`, `npm run build`)
- [ ] Commit and push to both `dev` and `main` per user rules

## Completed Sprints
### v1.6.23 (Mobile Header Viewport & Horizontal Overflow Hardening)
- [x] Enforce `overflow-x: hidden`, `max-width: 100vw`, and `width: 100%` on `html, body` in `src/index.css`
- [x] Add `w-full max-w-full overflow-x-hidden` to root container in `src/App.tsx`
- [x] Add `overflow-x-clip` and `w-full max-w-full` to `<header>` in `src/components/Navbar.tsx`
- [x] Apply CSS compositor paint containment (`contain: paint`) to the animated ticker wrapper
- [x] Make Backbar QR Code button icon-only on small displays (`< 640px`), saving 46px
- [x] Shorten unauthenticated locker button on mobile to `"Sign In"` (saving 50px)
- [x] Add safe text truncation (`min-w-0` and `truncate`) to brand title and points badge
- [x] Pass `npm run lint` and `npm run build` with zero errors
- [x] Merge and push to both `dev` and `main`

### v1.6.22 (Word-Targeted Slip Blur & Dynamic Symbol Masking)
- [x] Implement word-targeted frosted-glass blur patch over "Fingering" on physical slip photo in `src/components/SlipModalViewer.tsx`
- [x] Stamp frosted-glass patch with discreet `[🦓 REF BLUR]` tag while keeping patron name, date, signature, and other cited fouls crisp and legible
- [x] Add dynamic symbol masking utility `maskSensitiveInfraction(text, isRevealed)` in `src/lib/moderation.ts`
- [x] Apply dynamic symbol masking ("F***ering the bartender") across `PhysicalSlipCard.tsx`, `Navbar.tsx` (top ticker), `LeaderboardPage.tsx`, `AdminPage.tsx`, and `SlipModalViewer.tsx`
- [x] Provide 1-tap `[👁️ Reveal Slip]` toggle in modal viewer for claimed patrons logged in with PIN and official Referees
- [x] Provide `[🔒 Log In to Reveal]` prompt for unauthenticated visitors
- [x] Preserve 100% document integrity: high-res raw scans in R2 remain completely untouched
- [x] Added `blur_regions` column in Cloudflare D1 `demerits` table
- [x] Updated Ziggie's record (`ab378631-2ba0-4bb6-9e67-9e4315b50a37`) to `is_blurred = 1` with targeted coordinate bounding box
- [x] Deployed updated Cloudflare Worker version `3c58d588-b896-41f5-af09-b080776bf472` to `api.copperdemerits.com`
### v1.6.21 (Slip Auto-Crop, Auto-Rotate & Orientation Engine)
- [x] Investigate and diagnose why "Fingering the bartender" was not detected in Ziggie's newest slip (`ab378631-2ba0-4bb6-9e67-9e4315b50a37`)
- [x] Build automated slip cropping and boundary isolation engine (`src/lib/imageAutoCrop.ts`) isolating paper slips from dark bar counters
- [x] Implement automated slip upright orientation detection and 90° rotation in `fingerprintImageFile` (`src/lib/imageDedup.ts`)
- [x] Add interactive 1-tap `[Rotate 90°]` and `[Rotate -90°]` controls on `src/pages/SubmitSlipPage.tsx` with auto-crop/rotate indicators
- [x] Add interactive in-place viewer rotation button in `src/components/SlipModalViewer.tsx` for all historical slip viewings
- [x] Enhance AI Vision OCR worker prompt to detect slip orientation and bounding boxes, returning `rotation_needed` and `crop_box`
- [x] Deploy updated Cloudflare Worker version `b58fdd9a-5da2-4669-9d4d-20e0eb4c76d9` to `api.copperdemerits.com`
- [x] Crop and rotate Ziggie's slip photo upright, upload to Cloudflare R2 (`e8f1897461da81475adc2e96_upright.jpg`), and correct D1 record to infraction `"Fingering the bartender"`
### v1.6.20 (Demerit Correction Auth Gating & User-Oriented About / PWA Help Hub)
- [x] Gated demerit editing (`PATCH /api/demerits/:id`) strictly to authenticated claimed patrons (for their own citations only) and Referees in Ref Booth
- [x] Prevented patrons from reassigning citations to other members or altering review/blur status
- [x] Restricted `DELETE /api/demerits/:id` strictly to authenticated Referees in the Ref Booth
- [x] Created comprehensive interactive About Page (`src/pages/AboutPage.tsx` at `/about`) with PWA Guide, user changelog, and authentic bar lore
- [x] Created contextual PWA tooltips (`src/components/PwaTooltip.tsx`) highlighting offline caching, camera drops, and PIN locker security
- [x] Added subtle, discreet docket-styled `v1.6.20` version pill in header and footer linking to `/about`

### v1.6.19 (Profile Merging & Rule-Abiding Slip Mistake Correction)
- [x] Merge Ziggie and David Lee in live Cloudflare D1 (`copper-demerits-db`): unified all 4 citations under single claimed account (`bd28ef26-f7c7-4eaf-96c1-f621ba3a7feb`), mapped both "david lee" and "ziggie" as slip aliases, and purged duplicate unclaimed roster entry
- [x] Correct slip `0d181001-765f-4314-ba70-e4a8e7cc0495` from OCR misread "Pulling a Deb Taco" to authentic bar infraction "Pulling a Deb Jarvis"
- [x] Implement backend endpoint `POST /api/profiles/merge` in Cloudflare Worker (`cloudflare/worker.js`) supporting both Referee Ref Booth merging and patron self-service merging (with PIN verification)
- [x] Enhance backend endpoint `PATCH /api/demerits/:id` in Cloudflare Worker to support correcting raw student name, victim attribution, infractions, demerit items, points, date, and time with bar rule content moderation and RBAC
- [x] Add self-service "Merge Profiles / Absorb Unclaimed Name" manager inside "My Locker" (`src/components/ClaimProfileModal.tsx`)
- [x] Add authoritative "Referee Roster & Profile Merger" tool inside Ref Booth (`src/pages/AdminPage.tsx`)
- [x] Build accessible `CorrectSlipMistakeModal` (`src/components/CorrectSlipMistakeModal.tsx`) with slip photo evidence thumbnail, preset bar foul pills, and rule validation
- [x] Add "Correct Mistake" action button and correction audit trail badge to `SlipModalViewer.tsx` and Ref Booth slip cards
- [x] Update Vision OCR and Referee Monitor prompts in `cloudflare/worker.js` to distinguish lighthearted bar banter/gestures (giving the finger / flipping off bartender, pulling a Deb Jarvis, lingering/bickering) from inappropriate content
- [x] Deploy Cloudflare Worker (`v1.6.19`) with version ID `770805e5-5b1c-4b05-9e0c-2d28015d56d9` to `api.copperdemerits.com`
- [x] Pass `npm run lint` and `npm run build` with zero errors
- [x] Honor user directive: Do NOT publish to Netlify production

## Completed Sprints
### v1.6.18 (Ref Booth Gating & Role Separation)
- [x] Gate "Ref Booth" navigation link in desktop header to authenticated admins/staff (`isAdminOrStaff`)
- [x] Gate "Ref Booth" navigation link in mobile bottom nav to authenticated admins/staff (`isAdminOrStaff`)
- [x] Dynamically switch mobile navigation grid between `grid-cols-4` (public) and `grid-cols-5` (admin)
- [x] Gate Ref Booth pending review ticker alerts to authenticated admins/staff only
- [x] Add direct "Ref Booth" link button in signed-in active session banner (`ClaimProfileModal.tsx`)
- [x] Add "Return to Scoreboard" exit button on `/admin` access-denied lock screen
- [x] Guard auto-blurred slip post-submission routing to only redirect to `/admin` if signed in as admin/staff
- [x] Pass `npm run build` and `npm run lint` cleanly
- [x] Honor user directive: Do NOT publish to Netlify production

## Completed Sprints
### v1.6.17 (Mobile Accessibility & Friendly UX Overhaul)
- [x] Prevent iOS Safari auto-zoom by enforcing `text-base sm:text-sm` / `text-base sm:text-xs` (>= 16px) across all inputs and selects
- [x] Enforce Apple HIG 44×44px minimum touch targets across buttons, filters, date pickers, thumbnails, and modal actions
- [x] Add global `touch-action: manipulation` across all buttons, inputs, and links to eliminate 300ms mobile tap delay
- [x] Add tactile depression feedback (`active:scale-95`) across primary interactive elements and navigation pills
- [x] Re-architect Hero Jumbotron on `LeaderboardPage` into a mobile-first responsive 2×2 grid with full 48px touch CTAs
- [x] Upgrade secondary text contrast to `#D6C7B8` / `#E8B888` / `#DFC15E` for WCAG AA/AAA compliance
- [x] Add global `:focus-visible` golden ring indicators and `aria-label` accessibility attributes
- [x] Add friendly jovial bar copy and empty-state filter reset button
- [x] Pass `npm run build` and `npm run lint` cleanly
- [x] Verified zero Netlify deployment
- [x] Merge and push to both `dev` and `main`
### v1.6.16 (Instant Quick QR Modal & Backbar QR Visibility)
- [x] Integrate instant 1-tap Quick QR Modal into header `[QR Code]` / `[Share QR]` button (`src/components/Navbar.tsx`)
- [x] Fix mobile header button label visibility by replacing non-standard `xs:` Tailwind classes with responsive `<span className="sm:hidden font-extrabold">QR Code</span>`
- [x] Provide instant 1-tap "Text / Share" (`navigator.share`) and "Copy Link" within the Quick QR modal
- [x] Add link to dedicated tabletop placard and flyer print page (`/share`) directly within Quick QR modal
- [x] Add `Share QR` item to desktop navigation bar
- [x] Verified zero Netlify deployment
- [x] Pass `npm run build` and `npm run lint`
### v1.6.15 (Universal Profile Display Name Prioritization & Slip Attribution Rule)
- [x] Prioritize user's chosen profile display name (`patronDisplayName`) across all features over physical demerit slip text (`raw_student`) whenever a profile exists
- [x] Update `PhysicalSlipCard.tsx` to display `slip.patronDisplayName` as the primary student name with secondary `Slip: "${slip.raw_student}"` note
- [x] Standardize image alt tags and titles in `DocketPage.tsx` and `LeaderboardPage.tsx`
- [x] Update `SubmitSlipPage.tsx` summary cards and duplicate warnings to display profile display name
- [x] Compute Head Referee Sarah's sustained citation rate dynamically in `Navbar.tsx` (`5-for-5`, 100% conviction rate)
- [x] Standardize Ref Booth notifications in `cloudflare/worker.js`
- [x] Reassigned Kristine Boley's 2-demerit citation in live Cloudflare D1 and purged phantom "Josh" member
- [x] Honor user directive: Do NOT publish to Netlify production
### v1.6.14 (iPhone Safe-Zone Header Login Button & Font Legibility Overhaul)
- [x] Add CSS environment safe-area-inset padding to header (`pt-[env(safe-area-inset-top,0px)] pr-[env(safe-area-inset-right,0px)] pl-[env(safe-area-inset-left,0px)]`)
- [x] Expand upper login button to Apple HIG 44x44pt touch target (`min-h-[44px] px-3.5 py-2`)
- [x] Add `touch-manipulation` to eliminate mobile 300ms tap delay and `active:scale-95` tactile depression feedback
- [x] Replace condensed headline fonts (`font-athletic`) with highly recognizable Apple system / Inter typography (`font-sans font-black text-xs sm:text-sm tracking-tight`)
- [x] Upgrade contrast with high-visibility gold gradient pill styling for signed-out state and emerald badge for signed-in state
- [x] Apply safe area insets and 44pt touch targets to `ClaimProfileModal.tsx` and mobile bottom bar
- [x] Honor user directive: Do NOT publish to Netlify production

## Completed Sprints
### v1.6.13 (Header Share QR Prominence & Cloudflare Copy Purge)
- [x] Replace header action install button with prominent glowing `[Share QR]` button
- [x] Rely on dismissible backbar banner below header for PWA installation onboarding
- [x] Streamline desktop navigation (4 items) and retain 5-item mobile bottom nav
- [x] Remove Cloudflare reference from Ref Booth status badge (`src/pages/AdminPage.tsx`)
- [x] Verify 100% zero public-facing and admin-facing copies mention Cloudflare
- [x] Honor user directive: Do NOT publish to Netlify production

## Completed Sprints
### v1.6.12 (Pure Leaderboard Ticker & Backbar Easy Share QR Code Page)
- [x] Remove Cloudflare and venue branding ("Copper Athletic Club", "A sports bar. Not a gym.") from top ticker
- [x] Dynamically compute pure leaderboard ticker updates (leaders, podium, points, referee records, citations)
- [x] Create dedicated Backbar Easy Share QR Code page (`/share`, `src/pages/SharePage.tsx`)
- [x] Integrate client-side offline QR generator (`qrcode`) with destination switching (`/`, `/submit`, `/docket`)
- [x] Add 1-tap Native Web Share (`navigator.share`), Copy Link, and Save PNG
- [x] Add Tabletop Placard / Backbar Card print styling (`window.print()`)
- [x] Add ubiquitous navigation: top navbar `[Share QR]`, desktop/mobile nav (`grid-cols-5`), jumbotron `SHARE QR`, and footer
- [x] Honor user directive: Do NOT publish to Netlify production

## Completed Sprints
### v1.6.11 (Prominent PWA Installation Banner & Universal Guide)
- [x] Make PWA install action prominently visible across mobile and desktop for uninstalled patrons (`!isStandalone`)
- [x] Add animated glowing `[Install App]` CTA button in top navbar
- [x] Add dismissible top callout banner with 3-day local storage memory
- [x] Add cross-platform PWA installation guide modal (iOS Safari, Android Chrome, Desktop)
- [x] Merge all completed updates from `dev` into `main` and push to `origin/main`
- [x] Honor user directive: Do NOT publish to Netlify production

## Completed Sprints
### v1.6.10 (Individual Leaderboard Showcase, Clean Header & "Add Your Demerit" Action)
- [x] Showcase Individual Leaderboard (`RING OF HONOR STANDINGS`) immediately beneath the Penalty Box header
- [x] Move 5-team foul category banners below player cards so standings are front and center
- [x] Rename upload CTA button from `"DROP SLIP"` to **`"ADD YOUR DEMERIT"`**
- [x] Remove `"A SPORTS BAR. NOT A GYM. • MARSHALL, MI"` badge
- [x] Remove `"Official Bar Demerit Jumbotron · Lions · Red Wings · Pistons · Tigers · UM · MSU"` subtitle
- [x] Remove `"🦁 ACTUAL COPPER AC BACKBAR • MARSHALL, MI"` badge from Sarah's section
- [x] Modernize period filters: replaced `"Oct 17 Game Night"` with production options (`All-Time`, `This Month`, `This Week`, `Today`, `Custom Dates`)
- [x] Replace hardcoded `'OCT 17'` fallback timestamps with dynamic dates on physical slip thumbnail cards
- [x] Honor user directive: Do NOT publish to Netlify production

## Completed Sprints
### v1.6.9 (Granular Notification Channels, PIN Rate-Limiting & Security Audit)
- [x] Security Audit: Verified 0 API keys/secrets in git history; all secrets encrypted in Cloudflare Worker
- [x] Backend Security: Added PIN brute-force lockout (5 failed attempts in 15 min via D1 `pin_failures` table)
- [x] Backend Security: Added strict HTTP security headers (`nosniff`, `DENY`, `strict-origin-when-cross-origin`)
- [x] D1 Migration: Added `notification_preferences TEXT` to `members` table in `copper-demerits-db`
- [x] Notification Channels: Implemented independent 4-way selectors (`[Off] [Email] [Text] [Both]`) for 5 events:
  - 👑 Leaderboard Crown (#1 rank takeover)
  - 📉 Leaderboard Dethroned (#1 rank loss)
  - 📋 New Citation (Slip logged against patron or linked nickname)
  - 📢 Ref Whistle Override (Official review decision)
  - 🍺 Friday Night Docket (Weekly 5:00 PM EST happy hour digest)
- [x] My Locker UI: Added Granular Notification Matrix with inline email/carrier warnings and bulk toggles
- [x] Cloudflare Worker Cron: Added `0 21 * * 5` in `wrangler.toml` and `scheduled(event, env, ctx)` handler
- [x] Ref Booth Controls: Added "Send Test Friday Docket" button in `src/pages/AdminPage.tsx`
- [x] Verified live test: Dispatched preview email and SMS to Rick's profile via `noreply@copperdemerits.com`
- [x] Anti-Spam Safety: 15-min cooldown for ranks, 5-min for batch slips, site-wide safety cap of 25 messages/day
- [x] Honor user directive: Do NOT publish to Netlify production

## Completed Sprints
### v1.6.8 (copperdemerits.com Verified on Resend-Ninjas + noreply@ Live)
- [x] Verify `copperdemerits.com` directly inside `Resend-Ninjas` (`fe85e77d-54c0-4f74-bc7f-9dd968e94472`)
- [x] Clean Cloudflare DNS: removed stale Agency DKIM and conflicting manual MX/TXT records
- [x] Switch sender address to `Copper Demerits <noreply@copperdemerits.com>` with `reply_to: 'info@drit.ninja'`
- [x] Deploy Cloudflare Worker (`v1.6.8`) to `api.copperdemerits.com`
- [x] Verify live email & carrier SMS delivery from `noreply@copperdemerits.com` to Rick's profile
- [x] Honor user directive: Do NOT publish to Netlify production

## Completed Sprints
### v1.6.7 (Resend Agency Decoupling + drit.ninja Migration + Footer Branding)
- [x] Decouple completely from `Resend-Agency`: removed `copperdemerits.com` from Agency account
- [x] Migrate to `Resend-Ninjas`: verified `drit.ninja` domain, provisioned `copper-demerits-worker` API key, and updated Cloudflare Worker `RESEND_API_KEY` secret
- [x] Configure notification sender to `Copper Demerits <noreply@drit.ninja>` with `reply_to: 'info@drit.ninja'`
- [x] Add discreet link to `DR IT - The IT Ninjas` (`https://drit.ninja`) in the website footer
- [x] Remove all Cloudflare mentions from the public footer, navbar ticker, and user-facing claim status messages
- [x] Direct all website inquiries, comments, and complaints to `info@drit.ninja`
- [x] Test live email and carrier SMS notifications to Rick's profile (`albaughrick@gmail.com` and `2692749665@tmomail.net`) with verified delivery
- [x] Honor user directive: Do NOT publish to Netlify production
### v1.6.6 (Pre-Storage AI Slip Verification + Adaptive Smartphone Image Compression)
- [x] Purge `Matt Barnes` and negative aliases from Cloudflare D1, `cloudflare/worker.js`, `src/lib/defaultData.ts`, and UI placeholders
- [x] Add Zero-Touch AI Vision Slip OCR (`POST /api/extract-slip` via `@cf/mistralai/mistral-small-3.1-24b-instruct`)
- [x] Add Adaptive Smartphone Slip Image Compression (`<82 KB` target, 95%–99% size reduction)
- [x] Pre-storage AI Demerit Slip verification & deduplication (0 bytes uploaded for duplicates or non-slip photos)
- [x] Compact R2 blurred image uploads, and compress all 7 existing R2 slip images (`3.26 MB → 387.6 KB`)
- [x] Bind Cloudflare Workers AI (`env.AI`) + deterministic Referee Monitor (`src/lib/moderation.ts`)
- [x] Self-Service Profile Editor ("My Locker"), 4–8 digit Bar PINs, and lock `/admin` to Site Admin (`Rick`) & Staff (`Sarah`)
- [x] Require Email or Phone when claiming/creating, sign in with Email/Phone + PIN, hide claimed profiles from claim list
- [x] Enforce Claimed Profile & Admin-only RBAC on nicknames (`POST /api/aliases`, `DELETE /api/aliases/:id`)
- [x] Opt-In 6-Digit Verified Email & Carrier Email-to-SMS notifications with strict privacy (zero PII exposed)
- [x] Complementary Fan-Site Local SEO (`index.html` Schema.org JSON-LD attributing `BarOrPub` to `https://copperac.com`)
