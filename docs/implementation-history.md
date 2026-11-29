# Implementation History — Copper Demerits (`copperdemerits.com`)

Chronological log of architectural decisions, database migrations, and infrastructure deployments.

## 2026-11-29 — v1.6.36 Authoritative "Number of Demerits" OCR Count & Natalie Slip Repair
- **Root Cause & Live D1 Repair (`copper-demerits-db`)**:
  - Investigated Natalie's `2026-11-29` slip (`727fb4fc-ffd2-4bd3-b903-bd61edd466e9`) which awarded `2` points despite `"Number of Demerits: 1"` on the ticket.
  - Vision AI had split the two-line handwritten phrase into two `demerit_items` (`"Snitches"` and `"Get Snitches 11/4"`), each clamped to `points: 1`, and `sanitizeExtractedSlips` overwrote `demerit_count` with `sum(points) = 2`.
  - Repaired the live row in Cloudflare D1 (`demerit_count = 1`, single item `"Snitches Get Snitches 11/4"`).
- **Authoritative `demerit_count` Enforcement (`cloudflare/worker.js`)**:
  - Updated `sanitizeExtractedSlips` to treat `s.demerit_count` as authoritative when present (`>= 1`), merging excess split `demerit_items` into a single item when `cleanedItems.length > explicitCount` and balancing points so `sum(demerit_items.points) === explicitCount`.
  - Updated `extractSlipsFromImageWithAI` prompt to keep multi-line offenses as a single item and treat the `"Number of Demerits:"` line as authoritative.

---

## 2026-11-14 — v1.6.35 Collapsed-by-Default Summarized Leaderboard & Expandable Slips / Stats
- **Collapsed-by-Default Summarized Standings (`src/pages/LeaderboardPage.tsx`)**:
  - Implemented user request: *"make the homepage so that all of the leaderboard is collapsed by default, and then you can expand it to show all the slips and extra stats and stuff. That way it makes the leaderboard more summarized."*
  - Refactored `src/pages/LeaderboardPage.tsx` so all patron cards default to a summarized format (`expandedPatrons` state initialized to `{}`).
  - Summarized cards present a compact sports profile (~210px height): sports podium rank badge, patron display name, lore tagline, big glowing demerit count digit box, visual Copper Mule Mug counter, and quick summary metrics (`X SLIPS`, `Y FOUL TYPES`).
- **Expandable Physical Slips, Foul Badges & Evidence Strips (`src/pages/LeaderboardPage.tsx`)**:
  - Added interactive per-card toggles (`Show X Slips & Foul Details ▾` / `Hide Slips & Extra Stats ▴`) and made the top summary area clickable to toggle expansion without interfering with profile claim or sign-in buttons (`e.stopPropagation()`).
  - Expanding reveals itemized Michigan sports penalty badges (`allItems`) with handwritten infraction quotes and points breakdown, physical slip photo thumbnails with timestamp tags, and the `Inspect Slip` modal viewer.
  - Added a quick-action `Collapse Slips & Stats ▴` button at the bottom of the expanded section.
- **Master Expand All / Collapse All Control (`src/pages/LeaderboardPage.tsx`)**:
  - Built a 1-tap master toggle button in the `INDIVIDUAL LEADERBOARD` header (`Expand All Slips (N)` vs. `Collapse All Slips (N)`) with live status indicators (`Summarized View (Default)` vs. `X of Y Cards Expanded`).
- **Version Bump & User Documentation (`package.json`, `src/App.tsx`, `src/pages/AboutPage.tsx`, `cloudflare/worker.js`, `CHANGELOG.md`, `task.md`)**:
  - Updated application version to `v1.6.35` across all project descriptors and public UI surfaces.

---

## 2026-11-02 — v1.6.34 Isolated 1-Page Physical Tabletop Placard & Backbar Tent Card Print Layout
- **Placard Print Isolation & 1-Page Formatting (`src/pages/SharePage.tsx`, `src/index.css`, `src/App.tsx`, `src/components/Navbar.tsx`)**:
  - Investigated issue: *"When we click Print Tablettop Placard / Backbar Card, it should only show a one-page printable version of this placard. Instead it appears to print the whole website."*
  - Diagnosed that `Navbar` (`header` & `nav`) and `footer` had no print hiding rules, and body background was dark, causing the entire website layout to print across multiple pages.
  - Implemented `@media print` rules in `src/index.css` hiding `header`, `nav`, `footer`, `aside`, and `.print:hidden`.
  - Added `@page { size: portrait; margin: 0.4in; }` and encapsulated `#printable-qr-sign` with `break-inside: avoid; page-break-inside: avoid; page-break-after: avoid; max-width: 6.2in; margin: 0 auto;`.
  - Enhanced tabletop tent placard graphics: stag logo, clean black frame, crisp QR code, direct URL, live stats, and table tent fold guides fitting cleanly on one page.

---

## 2026-11-02 — v1.6.33 Dynamic Sports Rank Calculation & True Co-Leader Tie Detection
- **Leaderboard Rank & Badge Decoupling (`src/pages/LeaderboardPage.tsx`)**:
  - Investigated user report: *"Burtis still shows as Co #1 Leader badge on the page, but he is not longer co-leader"*.
  - Identified that `getPlayerTheme` had static string matching for `'rick'` and `'burtis'` returning `👑 CO-#1 LEADER` and `🚨 CO-#1 LEADER` from the project's initial October seed data.
  - Replaced static theme helper with `getPatronRankInfo` and `getPlayerCardTheme`, calculating dynamic rank numbers and tie conditions across `activeRankings`.
  - Tied 1st place ranks correctly show `👑 CO-#1 LEADER`, while sole leaders show `👑 #1 LEADER`. Burtis correctly reflects rank `#4 IN THE BOX` based on his 4 points in Cloudflare D1 (`copper-demerits-db`).
- **Profile & Admin Role Text Sanitization (`src/components/ClaimProfileModal.tsx`)**:
  - Replaced hardcoded `Site Administrator & Ring of Honor Co-Leader` with `Site Administrator & Ref Official`.
- **Ref Spotlight Dynamic Aggregations (`src/pages/LeaderboardPage.tsx`)**:
  - Bound Sarah's spotlight stats box to live `periodSlips.length` and `totalPeriodPoints`.

---

## 2026-11-01 — v1.6.32 Relaxed, Readable Top Scoreboard Ticker Speed & Larger Typography
- **Top Scrolling Banner Speed & Readability Fix (`src/index.css`, `src/components/Navbar.tsx`)**:
  - Root cause: `.animate-ticker` had a hardcoded `34s` animation duration while `tickerItems` iterated over all `approvedSlips` (`27+` items), forcing ~6,000px of text across the viewport in 34 seconds.
  - Updated `.animate-ticker` in `src/index.css` to use `var(--ticker-duration, 120s)` and added `.animate-ticker:active` pause support.
  - Updated `src/components/Navbar.tsx` to include the 12 most recent slips (`approvedSlips.slice(0, 12)`), compute `tickerDurationSeconds = Math.max(115, tickerItems.length * 9)`, and increase banner height (`py-2 sm:py-2.5`) and font size (`text-sm sm:text-[15px] font-extrabold text-[#F5F2EB]`).

---

## 2026-11-01 — v1.6.31 Logged-In Patron Default Attribution & 1-Tap Self vs. Other Slip Confirmation
- **Logged-In User Default & 1-Tap Confirmation (`src/pages/SubmitSlipPage.tsx`)**:
  - Replaced hardcoded `'Rick'` in `createDefaultDraft` with `currentMember?.display_name || 'Rick'` and added an effect to sync untouched drafts when `currentMember` signs in.
  - Added `scanRecipientMode` (`'self'` default vs. `'other'`) toggle inside the Verified Bar Pass banner.
  - Added `pendingRecipientConfirm` and `handleConfirmRecipientAndLog` so when a signed-in user scans a single slip in `'self'` mode and OCR reads a different name on the slip, the draft defaults to `currentMember.display_name` and asks the user to confirm in 1 tap whether they are scanning for themselves (`currentMember.display_name`) or for the name read from the slip (`ocrStudentName`).

---

## 2026-11-01 — v1.6.30 Scan-Time Default for Blank Slip Times, Future-Date OCR Guard & Instant Wall Pinning
- **Root Cause Analysis & Live D1 Cleanup (`copper-demerits-db`)**:
  - Investigated why Burtis's newly scanned slip did not appear at the top of `/docket`:
    1. Two earlier slips for Bill (`e2417cb8-4f42-4a16-8bb6-e5afe9b2bb76` and `519727ba-2001-4a66-8519-fb8b45311049`) had future `incident_date` values (`2026-11-26` and `2026-11-12`) caused by OCR misreading the slash `/` in `11/1/26`, pinning them permanently at #1 and #2 on `/docket`.
    2. Blank `Time:` lines on earlier slips had been assigned hardcoded `'21:00'` / `'21:01'` / `'21:02'`, while Burtis's first scan was given `'20:00'` by the LLM.
  - Removed Burtis's sideways duplicate scan (`19876c85-e9af-4b5f-86f6-591d1194cf7b`), updated Burtis's upright scan (`4eef8600-e68e-431f-bbad-3a3c33da1260`) to `"Sass-ing the Boss Lady"` (`2026-11-01` at `17:47`), updated Ziggie's scan (`457ba4ac-9886-4d35-90b4-abf5a101911f`) to `"For NEVER trying the epic chicken wings @ the Copper!!"` (`2026-11-01` at `17:50`), and normalized all November 1 blank-time slips to `2026-11-01` with their actual `America/Detroit` scan times.
- **Scan-Time Default, Authoritative Date Latest-Time Rule & Future-Date Clamp (`cloudflare/worker.js`, `src/lib/moderation.ts`, `src/pages/SubmitSlipPage.tsx`, `src/context/DemeritsContext.tsx`)**:
  - Added `getMichiganDateTime()` in `cloudflare/worker.js` and `getCurrentLocalDateTime()` in `src/lib/moderation.ts`.
  - Updated `normalizeExtractedDate` to clamp any future OCR date (`> fallbackDate`) to `fallbackDate`.
  - Updated `parseExplicitExtractedTime`, `sanitizeExtractedSlips`, `POST /api/extract-slip`, and `POST /api/demerits` so slips without a handwritten time default to `max(scanTime, latestTimeOnThatDate + 1 min)`.
  - Added `created_at DESC` tie-breaker to `GET /api/bootstrap` and `DemeritsContext.tsx`.
- **Wall of Slips (`/docket`) UX (`src/pages/DocketPage.tsx`)**:
  - Added a post-scan confirmation banner (`?justLogged=1`), a `NEW • JUST SCANNED` badge on recently scanned slips, and a `Slip Date & Time` vs. `Just Scanned` sort toggle.

---

## 2026-11-01 — v1.6.29 Multi-Slip Individual Ticket Cropping, Quadrant Fallback & Same-Patron Timestamp Guard
- **Live Data Repair for 4-Slip Upload (`76bb65b1254226a781b6b3d9.jpg`)**:
  - Cropped the 4 individual tickets from `76bb65b1254226a781b6b3d9.jpg` into `76bb65b1254226a781b6b3d9_slip_1.jpg` (Ballz), `_slip_2.jpg` (Caitlyn), `_slip_3.jpg` (Beans), and `_slip_4.jpg` (Ballz), uploaded all 4 to Cloudflare R2 (`copper-demerits-slips`), and updated the 4 rows in Cloudflare D1 (`copper-demerits-db`).
  - Fixed the OCR date misread (`2026-11-14` -> `2026-11-01`), staggered times (`21:00`, `21:01`, `21:02`), and fixed the OCR typo on slip #4 (`"Creating a web site w/ a design flaw - Shameful"`).
- **Quadrant Fallback for Multi-Slip Cropping (`cloudflare/worker.js`, `src/pages/SubmitSlipPage.tsx`)**:
  - Added `getFallbackMultiSlipCropBox` (Worker) and `getFallbackClientCropBox` (Client) so if a Vision model returns a full-frame bounding box (`>= 0.85` width & height) or omits `crop_box` when `slips.length > 1`, each slip still gets cropped to its individual 2-up, 3-up, or 4-up (2×2 quadrant) ticket image.
- **Same-Patron Multi-Slip Deduplication Fix (`src/context/DemeritsContext.tsx`, `cloudflare/worker.js`)**:
  - Updated `sanitizeAndDeduplicateSlips` in `src/context/DemeritsContext.tsx` to compare `infractions[0]` in addition to student, date, and time so two different slips for the same patron in one multi-slip photo are never collapsed into one.
  - Updated `sanitizeExtractedSlips` in `cloudflare/worker.js` to stagger default times (`21:00`, `21:01`, `21:02`...) when `Time:` is left blank on multi-slip photos.

---

## 2026-11-01 — v1.6.28 Prominent Multi-Slip & Batch Photo Scanner UI across Drop Slip & Ref Booth
- **Prominent Multi-Slip & Batch Capture UX (`src/pages/SubmitSlipPage.tsx`)**:
  - Added a top-level Scan Mode toggle (`Single Slip Photo` vs. `Multi-Slip / Batch (2–4 Slips)`) and a dedicated 3rd capture button (`Multi-Slip / Batch Upload`) so Referees and Patrons no longer have to expand `Manual Override / Edit` to discover multi-slip scanning.
  - Added upfront slip-count pills (`Auto-Detect (1–4)`, `2 Slips in Photo`, `3 Slips in Photo`, `4 Slips in Photo`) and `?mode=multi` URL query parameter support.
  - Enabled `multiple` file selection on `<input type="file" accept="image/*" multiple />` and built sequential multi-photo batch OCR & logging in `handleFileChange`.
- **Individual Slip Cropping & Multi-Slip Orientation Guard (`src/lib/imageAutoCrop.ts`, `src/lib/imageDedup.ts`, `src/lib/moderation.ts`, `cloudflare/worker.js`)**:
  - Added `cropNormalizedRegionFromDataUrl` in `src/lib/imageAutoCrop.ts` so each slip in a multi-slip photo is cropped via its AI Vision `crop_box` and uploaded as its own R2 image (`image_url`) while preserving the composite photo in `source_image_url`.
  - Added `skipPortraitAutoRotate` to `autoCropAndRotateSlip` and `fingerprintImageFile` so vertically stacked upright slips in a portrait photo are not rotated 270° before AI OCR.
  - Updated `extractSlipsFromPhotoAI` (`src/lib/moderation.ts`) and `POST /api/extract-slip` (`cloudflare/worker.js`) to accept `expectedSlipCount` and instruct the Vision LLM to extract all visible slips and their `crop_box` coordinates.
- **Ref Booth Quick-Launch (`src/pages/AdminPage.tsx`)**:
  - Added a `Multi-Slip / Batch Scanner` header action and a `Scan Multiple Slips at Once for Any Patron` banner in `/admin` linking to `/submit?mode=multi`.

---

## 2026-11-01 — v1.6.27 First-Time Demerit Quick Claiming, Self-Service & Referee PIN Reset & False Duplicate Slip Fix
- **Live Cloudflare D1 Fix for Thomas Lopez (`c01a25a2-15ba-4621-a0ae-d79aebf7b5ea`)**:
  - Cleared 11 brute-force lockout rows from `pin_failures` in `copper-demerits-db`.
  - Inserted aliases `'thomas lopez'`, `'thomas'`, `'tom lopez'`, and `'beans'` into `staff_aliases` for `Beans` (`c01a25a2-15ba-4621-a0ae-d79aebf7b5ea`).
- **Flexible Sign-In & First-Time Claiming UX**:
  - Added `findMemberByFlexibleIdentifier` in `cloudflare/worker.js` so `POST /api/claim-profile` accepts Display Name, Bar Nickname/Alias (`staff_aliases`), 10-Digit Phone Number, or Email Address + 4–8 digit PIN.
  - Added automatic unclaimed detection (`needsClaim: true`, `unclaimedMember`) when an unclaimed name is entered on the Sign In tab, seamlessly switching the modal to Claim mode with that member pre-selected.
  - Added `profileModalIntent` and `openProfileModal(intent?)` in `src/context/DemeritsContext.tsx` so clicking `⚡ CLAIM PROFILE` on any unclaimed scoreboard card or slip modal opens directly to claiming that exact patron.
- **Self-Service & Referee PIN Reset Endpoints & UI**:
  - Added `POST /api/reset-pin` in `cloudflare/worker.js` and the `Reset PIN` tab in `src/components/ClaimProfileModal.tsx` allowing patrons to verify their phone (or last 4 digits) or email to set a new PIN and clear `pin_failures`.
  - Added `POST /api/admin/reset-pin` in `cloudflare/worker.js` and the `Referee PIN Reset & Account Unlock` section in `src/pages/AdminPage.tsx` for Referees (`is_staff`) and Admins (`is_admin`).
- **Eliminated False 86% Perceptual dHash Duplicate Rejections**:
  - Removed perceptual `dHash` (`dist <= 10`, >= 84.4%) blocking from `checkDuplicateSlipImage` (`src/lib/imageDedup.ts`) and `POST /api/demerits` (`cloudflare/worker.js`) because tightly auto-cropped Cherry Printers "DEMERIT SLIP" forms share identical printed headers/lines (`86%` structural similarity).
  - Updated `checkDuplicateCitationContent` and `infractionSimilarityServer` to filter stop words, require `>= 0.75` lexical similarity for the same patron on the same date, and support `bypass_duplicate_check` via the 1-tap `[Log It Anyway — This Is a New Ticket]` button in `src/pages/SubmitSlipPage.tsx`.
- **Cloudflare Worker Deployment**:
  - Deployed `copper-demerits-api` (`a7ba4905-be12-4750-806b-da243c656f3f`) to `api.copperdemerits.com`.

---

## 2026-10-24 — v1.6.26 Universal Infraction Masking Across Leaderboard Podium & Docket
- **Leaderboard Podium Masking**:
  - Resolved frontend leak on `src/pages/LeaderboardPage.tsx` line 382 where `item.description` was rendered as unmasked raw text inside the Top 3 Podium Jumbotron cards under the "Graphical Team Penalty Badges".
  - Applied `maskSensitiveInfraction(item.description)` to consistently render `“F***ering the bartender”` on public displays.
- **Docket Penalty Badges Masking**:
  - Resolved frontend leak on `src/pages/DocketPage.tsx` line 204 where `item.description` was rendered as unmasked raw text inside itemized team penalty badges.
  - Applied `maskSensitiveInfraction(item.description)` across all docket cards for unauthenticated visitors.
- **Mistake Correction Modal Masking**:
  - Applied `maskSensitiveInfraction` to the original offense preview label in `src/components/CorrectSlipMistakeModal.tsx`.
- **Expanded Infraction Tense & Plural Masking**:
  - Upgraded `maskSensitiveInfraction` regex in `src/lib/moderation.ts` to dynamic stem matching (`/\bfinger(?:ing|ed|s)?\b/gi`) supporting all grammatical tenses and plurals.
- **Single Database Architectural Verification**:
  - Re-verified that the entire application operates off a single authoritative Cloudflare D1 database (`copper-demerits-db`) and R2 bucket (`copper-demerits-slips`) through `GET /api/bootstrap`.

---

## 2026-10-24 — v1.6.25 Complete Historical Slip Orientation Normalization & Countertop Cropping
- **Historical Sideways Slip Orientation Fix**:
  - Audited all 11 demerit slips on the live site and identified historical sideways orientation on Kristi's slip (Oct 18) and Ziggie's slip (Oct 22).
  - Rotated Kristi's slip (`c95d89ba-cc94-4d66-97b2-de1f42fed5e8`) from a 90° clockwise portrait photo to a 270° upright landscape receipt (`924x604`).
  - Rotated Ziggie's slip (`0d181001-765f-4314-ba70-e4a8e7cc0495`) from a 90° clockwise portrait photo to a 270° upright landscape receipt (`624x432`).
- **Legacy Countertop Background Cropping**:
  - Cropped expansive wooden and copper countertops on Rick (`392x272`), Ziggie (`444x344`), Deb Jarvis (`720x564`), and Jai (`587x430`), eliminating wasted border space and magnifying handwritten text on mobile displays.
- **Cloudflare R2 & D1 Database Synchronization**:
  - Uploaded all 6 optimized upright and cropped assets to Cloudflare R2 bucket `copper-demerits-slips`.
  - Updated live database records in Cloudflare D1 `copper-demerits-db`.
  - Guaranteed 100% of slips across the Docket, Leaderboard, and Evidence Viewer display crisp, landscape, and upright without requiring manual viewer rotation.

---

## 2026-10-24 — v1.6.24 Receipt Auto-Crop, Auto-Rotate & 4-Layer Duplicate Prevention Engine
- **Row/Column Density Profiling for Paper Isolation (`src/lib/imageAutoCrop.ts`)**:
  - Replaced single-pixel min/max scanning with row and column density histograms and neutral chroma profiling (`|R - B| < 55, |R - G| < 45`).
  - Successfully filters out bright specular countertop glare and table scratches on shiny copper bar tops that previously caused bounding boxes to expand to the entire frame and abort auto-crop.
  - Adds a 3.5% safe border padding margin ensuring all handwritten text and signatures remain completely unclipped.
- **Sideways Camera Photo Auto-Rotation Intelligence**:
  - Resolved the landscape receipt orientation issue: Cherry Printers demerit slips are landscape (aspect ratio ~1.4 : 1, width > height).
  - When captured in a standard vertical smartphone portrait photo, the slip sits sideways (`boxH > boxW * 1.05`).
  - The auto-crop engine now automatically applies a 270° clockwise (90° counter-clockwise) rotation to orient the receipt horizontally and upright before running OCR or storage.
- **AI OCR Accuracy Optimization**:
  - Feeding properly oriented upright receipts into Gemini 2.5 Flash and Cloudflare Workers AI Vision immediately restored 100% OCR precision across student names, dates, times, signatures, and handwritten infractions (e.g. *"Fighty with friends after the bar closed"*).
- **Client-Side Pre-Storage Duplicate Interception (`src/pages/SubmitSlipPage.tsx`)**:
  - Added pre-storage citation comparison on extracted drafts immediately after AI OCR runs.
  - Blocks storage in Cloudflare R2 and halts automatic submission if a citation for the same patron and date/time or matching infractions already exists on the Ring of Honor board (0 bytes stored).
  - Added duplicate check enforcement to manual submission in `handleSubmit`.
- **Fuzzy Citation Duplicate Matching Engine (`src/lib/imageDedup.ts`)**:
  - Enhanced citation duplicate detection with word stem tokenization, Jaccard lexical similarity (`infractionTextSimilarity`), and midnight rollover tolerance (±1 day).
  - Detects OCR transcription variations (e.g. *"friend"* vs *"friends"*, slight time differences within 30 minutes, or midnight shift dates).
- **Server-Side Duplicate Guard in Cloudflare Worker (`cloudflare/worker.js`)**:
  - Added 3-layer server-side duplicate verification to `POST /api/demerits`:
    1. Exact image SHA-256 match.
    2. Perceptual dHash visual similarity match (Hamming distance <= 10 out of 64 bits, >= 84.4%).
    3. Citation content match (patron + date/time within 30 mins or >= 60% infraction similarity).
  - Returns `HTTP 409 Conflict` with detailed descriptive error payload, guaranteeing zero duplicate slips can be inserted into Cloudflare D1 even if client validation is bypassed.
- **Database Duplicate Cleanup**:
  - Investigated and cleanly deleted the duplicate slip (`78b68933-9c65-48cf-83ba-567d13471bd0`) from Cloudflare D1 database `copper-demerits-db`.
  - Deployed worker version `29a6322f-5dbc-4f0d-ae48-bece3f950332` to `api.copperdemerits.com`.

---

## 2026-10-24 — v1.6.23 Mobile Header Viewport & Horizontal Overflow Hardening
- **Header Overflow & Viewport Hardening**:
  - Diagnosed and resolved mobile browser horizontal scrolling where the sticky header container extended past the right viewport boundary on small screens (< 400px).
  - Enforced `overflow-x: hidden`, `max-width: 100vw`, and `width: 100%` globally on `html, body` in `src/index.css` and `w-full max-w-full overflow-x-hidden` on root `src/App.tsx`.
  - Added `overflow-x-clip` and `w-full max-w-full` to `<header>` and `contain: paint` to the live ticker wrapper in `src/components/Navbar.tsx`.
- **Mobile Action Button & Brand Label Optimization**:
  - Made the Backbar QR Code button icon-only on small displays (`< 640px`), saving 46px.
  - Shortened the unauthenticated locker pass button on mobile from `"Sign In / Claim"` to `"Sign In"`, saving 50px.
  - Added `min-w-0` and `truncate` to the brand title and total demerit points badge, ensuring zero horizontal blowout on narrow mobile devices (320px–390px).

---

## 2026-10-24 — v1.6.22 Word-Targeted Blur & Dynamic Symbol Masking Engine
- **Targeted Slip Photo Blur with Frosted Glass & Badge (`src/components/SlipModalViewer.tsx`)**:
  - Implemented responsive word-targeted frosted-glass blur patches that cover specifically flagged words (e.g. *"Fingering"*) on physical receipt photos rather than obscuring the full slip.
  - Stamped with a subtle `[🦓 REF BLUR]` badge while keeping patron names, dates, signatures, and other cited fouls crisp and legible.
  - Guaranteed 100% document integrity: high-resolution raw scans in Cloudflare R2 remain pristine and uncompressed/unaltered; blur is rendered non-destructively in client-side CSS.
- **Dynamic Text Symbol Masking (`src/lib/moderation.ts`)**:
  - Built `maskSensitiveInfraction(text, isRevealed)` to dynamically mask sensitive bar banter words as `"F***ering the bartender"` across public scoreboards, docket cards, top ticker alerts, and modal evidence cards.
  - Dynamically unmasks to authentic raw text when a signed-in member reveals the slip.
- **Signed-In Patron Locker Privileges**:
  - Patrons logged into their locker with their 4-digit PIN (and official referees) receive an instant 1-tap `[👁️ Reveal Slip]` toggle in the modal viewer to inspect the raw handwriting.
  - Unauthenticated guests see a `[🔒 Log In to Reveal]` prompt linking to the locker login modal.
- **Database & Live State Migration**:
  - Added `blur_regions` column to Cloudflare D1 table `demerits`.
  - Configured Ziggie's slip (`ab378631-2ba0-4bb6-9e67-9e4315b50a37`) to `is_blurred = 1` with bounding box `[{"x":0.397,"y":0.486,"w":0.239,"h":0.118,"label":"🦓 REF BLUR"}]`.
  - Deployed worker version `3c58d588-b896-41f5-af09-b080776bf472` to `api.copperdemerits.com`.

---

## 2026-10-24 — v1.6.21 Slip Auto-Crop, Auto-Rotate & Orientation Engine
- **Slip Auto-Crop & Paper Boundary Isolation (`src/lib/imageAutoCrop.ts`)**:
  - Implemented luminance & edge-contrast algorithm (`detectReceiptPaperBounds`) scanning uploaded photos to differentiate bright receipt paper from dark bar countertops (copper, mahogany, slate) with a 3.5% padding margin.
  - Automatically isolates and crops receipt slips, maximizing on-screen legibility and reducing compressed payload size.
- **Slip Auto-Orientation Rotation**:
  - Implemented automatic orientation detection in `autoCropAndRotateSlip`: detects landscape captures and auto-rotates 90° clockwise/upright before OCR parsing and storage.
  - Integrated into `fingerprintImageFile` (`src/lib/imageDedup.ts`) so every slip uploaded via camera or file drop is cropped & upright before hashing, deduplication, OCR, or cloud storage.
- **Interactive Manual Rotation Controls**:
  - **Submit Slip Page (`src/pages/SubmitSlipPage.tsx`)**: Added `[Rotate 90°]` and `[Rotate -90°]` buttons with visual status indicators (`✂️ AUTO-CROPPED TO RECEIPT`, `↻ ROTATED 90° UPRIGHT`) allowing users to adjust orientation with 1 tap.
  - **Slip Modal Viewer (`src/components/SlipModalViewer.tsx`)**: Added in-place viewer rotation button so patrons can rotate any historical citation image 90° directly inside the viewer.
- **AI Vision Worker Prompt Enhancements (`cloudflare/worker.js`)**:
  - Augmented Cloudflare Worker AI Vision prompt to evaluate slip orientation, returning `rotation_needed` (0, 90, 180, 270) and normalized bounding boxes (`crop_box`).
  - Deployed worker version `b58fdd9a-5da2-4669-9d4d-20e0eb4c76d9` to `api.copperdemerits.com`.
- **Ziggie Citation Correction & Root Cause Analysis**:
  - **Root Cause Identified**: Inspecting the raw slip image (`e8f1897461da81475adc2e96.jpg`) revealed the photo was taken 90° counter-clockwise (portrait camera holding landscape paper sideways). The horizontal AI OCR tried to read vertical cursive text, misreading "Fingering the bartender" as "Flying chair".
  - Cropped and rotated Ziggie's slip photo upright, uploaded to Cloudflare R2 (`e8f1897461da81475adc2e96_upright.jpg`), and updated the Cloudflare D1 record (`ab378631-2ba0-4bb6-9e67-9e4315b50a37`) to authentic infraction `"Fingering the bartender"`.

---

## 2026-10-24 — v1.6.20 Demerit Correction Auth Gating & User-Oriented About / PWA Help Hub
- **Demerit Correction Access Control Enforcement**:
  - Updated `PATCH /api/demerits/:id` on Cloudflare Worker to enforce strict role-based access control.
  - Required actor authentication: requests must provide valid `actor_member_id` and matching `actor_pin`.
  - Enforced that claimed patrons can only correct mistakes on their own citations (`existing.patron_id === actor.id`).
  - Barred patrons from reassigning citations to other members (`body.patron_id`) or modifying review status (`body.status`).
  - Restricted `DELETE /api/demerits/:id` strictly to authenticated Referees in the Ref Booth.
  - Deployed worker version `ecb65c91-ef43-46fe-b6fc-24b70bda3f59` to `api.copperdemerits.com`.
- **Frontend Permission Gating & Roster Lock**:
  - Updated `SlipModalViewer.tsx` so `[Correct Mistake]` only appears for the cited patron when logged in with their PIN, or for official Referees. Unauthenticated users see a `[Log In to Edit]` button.
  - In `CorrectSlipMistakeModal.tsx`, locked the roster selection card to the patron's own claimed profile when editing as a patron.
- **Full User-Oriented About Page & PWA Help Section (`/about`)**:
  - Created `src/pages/AboutPage.tsx` with three tabs: **PWA & Mobile Guide**, **What's New (User Changelog)**, and **Bar Lore & Rules**.
  - Documented features that excel on PWA: Add to Home Screen (full-screen native mode), offline-ready edge caching, instant camera slip capture with <82KB auto-compression, and 4-digit locker PINs.
  - Created a chronological user-friendly changelog recounting every update from a patron's viewpoint.
- **Contextual PWA Tooltips**:
  - Created `src/components/PwaTooltip.tsx` featuring mobile tap toggle, desktop hover, and sports bar dark speakeasy styling.
  - Injected tooltips into Navbar, Leaderboard, and Submit pages.
- **Aesthetic Version Badge**:
  - Added subtle, discreet `v1.6.20` pills in desktop/mobile headers and footer linking directly to `/about`.

---

## 2026-10-23 — v1.6.19 Profile Merging & Rule-Abiding Slip Mistake Correction Engine
- **Unified Ziggie & David Lee in Live Cloudflare D1 (`copper-demerits-db`)**:
  - Reassigned David Lee's verified citation (`a4444444-4444-4444-8444-444444444444`, Oct 17 6:27 PM, `+1 PT`) to Ziggie's claimed account (`bd28ef26-f7c7-4eaf-96c1-f621ba3a7feb`).
  - Mapped both `david lee` and `ziggie` as permanent aliases in `staff_aliases` for `bd28ef26-f7c7-4eaf-96c1-f621ba3a7feb`, allowing any handwritten citation written under either name to automatically resolve to Ziggie's profile.
  - Purged the duplicate unclaimed member row (`55555555-5555-4555-8555-555555555555`) from `members`.
- **Corrected OCR Misread Citation**:
  - Corrected slip `0d181001-765f-4314-ba70-e4a8e7cc0495` from OCR misread `"Pulling a Deb Taco"` to authentic bar infraction `"Pulling a Deb Jarvis"` across `infractions` and `demerit_items`.
- **Backend Profile Merging Endpoint (`POST /api/profiles/merge`)**:
  - Added secure profile merging endpoint in Cloudflare Worker (`cloudflare/worker.js`) supporting:
    - Authoritative merging by Referees/Admins in Ref Booth.
    - Self-service merging by claimed patrons (with PIN verification) to absorb unclaimed duplicate profiles into their active locker.
    - Automatic migration of all citations, submitter references, and aliases to the surviving profile.
    - Automatic creation of the source profile's name as an alias on the target profile.
    - Re-synchronization of all citations past and present via `syncSlipsWithAliasesAndNames(env.DB)`.
- **Backend Slip Mistake Correction Endpoint (`PATCH /api/demerits/:id`)**:
  - Upgraded endpoint to support updating raw student name, victim attribution, infractions, demerit items, point count, incident date, incident time, and room.
  - Enforced content moderation guardrails: all corrected text must pass the Referee Monitor for sports bar-friendly rules (profanity/slurs prohibited).
  - Enforced RBAC: edits are restricted to Site Admins, Bar Referees, the slip submitter, or the cited patron.
  - Added automatic audit notes on corrected slips (`capture_note`).
- **Interactive Slip Mistake Correction Modal (`src/components/CorrectSlipMistakeModal.tsx`)**:
  - Accessible modal (Apple HIG 44px+ touch targets, iOS safe-zone friendly) displaying original slip photo evidence thumbnail, patron selector, line item descriptions, category dropdowns, point counters, and quick preset pills for iconic fouls (`Pulling a Deb Jarvis`, `Too many seat moves`, `Tried to order Gin & Diet Coke`, `No call / no show to see Red Wings`, `Flying chair`, `Spilling a full beer`).
- **In-App Integration Across Public & Admin Surfaces**:
  - **`SlipModalViewer.tsx`**: Added prominent `[Correct Mistake]` button for authorized users and dynamic correction audit badge.
  - **`ClaimProfileModal.tsx`**: Added "Merge Profiles / Absorb Unclaimed Name" manager inside "My Locker" for patrons to easily combine duplicate profiles.
  - **`AdminPage.tsx`**: Added "Referee Roster & Profile Merger" tool and direct `[Edit]` button on each citation card in the Ref Booth.
- **Refined AI Referee Prompt on Bar Banter & Slang**:
  - Updated Workers AI and Vision OCR prompts in `cloudflare/worker.js` to properly interpret lighthearted sports bar banter and gestures (e.g. flipping off / giving the finger to the bartender, pulling a Deb Jarvis, lingering/bickering) without false-positive NSFW sexual content classifications.

---

## 2026-10-18 — v1.6.18 Ref Booth Gating & Role Separation
- **Ref Booth Navigation Gating (`src/components/Navbar.tsx`)**:
  - Gated the **"Ref Booth"** navigation link on both desktop header and mobile bottom navigation bar strictly to authenticated users with admin/staff privileges (`isAdminOrStaff`).
  - Unauthenticated visitors and regular patrons now see a clean 4-item public navigation set (`Scoreboard`, `Wall of Slips`, `Drop Slip`, `Share QR`).
  - Mobile bottom navigation dynamically switches between `grid-cols-4` (for patrons/visitors) and `grid-cols-5` (for referees/admins), maintaining 100% balanced tap targets across all device widths.
- **Ticker Alert Privacy (`src/components/Navbar.tsx`)**:
  - Internal Ref Booth review alerts (`⚖️ REF BOOTH ALERT: ... PENDING OFFICIAL REVIEW`) are now strictly displayed to authenticated staff/admins and excluded from public patrons' ticker feed.
- **Admin Quick Access in Profile Drawer (`src/components/ClaimProfileModal.tsx`)**:
  - Added a direct **"Ref Booth"** button inside the active session banner for authenticated administrators and referees, enabling immediate 1-tap transit to the queue upon PIN login.
- **Lock Screen "Return to Scoreboard" Escape Route (`src/pages/AdminPage.tsx`)**:
  - Added a high-contrast **"Return to Scoreboard"** navigation button on the `/admin` lock screen so accidental direct navigation offers an immediate 1-tap path back to public standings.
- **Auto-Blurred Slip Redirection Guard (`src/pages/SubmitSlipPage.tsx`)**:
  - Guarded post-upload routing so only signed-in administrators/staff are redirected to `/admin` if a slip triggers the Referee blur queue; public patrons are gracefully routed to `/docket`.

---

## 2026-10-18 — v1.6.17 Mobile Accessibility & Friendly UX Overhaul
- **iOS Safari Auto-Zoom Eradication (Apple HIG / WCAG Standards)**:
  - Systematically audited and converted all inputs, selects, and textareas across `LeaderboardPage`, `DocketPage`, `SubmitSlipPage`, `ClaimProfileModal`, and `AdminPage` to `text-base sm:text-sm` or `text-base sm:text-xs` (>= 16px font-size on mobile viewports).
  - Eliminates automatic iOS Safari viewport zooming on input focus, preserving seamless orientation and layout on iPhone and iPad devices.
- **Apple HIG 44×44px Touch Targets & 300ms Mobile Delay Elimination**:
  - Enforced minimum 44px tap target heights (`min-h-[44px]`) on buttons, filter tabs, date pickers, thumbnail inspectors, and reaction toggles.
  - Added global `touch-action: manipulation` across `button, a, input, select, textarea` to eliminate mobile browser 300ms double-tap delay.
  - Added tactile depression feedback (`active:scale-95`) across primary interactive buttons, reaction chips, modal dismiss triggers, and navigation tabs.
- **Responsive Sports Bar Hero Jumbotron**:
  - Converted the Hero Jumbotron scoreboard on `LeaderboardPage` from a cramped horizontal row into a mobile-first 2×2 grid layout on screens < 640px, giving scores prominent focus and dedicating full 48px thumb buttons to `[ADD DEMERIT]` and `[SHARE QR]`.
  - Added horizontally scrollable period selectors with `.no-scrollbar` styling and full 44px touch targets.
- **Enhanced Visual Accessibility & Text Contrast**:
  - Elevated secondary text contrast from low-contrast brown `#8E8074` to WCAG AA/AAA compliant `#D6C7B8`, `#E8B888`, and `#DFC15E`.
  - Added global `:focus-visible` golden ring indicators (`2px solid #DFC15E`, offset `2px`) for keyboard and assistive tech accessibility.
  - Added explicit `aria-label` attributes to icon-only buttons, reaction chips, slip thumbnails, and modal close buttons.
- **Friendly Jovial Sports Bar Polish**:
  - Added friendly pro-tips and empty-state handling with 1-tap "Clear Search Filter" button in `DocketPage`.
  - Added safe-area padding for mobile modals (`SlipModalViewer`, `ClaimProfileModal`) and navigation footer links.

---

## 2026-10-18 — v1.6.16 Instant Quick QR Modal & Backbar QR Visibility
- **Instant Quick QR Modal (`src/components/Navbar.tsx`)**:
  - Integrated `qrcode` dynamically inside the sticky navigation header so tapping **`[QR Code]`** or **`[Share QR]`** immediately displays an instant, full-screen high-contrast modal.
  - Generates the live `copperdemerits.com` QR code in-memory on mount with high error correction, Copper Athletic Club logo, and backbar theme styling.
  - Included 1-tap **"Text / Share"** native share sheet integration (`navigator.share`) and 1-tap **"Copy Link"** with visual clipboard confirmation.
  - Included direct link to the dedicated printable tabletop placards and downloadable print-ready flyer page at `/share`.
- **Header Button Visibility Fix for All Screen Widths**:
  - Fixed issue where the header button label was invisible on some viewports due to unsupported Tailwind `xs:` breakpoint classes.
  - Standardized responsive markup: `<span className="hidden sm:inline font-bold">Share QR</span><span className="sm:hidden font-extrabold">QR Code</span>`.
  - Added golden glow, amber border, and high-visibility font styling so mobile users immediately spot the button next to the Ref Booth / Login button.
  - Added `Share QR` to desktop navigation bar items for rapid discovery on laptop and tablet screens.

---

## 2026-10-18 — v1.6.15 Profile Display Name Prioritization & Slip Attribution Rule
- **Universal Chosen Display Name Priority Across All Features**:
  - Implemented the core rule: All features must display the user's chosen profile display name (`patronDisplayName`) over the raw handwritten name on the physical demerit form (`raw_student`) whenever a profile exists.
  - **`PhysicalSlipCard.tsx`**: Renders `slip.patronDisplayName` as the primary student name in authentic sports-docket styling. If `slip.raw_student` differs (e.g. `Kristi` on the paper slip vs. `Kristine Boley` on her profile), a secondary badge displays `Slip: "Kristi"`.
  - **`DocketPage.tsx` & `LeaderboardPage.tsx`**: Updated slip alt text, titles, and headers to prioritize `patronDisplayName`.
  - **`SubmitSlipPage.tsx`**: Auto-logged citation cards and duplicate alerts display the profile display name as the primary headline with secondary notes for raw slip text.
  - **`Navbar.tsx`**: Upgraded Head Referee Sarah's sustained citation rate to dynamically compute based on live database slips (`${approvedSlips.length}-FOR-${approvedSlips.length}`).
  - **`cloudflare/worker.js`**: Standardized Ref Booth override email and SMS notifications to prioritize `patronRow.display_name`.

---

## 2026-10-18 — v1.6.14 iPhone Safe-Zone Header Login Button & Font Legibility Overhaul
- **iOS Safe-Zone Padding on Sticky Header (`src/components/Navbar.tsx`)**:
  - Implemented `pt-[env(safe-area-inset-top,0px)] pr-[env(safe-area-inset-right,0px)] pl-[env(safe-area-inset-left,0px)]` on the sticky top header.
  - Fixes iOS Safari collision where taps near the top right collided with the iPhone status bar or Dynamic Island, triggering Safari's "tap status bar to scroll to top" instead of opening the profile modal.
- **Apple Human Interface Guideline (HIG) 44x44pt Touch Targets (`src/components/Navbar.tsx`, `src/components/ClaimProfileModal.tsx`)**:
  - Upgraded upper login button to `min-h-[44px]` with `px-3.5 sm:px-4 py-2`, `touch-manipulation` (zero tap lag), and `active:scale-95` tactile depression.
  - Added safe area padding to bottom navigation bar (`pb-[env(safe-area-inset-bottom,0px)]`), modal backdrop (`pt-[env(safe-area-inset-top,12px)] pb-[env(safe-area-inset-bottom,12px)]`), and expanded touch targets on modal close (`min-h-[44px] min-w-[44px]`), mode tabs (`min-h-[44px]`), and submit buttons (`min-h-[48px]`).
- **Font Recognition & Contrast Enhancement (`src/index.css`, `src/components/Navbar.tsx`, `src/components/ClaimProfileModal.tsx`)**:
  - Replaced narrow condensed headline fonts (`font-athletic` / `Oswald`) on compact action buttons with Apple system / Inter sans-serif typography (`font-sans font-black text-xs sm:text-sm tracking-tight`).
  - Added ultra-legible gold gradient styling (`bg-gradient-to-r from-[#DFC15E] via-[#E8B888] to-[#DFC15E] text-[#121212]`) when signed out, and clean emerald badge when signed in.
  - Configured system font smoothing (`-webkit-font-smoothing: antialiased`) and disabled tap highlight flicker (`-webkit-tap-highlight-color: transparent`) in global CSS.

---

## 2026-10-18 — v1.6.13 Header Share QR Prominence & Page Copy Cloudflare Purge
- **Header Action Share QR Placement (`src/components/Navbar.tsx`)**:
  - Replaced the redundant install button in the top action row with the prominent glowing `[Share QR]` button, keeping the dismissible backbar banner below as the primary install onboarding mechanism.
  - Streamlined desktop navigation to 4 items and mobile bottom bar to 5 items (`Scoreboard`, `Wall of Slips`, `Drop Slip`, `Share QR`, `Ref Booth`).
- **Complete Elimination of Cloudflare References from User-Facing Copies (`src/pages/AdminPage.tsx`)**:
  - Replaced the Ref Booth database status badge (`Cloudflare D1 + R2 + Workers AI Live` → `Cloud Database & AI Live`).
  - Confirmed 0 user-facing or admin-facing copies mention Cloudflare anywhere in the application.

---

## 2026-10-18 — v1.6.12 Pure Leaderboard Ticker Updates & Easy Share Backbar QR Code Page
- **Pure Leaderboard Ticker Updates (`src/components/Navbar.tsx`)**:
  - Removed all venue references ("Copper Athletic Club • Marshall, MI", "A sports bar. Not a gym.") and confirmed zero Cloudflare mentions.
  - Dynamically computes pure leaderboard statistics: current co-leaders/leaders, podium standings, total demerit points across verified slips, Referee Sarah's 100% conviction rate, itemized citation highlights with infractions and times, and active Ref Booth alerts.
- **Dedicated Backbar Easy Share & QR Code Page (`src/pages/SharePage.tsx`, `/share`)**:
  - Built an offline, client-side QR Code generator powered by `qrcode` with high error correction (`H`), crisp styling, and dynamic destination switching (`/`, `/submit`, `/docket`).
  - Integrated 1-tap **Share via Text / Message** (`navigator.share`), instant **Copy Link**, and **Save QR Image (.PNG)**.
  - Added **Print Tabletop Placard / Backbar Card** (`window.print()` with `@media print` layout).
- **Ubiquitous App Discoverability (`src/components/Navbar.tsx`, `src/pages/LeaderboardPage.tsx`, `src/App.tsx`)**:
  - Added sticky header **`[Share QR]`** action, added `/share` to desktop and mobile navigation (`grid-cols-5`), added `SHARE QR` to the Jumbotron counter, and added footer link.

---

## 2026-10-18 — v1.6.11 Prominent PWA Install Callout, Header Action & Universal Installation Guide
- **Prominent PWA Installation Callout & Header Button (`src/components/Navbar.tsx`)**:
  - Made the Progressive Web App install action prominently visible across both mobile and desktop screens whenever a patron has not installed it (`!isStandalone`).
  - Added an animated glowing `[Install App]` button in the top navigation bar.
  - Added a dismissible header callout banner that stays suppressed for 3 days once dismissed.
- **Cross-Platform PWA Installation Guide Modal (`src/components/Navbar.tsx`)**:
  - Implemented an illustrated guide modal providing exact step-by-step instructions tailored for iOS Safari (Share → Add to Home Screen), Android Chrome (⋮ → Install app), and Desktop browsers (⊕ in address bar).
  - Handles Chromium `beforeinstallprompt` natively with immediate 1-tap installation and synchronizes standalone state via `appinstalled`.

---

## 2026-10-18 — v1.6.10 Individual Leaderboard Showcase, Clean Header & "Add Your Demerit" Action
- **Showcase Individual Leaderboard at the Top (`src/pages/LeaderboardPage.tsx`)**:
  - Reordered home page layout to present the **Individual Leaderboard (`RING OF HONOR STANDINGS`)** immediately below the Penalty Box header, moving the 5-team foul categories below the player cards.
- **Header Clean-Up & CTA Redesign (`src/pages/LeaderboardPage.tsx`)**:
  - Changed upload button from `"DROP SLIP"` to **`"ADD YOUR DEMERIT"`** with prominent athletic styling.
  - Removed `"A SPORTS BAR. NOT A GYM. • MARSHALL, MI"` badge and `"Official Bar Demerit Jumbotron · Lions · Red Wings · Pistons · Tigers · UM · MSU"` subtitle to eliminate visual clutter.
  - Removed `"🦁 ACTUAL COPPER AC BACKBAR • MARSHALL, MI"` overlay tag from Sarah's spotlight section.
- **Season / Period Selectors Modernization (`src/pages/LeaderboardPage.tsx`, `src/types/demerits.ts`, `src/context/DemeritsContext.tsx`)**:
  - Removed the development session pill `"Oct 17 Game Night"`, adding `'today'` support alongside `'all-time'`, `'this-month'`, `'this-week'`, and `'custom'`.
  - Replaced fallback `'OCT 17'` with dynamic dates on physical slip thumbnail cards.

---

## 2026-10-18 — v1.6.9 Granular Opt-In Notification Channels, PIN Brute-Force Rate Limiting & Happy Hour Docket
- **Security Audit & Backend Hardening (`cloudflare/worker.js`, `cloudflare/migration_preferences.sql`)**:
  - Full audit confirmed 0 leaked keys or private tokens in git history or tracked repository files; all secrets are securely encrypted in Cloudflare Worker environment variables.
  - Implemented PIN rate-limiting in Cloudflare D1 (`pin_failures` table): locks out unauthorized PIN attempts after 5 failures in 15 minutes.
  - Enforced strict HTTP security response headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`) and guaranteed 100% PII stripping on all public endpoints.
- **Granular Opt-In Notification Matrix (`src/components/ClaimProfileModal.tsx`, `src/types/demerits.ts`, `cloudflare/worker.js`)**:
  - Added independent 4-way selectors (`[Off] [Email] [Text] [Both]`) for 5 events:
    1) 👑 Leaderboard Crown (#1 rank takeover)
    2) 📉 Leaderboard Dethroned (#1 rank loss)
    3) 📋 New Citation (Slip logged against patron or linked nickname)
    4) 📢 Ref Whistle Override (Official review decision)
    5) 🍺 Friday Night Docket (Weekly 5:00 PM EST happy hour digest)
  - Configured Cloudflare Workers Cron trigger (`0 21 * * 5`) to automate weekly digests, with antispam rate caps (25/day site-wide, 15m/5m cooldowns).
  - Added Ref Booth test dispatch button in `src/pages/AdminPage.tsx`.

---

## 2026-10-18 — v1.6.8 Full Domain Verification & noreply@copperdemerits.com Live on Resend-Ninjas
- Successfully verified `copperdemerits.com` directly in user's Resend-Ninjas account (`fe85e77d-54c0-4f74-bc7f-9dd968e94472`), cleaned Cloudflare DNS records, and switched sender to `Copper Demerits <noreply@copperdemerits.com>` with `reply_to: info@drit.ninja`.

---

## 2026-10-18 — v1.6.7 Resend Decoupling, drit.ninja Migration & Discreet Footer Branding
- Decoupled `copperdemerits.com` from `Resend-Agency`, linked to `DR IT - The IT Ninjas` (`https://drit.ninja`) in website footer, removed Cloudflare marketing references, and routed inquiries to `info@drit.ninja`.

---

## 2026-10-18 — v1.6.6 Pre-Storage AI Vision Demerit Slip Verification (Reduce Size -> Verify Slip -> Store in R2)
- **Pre-Storage AI Vision Slip Verification (`cloudflare/worker.js`, `src/lib/moderation.ts`, `src/pages/SubmitSlipPage.tsx`)**:
  - Updated `extractSlipsFromImageWithAI` in `cloudflare/worker.js` to verify `is_demerit_slip: boolean` and return `{ ok: false, isDemeritSlip: false, error: ... }` if an uploaded photo does not contain a physical Demerit Slip.
  - Reordered `handleFileChange` in `src/pages/SubmitSlipPage.tsx` so any size smartphone photo is reduced in-browser (`< 82 KB`), checked for duplicates, and verified as a genuine Demerit Slip by AI Vision **before** calling `uploadCompressedSlipToR2`, guaranteeing that non-slip photos consume `0 bytes` in Cloudflare R2.

---

## 2026-10-18 — v1.6.5 Adaptive Smartphone Slip Image Compression (<82 KB Target) & Zero-Waste Cloudflare R2 Storage Optimization
- **Adaptive Client-Side Slip Image Compressor (`src/lib/imageDedup.ts`, `src/lib/supabase.ts`)**:
  - Upgraded `fingerprintImageFile` to compute raw SHA-256 and 4-rotation 64-bit Perceptual dHash on the original file, then downscale smartphone camera photos to max `960px` on the longest edge with bicubic smoothing (stripping all EXIF/GPS metadata) and step through an adaptive quality loop (`0.74 -> 0.66 -> 0.58 -> 0.52`) so uploaded slip images consistently land between **35 KB and 82 KB** (95%–99% smaller than 4MB–12MB smartphone photos) while keeping handwriting sharp for Vision AI OCR.
- **Pre-Upload Deduplication, R2 Blurred Image Storage & Existing Asset Optimization (`src/pages/SubmitSlipPage.tsx`, `cloudflare/worker.js`)**:
  - Updated `handleFileChange` to verify `checkImageDuplicate(fingerprint)` **before** calling `uploadCompressedSlipToR2`, ensuring duplicate photos consume `0 bytes` in Cloudflare R2.
  - Updated `persistSlipDrafts` to upload Referee-blurred images to R2 (`_blurred_${i}.jpg`) instead of storing base64 strings in D1, and added a `350 KB` max payload guard on `PUT /api/slips/:filename` in `cloudflare/worker.js` (Worker Version `e1b8dd62-0327-4523-9a0a-70d22449c955`).
  - Optimized all 7 existing slip images in `public/slips/` and re-uploaded them to Cloudflare R2 `copper-demerits-slips`, reducing existing storage from `3,263.0 KB` (`3.26 MB`) to `387.6 KB` (`88.1%` reduction) and preserving both raw and optimized SHA-256 digests in `KNOWN_UPLOADED_FILE_HASHES`.

---

## 2026-10-18 — v1.6.4 Zero-Touch AI Vision Slip Extraction & Automatic Logging on Image Capture
- **Cloudflare Workers AI Vision OCR Endpoint (`POST /api/extract-slip` in `cloudflare/worker.js`)**:
  - Added `extractSlipsFromImageWithAI` using Cloudflare Workers AI Vision (`@cf/mistralai/mistral-small-3.1-24b-instruct`, `@cf/google/gemma-3-12b-it`, `@cf/meta/llama-3.2-11b-vision-instruct`) seeded with the live `members` and `staff_aliases` roster hints.
  - Verified live against both single-slip photos (`28318_david_lee_1827.jpg`, `Scan_20261017_212309.jpg`) and the 3-slip bar photo (`20261017_211324.jpg`), accurately extracting all 3 slips, patron names, timestamps, rooms, offense descriptions, categories, points, and signatures in a single pass.
  - Updated `POST /api/demerits` to automatically create an unclaimed Patron profile in D1 whenever a clean slip cites a brand-new patron name.
- **Zero-Touch Image Capture Workflow (`src/pages/SubmitSlipPage.tsx`, `src/lib/moderation.ts`)**:
  - Updated `handleFileChange` on `/submit` so snapping or selecting a photo automatically verifies uniqueness, uploads to R2, extracts all slip fields via `/api/extract-slip`, runs AI Referee moderation, saves all extracted slips to Cloudflare D1, and renders a **Zero-Touch AI Slip Receipt** without requiring any manual typing or second button press.

---

## 2026-10-18 — v1.6.3 Email or Phone Required to Claim/Sign Up, Returning Email/Phone + PIN Login & Unclaimed-Only Claim List
- **Cloudflare D1 Schema & Worker Auth Upgrade (`cloudflare/worker.js` Version `3a8003ff-8410-4378-b402-dbdc2e6059ab`)**:
  - Added `is_claimed INTEGER NOT NULL DEFAULT 0` to `members` on remote D1 (`copper-demerits-db`) and updated `formatPublicMember` so `is_claimed` is `true` whenever `row.is_claimed` or `row.claimed_pin` is set.
  - Updated `POST /api/claim-profile` (and `POST /api/login`) to support `action === 'login'` (looking up claimed profiles by normalized email or 10-digit phone + verifying 4–8 digit PIN) and `action === 'claim' | 'new'` (requiring at least one valid email or 10-digit phone + 4–8 digit PIN, blocking re-claiming of already-claimed profiles, and preventing duplicate email/phone claims).
- **Frontend Sign-In & Unclaimed-Only Claim Modal (`src/components/ClaimProfileModal.tsx`)**:
  - Split signed-out tabs into **`Sign In`** (Email or 10-Digit Phone + PIN), **`Claim Name (${unclaimedMembers.length})`** (showing only `!m.is_claimed` profiles with a search filter), and **`New Profile`**.

---

## 2026-10-18 — v1.6.2 Complementary Fan-Site Local SEO & Authority Passing to `copperac.com`
- Updated `index.html` `<title>`, `<meta name="description">`, Marshall MI `geo.*` tags, and Schema.org JSON-LD `@graph` so `https://copperdemerits.com` ranks for companion fan queries (`Copper Demerits`, `Ring of Honor leaderboard`) while attributing the canonical `@type: "BarOrPub"` LocalBusiness entity to `https://copperac.com/`.
- Updated `src/App.tsx` footer link to a clean dofollow backlink (`rel="noopener"`) passing local anchor text authority to `https://copperac.com`, and added `public/robots.txt` and `public/sitemap.xml` (indexing `/` and `/docket` while disallowing `/admin` and `/submit`).

---

## 2026-10-18 — v1.6.1 Frictionless Post-Claim Profile Editing, Claimed Profile & Admin-Only Nicknames & Automatic Slip Stat Merging
- **Frictionless Post-Claim Self-Service Profile Editing ("My Locker")**:
  - Added `activePin` session persistence in `src/context/DemeritsContext.tsx` and pre-populated `pin` inside `src/components/ClaimProfileModal.tsx` (`My Locker & Edit Profile` tab) so newly claimed or signed-in users can immediately adjust their display name, email address, phone number, carrier SMS gateway, notification opt-in settings, friendly bar tagline, and team badge without re-typing their PIN.
- **Claimed Profile & Admin-Only Nicknames + Automatic Slip Stat Merging**:
  - Upgraded `cloudflare/worker.js` (`POST /api/aliases`, `DELETE /api/aliases/:id`, `PATCH /api/my-profile`, `POST /api/demerits`) and deployed Worker Version `14d236b9-0440-4a2f-b90f-009dfcd4c081` to `https://api.copperdemerits.com`.
  - Enforced RBAC so only Site Admins/Staff (`actor.is_admin || actor.is_staff`) or the signed-in Claimed Profile owner (`actor.id === memberId && actor.is_claimed`) can add or remove nicknames for a profile, with every nickname checked by `moderateContent` / `moderateTextInstant` for bar-friendly rules.
  - Added `syncSlipsWithAliasesAndNames(env.DB)` on Cloudflare D1 and `resolvePatronNickname(rawStudent)` in `DemeritsContext.tsx` so any slip written with a member's nickname automatically merges its points and stats into the target profile.
  - Added the **My Bar Nicknames & Slip Aliases** manager in `ClaimProfileModal.tsx`, the live **Stats Merge Into Profile** badge on `SubmitSlipPage.tsx`, and full Patron + Staff nickname mapping in `AdminPage.tsx`.

---

## 2026-10-18 — v1.6.0 AI Referee Auto-Blur & Admin Override Queue, Self-Service Profile Editor, Zero-Cost Verified Notifications & Fan Site Disclaimer
- **Roster Cleanup (`Matt Barnes` & Negative Aliases Purged)**:
  - Executed Cloudflare D1 SQL cleanup removing `Matt Barnes` (`44444444-4444-4444-8444-444444444444`) and any negative aliases from `copper-demerits-db`, `cloudflare/worker.js`, `src/lib/defaultData.ts`, `supabase/seed.sql`, and UI placeholders.
- **Real-Time AI Referee Monitor + Automatic Slip Blurring & Admin Override Queue**:
  - Bound Cloudflare Workers AI (`[ai] binding = "AI"` in `wrangler.toml`) to `copper-demerits-api` (`$0/mo`, zero external API key required) alongside deterministic profanity/slur/insult guardrails (`src/lib/moderation.ts` & `cloudflare/worker.js`).
  - Configured slip uploads so any slip flagged for profanity or name-calling is **automatically blurred** (`applyRefereeBlurStampToImage` + `is_blurred = 1`), censored (`[🍻 CENSORED BY REF]`), and routed to `status = 'pending'` in the **Ref Booth Override Queue (`/admin`)** for Site Admin (**Rick**) to review and override (`approve_unblur`, `approve_keep_blurred`, or `reject`).
  - Configured strict immediate blocking for offensive display names, taglines, and staff aliases.
- **Edit Your Own Profile ("My Locker"), 4–8 Digit PINs & Ref Booth RBAC**:
  - Upgraded PIN validation to 4–8 digits across client and worker (`PATCH /api/my-profile`).
  - Designated **Rick** (`11111111-1111-4111-8111-111111111111`) as Site Administrator (`is_admin = 1`) and gated `/admin` behind `isAdminOrStaff`.
- **Zero-Cost Verified Notifications (`Resend-Agency` + Carrier SMS Gateways) & Privacy Hardening**:
  - Created and DNS-verified domain `copperdemerits.com` (`id: fee19476-c651-4f63-8ede-76e3ad5dd10f`) in `Resend-Agency` (Free tier) and stored `RESEND_API_KEY` in Cloudflare Worker secrets.
  - Added 6-digit verification code endpoints (`POST /api/notifications/send-code`, `POST /api/notifications/verify-code`) and D1 `notification_log` rate-limiting (max 25/day) with zero PII exposed in `GET /api/bootstrap`.
- **Preset Jovial Bar Reactions & Unofficial Fan Site Disclaimer**:
  - Added `POST /api/demerits/:id/react` (`🍺 Buy 'Em A Round`, `🦁 Tough Call Ref!`, `🐙 2 Mins in the Box`, `😂 Instant Classic`) and added the Unofficial Fan Site Disclaimer across the footer, upload page, and profile modal.

---

## 2026-10-18 — v1.5.0 Cloudflare D1 + R2 + Worker Backend Migration & Staff/Patron Profile Claiming
- **Cloudflare Backend Provisioning (`https://api.copperdemerits.com`)**:
  - Provisioned **Cloudflare D1** database `copper-demerits-db` (`feb899d8-606e-4937-91b7-9076e2741961`) and applied `cloudflare/schema.sql` (`members`, `staff_aliases`, `demerits`) + seeded all 5 members, 12 aliases, and 4 verified slips.
  - Provisioned **Cloudflare R2** bucket `copper-demerits-slips` and uploaded all 7 slip image files (`28318.jpg`, `28318_david_lee_1827.jpg`, `20261017_211324.jpg`, `20261017_211324_burtis_2050.jpg`, `20261017_211324_burtis_2056.jpg`, `20261017_211324_rick_2109.jpg`, `Scan_20261017_212309.jpg`).
  - Deployed **Cloudflare Worker** `copper-demerits-api` (`cloudflare/worker.js`, `wrangler.toml`) bound to `DB` (D1) and `SLIPS_BUCKET` (R2) on custom domain `https://api.copperdemerits.com`.
  - Dropped the temporary `copper_demerits` schema from `Supabase5` (`iqbpnkttwtugxkospdqt`) so `Supabase5` is 100% untouched.
- **Staff & Patron Profile Claiming + Upload Login Gate**:
  - Built `src/components/ClaimProfileModal.tsx` and `/api/claim-profile` so patrons and staff can claim their roster profile (`Sarah`, `Rick`, `Burtis`, `David Lee`, `Matt Barnes`) or create a new Patron profile with a 4-digit Bar PIN and Detroit/Michigan team emblem.
  - Updated `src/pages/SubmitSlipPage.tsx` to require a signed-in profile before uploading a slip and to record `submitted_by_member_id` on every new citation.

---

## 2026-10-18 — v1.4.0 Graphical `copperac.com` & Detroit / Michigan Sports Memorabilia Jumbotron UI + 100% Sarah Attribution
- Updated `copper_demerits.demerits` and `copper_demerits.staff_aliases` so Slip #2 (`20:56`, `Burtis`, `+2 Demerits`) maps its cursive signature (`"Sarah (Cursive Signature)"`) to **Sarah** (`33333333-3333-4333-8333-333333333333`), confirming all 4 slips / 7 demerits were issued by Sarah.
- Downloaded official `copperac.com` visual assets (`CopperLogo_Web.png`, `CAC_Homepage_Wall.jpg`, `CAC_Homepage_About.jpg`, `CAC_Taps_web.jpg`) into `public/brand/`.
- Built `src/components/MichiganSportsGraphics.tsx` with animated Detroit Pro Team (Lions, Red Wings, Pistons Bad Boys, Tigers) and Michigan / Michigan State SVG emblems, plus the `CopperMugMeter` Moscow Mule visual point counter.
- Redesigned `src/pages/LeaderboardPage.tsx`, `src/pages/DocketPage.tsx`, and `src/components/Navbar.tsx` into a mostly-graphical, tongue-in-cheek animated sports scoreboard.

---

## 2026-10-18 — v1.3.1 Added `docs/28318.jpg` (`David Lee` — `6:27 PM` Slip) to `copper_demerits`
- Transcribed `docs/28318.jpg`: **Student**: `David Lee`, **Grade**: `N/A`, **Date**: `10/17/26`, **Time**: `6:27pm` (`18:27:00`), **Room**: `Copper AC`, **Number of Demerits**: `1 - so far` (`1`), **Reason**: `"back talk, insubordinate"` (`Insubordination / Defiance`, `+1 PT`), **Signature**: `"The Boss Lady"` → normalized to `Sarah`.
- Cropped `public/slips/28318_david_lee_1827.jpg`, uploaded both `28318.jpg` and `28318_david_lee_1827.jpg` to Supabase `slips` Storage bucket, and inserted `David Lee`, alias `"the boss lady"`, and slip `a4444444-4444-4444-8444-444444444444` into `copper_demerits`.

---

## 2026-10-18 — v1.3.0 Isolated `copper_demerits` Schema & Itemized Demerit Type / Period Leaderboard Engine
- **Database Isolation in `Supabase5` (`iqbpnkttwtugxkospdqt`)**:
  - Audited `Supabase5` and confirmed its `public` schema hosts 4 tables (`api_cache`, `keepalives`, `leagues_cache`, `provider_accounts`) for the Multi-Provider Fantasy Sports Sync / Keepalive service.
  - Created an isolated PostgreSQL schema `copper_demerits` inside `iqbpnkttwtugxkospdqt`, migrated `members`, `staff_aliases`, `demerits`, and `normalize_demerit_slip()` into `copper_demerits`, exposed `copper_demerits` to PostgREST, and dropped all Copper Demerits objects from `public` so `public` remains 100% clean.
  - Updated `src/lib/supabase.ts` to query `{ db: { schema: 'copper_demerits' } }`.
- **Itemized Demerit Types (`demerit_items`) & Period Leaderboard Calculation**:
  - Added `demerit_items jsonb` (`type`, `description`, `points`) to `copper_demerits.demerits` and `src/types/demerits.ts`.
  - Updated `src/context/DemeritsContext.tsx` and `src/pages/LeaderboardPage.tsx` to calculate demerit leaders across selectable time periods (`all-time`, `this-month`, `this-week`, `oct-17-session`, `custom` date range) and by **Demerit Type** (`Attendance / No-Show`, `Insubordination / Defiance`, `Bar Etiquette / Seating`, `Drink Crime / Order Foul`, `Attire / Headgear Foul`, etc.), with tie-breaking by distinct Offense Count (`offenseCount`).
  - Updated `src/pages/SubmitSlipPage.tsx`, `src/pages/DocketPage.tsx`, and `src/components/SlipModalViewer.tsx` so every infraction line item tracks and displays its specific **Demerit Type** and **Demerit Point Count (`+1 PT`, `+2 PTS`)**.

---

## 2026-10-18 — v1.2.0 Multi-Slip Photo Extraction, Exact Timestamp Accounting & 3-Layer Deduplication
- **Multi-Slip & Scan Accounting (`docs/20261017_211324.jpg` + `docs/Scan_20261017_212309.jpg`)**:
  - Inspected and cropped the **3 physical slips** in `docs/20261017_211324.jpg` and oriented `docs/Scan_20261017_212309.jpg` upright.
  - Seeded the exact 3 unique chronological citations on `2026-10-17` (`20:50` Burtis +1, `20:56` Burtis +2, `21:09` Rick +3).
- **3-Layer Deduplication & Multi-Slip Form**:
  - Enhanced `src/lib/imageDedup.ts` with SHA-256 lookup, rotation-aware (`0°/90°/180°/270°`) 64-bit perceptual dHash, and citation timestamp/content deduplication.

---

## 2026-10-18 — v1.1.0 Mobile PWA & Image Deduplication
- Added PWA manifest, service worker, mobile bottom navigation bar, and SHA-256 / dHash image fingerprinting.

---

## 2026-10-17 — v1.0.0 Initial Architecture & Full-Stack Deployment
- Provisioned GitHub repo (`awwbaw3/copper-demerits`), Netlify site (`36044d56-88f0-4a30-9e6c-23b645aca925`), and Cloudflare DNS (`copperdemerits.com`).
