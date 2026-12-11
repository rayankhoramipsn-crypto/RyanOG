# TRISOCMD master checklist

Marketplace corrective rollout (2026-12-11): owner-approved correction applied to TRISO TEST only as `20261211163625`; query checksum matches the reviewed packet. All 41 immediate before/after record fingerprints are identical; 19 function bodies, private ACLs, three new triggers and three restrictive Storage policies verified. The original moderation migration is recorded as `20261208135406` (older missing-history notes below are historical); do not replay or repair it. Frontend from `6f967c2ba25556fd31c8166aeb10a5fe510b9ae2` deployed to the existing owner-private staging Site, deployment `appgdep_6b1c42cf95f8819184da93017df7ee40`. Actual hosted SQL classifier: 77/77 pass. **Moderation acceptance is NOT complete:** staging HTTPS is denied by the Cloud proxy; the narrow hostname-grant request was cancelled, and no dedicated staging login/Auth-admin credential is bound. Real-account warning/Suspend/Ban/Restore, direct API, Storage/order/support and actual one-hour expiry remain pending. No additional migration, production access, merge or payment activation. See [hosted evidence and remaining acceptance](TRISOCMD_MARKETPLACE_CHAT_MODERATION.md).

Marketplace restriction correction (2026-12-08): hosted base chat objects are now confirmed present, but their history row is absent; do not reapply/repair them. Confirmed false Suspend/Restore failures from parsing successful empty void RPC responses, narrow detection/false positives, chat-only suspension and stale UI capability. Prepared `20261208110000_marketplace_restrictions_correction.sql` for ordered, server-enforced marketplace-wide restrictions with existing orders/Auth/Support preserved. New EN/FA/AR corpus, bypass/concurrency/HTTP204/same-session tests added. No hosted migration or deployment in this task; approval and dedicated hosted acceptance remain. See [exact roots, proposed migration and rollout](TRISOCMD_MARKETPLACE_CHAT_MODERATION.md).

Marketplace chat safety (2026-12-07): capability diagnostics explain missing/unconfigured coin selectors without invented currencies. Chat now requires backend-confirmed enforcement before sending; history and official listing checkout remain available. EN/FA/AR private reporting and admin warn/suspend/marketplace-ban/restore/history are implemented. The new isolated-tested `20261207110000_marketplace_chat_moderation.sql` is approval-required and NOT applied hosted; until then staging marketplace sending/moderation is paused. Support/Auth/orders/providers remain separate. See [exact scope, evidence and approvals](TRISOCMD_MARKETPLACE_CHAT_MODERATION.md).

Checkout gateway (2026-12-07): reference-led responsive EN/FA/AR method/progress/summary UI and dedicated nonpayable gateway; Continue revalidates canonical order/listing/price, valid capabilities restore safely, refresh/back/tracking/support work from main/preview. No order/invoice/payment writes. Read-only staging check confirms pending review-quote RPC still absent; estimate is labeled and no payable amount is claimed. Existing quote migration needs approval; Edge capability metadata changes are source-only. See [checkout evidence and precise payment gates](TRISOCMD_MARKETPLACE_CHECKOUT.md). Preserve all provider holds; hosted dedicated-account acceptance remains.

CI support-test timing (2026-12-06): reproduced reopening failure with a delayed staff save and a background customer view. The browser test now waits for the successful canonical `support_manage` response and saved-state acknowledgement before refreshing the customer. Closed/send-disabled and reopened/send-enabled assertions remain; latency and background conditions remain in the regression. No support application or backend change.

CI browser follow-up (2026-12-06): real undecided notification permission exposed an onboarding card covering Order Center controls. Reproduced locally with native Chromium permission set to prompt (never granted), suppressed onboarding while Order Center is open or a dedicated staff page is in use, and observed account-subview visibility changes. The same native-permission mobile Admin Support overlap was separately reproduced and regression-tested. Order regression now asserts native permission remains undecided throughout. Existing explicit opt-in/preferences and provider holds are preserved.

CI correction (2026-12-06): reproduced missing preview Support icons, attribute-order favicon false failures, outdated notification JS/CSS/export assertions and the recovery guard’s unreviewed deferred-file inventory. Added real icon assets to the redirect page, semantic asset/API checks and an explicit deferred inventory with unknown/missing-file rejection. Original six-migration rollback, RLS and provider holds remain unchanged; full CI acceptance must be checked on the current commit. See the [recovery scope](TRISOCMD_WINDOWS_RECOVERY.md).

Order Center (2026-12-06): customer forms below the footer and duplicate tracking modal replaced with one authenticated dashboard subview; EN/FA/AR counters/search/status filters/pagination/details and existing canonical actions. Existing RLS and provider holds preserved; no migration or Live Support change. Focused rendered/SQL verification and hosted limitations: [Order Center](TRISOCMD_ORDER_CENTER.md). Full customer audit timeline remains limited by existing event RLS; real hosted dedicated-account acceptance is pending.

Admin Support repair (2026-11-26): actual staging metadata confirms SELECT/RLS/RPC permissions are present and direct message INSERT is intentionally revoked. The homepage/preview legacy 4.7 handler bypassed the canonical reply RPC; removed it and duplicate admin support views. One staff-gated, responsive EN/FA/AR inbox now mounts at all four entrypoints and uses `support_reply`. No migration, grant/policy change or hosted data write. See [root cause, checks and real-account acceptance](TRISOCMD_ADMIN_SUPPORT_REPAIR.md). Hosted admin→customer outcome remains acceptance-required; customer chat/tickets/payment holds preserved.

Live Support correction (2026-11-25, Asia/Tehran): owner confirms the ticket/Support Center acceptance; Live Support now opens one floating EN/FA/AR messenger without navigation. Existing conversation RPCs and durable customer key provide persisted chat/admin replies, retries and history separately from My Tickets. No migration or historical conversion; legacy unmarked conversations remain in My Tickets. Focused browser/SQL checks and staging-only publication; hosted dedicated-account chat acceptance remains. See [chat identity, verification and acceptance](TRISOCMD_LIVE_SUPPORT.md). Checkout/Order Center/providers are untouched.

Support Center (2026-11-24, Asia/Tehran): dedicated EN/FA/AR `/help/` with ticket creation, existing history/replies/live conversation, categories and working account/tracking links. Retired global raw form and duplicate homepage chat markup; fixed mobile Support entry/banner overlap, duplicate language control and overlapping history loads. Existing canonical RPCs/RLS, admin tools, Order Center and checkout preserved; no hosted migration/provider/production change. See [focused scope and acceptance](TRISOCMD_SUPPORT_CENTER.md).

Marketplace checkout (2026-11-23): responsive EN/FA/AR real-listing review, interactive method comparison, exact item-only 10% crypto estimate, canonical order/price/session validation and disabled payment CTAs. Fixed unsupported hosted browse RPC argument. Read-only pricing RPC prepared and isolated-tested, **not applied hosted**; seller payout unchanged; platform-funded subsidy/quote-to-invoice/provider settlement remain blocked. See [checkout scope and verification](TRISOCMD_MARKETPLACE_CHECKOUT.md). No production, deferred avatar/notification work or financial collection.

Marketplace details follow-up (2026-11-23, Asia/Tehran): [x] dynamic reference-led gallery/modal and EN/FA/AR responsive/keyboard/fullscreen states; [x] chat independent of rules/purchase requests and existing-conversation reuse; [x] Buy from Chat → same consent/authoritative listing check → existing canonical request/order → separate payment-disabled review; [x] private owner-order lookup and sign-in return intent; [x] tablet RTL navigation overflow correction; [x] focused browser/SQL/regression checks. [ ] owner hosted chat/Storage/Realtime/Google-return/new checkout acceptance. No production, provider, hosted migration or deferred avatar/notification work. See marketplace details verification note.

Settings acceptance corrections (2026-11-23): [x] visible provider-appropriate email/password actions and pending-email status; [x] translated explicit-click foreground notification onboarding, persistent Later and denied/granted handling; [x] EN/FA/AR eight-panel/draft preservation and custom avatar picker/preview; [x] prominent session/account guidance; [x] isolated private avatar ownership/render/reload tests. [ ] approved hosted avatar migration (`20261123163305_account_avatars.sql`); [ ] new real email confirmations/native permission/private Storage acceptance. Owner-confirmed working features are preserved; mocks are not hosted acceptance. No production/provider changes.

Account security center (2026-11-23): [x] eight integrated dashboard settings sections; [x] verified Auth identities/profile and pending-email display; [x] same-user password reauthentication before email/password updates; [x] scoped session revocation/confirmation, secret clearing and stale-response guards; [x] existing notification/language/session preferences; [x] avatar validation/private-path implementation and isolated RLS tests. [ ] owner-approved avatar bucket migration on TRISO TEST; [ ] dedicated-account hosted email/password/recovery/session acceptance. Linking/unlinking, complete device history, per-topic preferences and automatic deletion remain honestly unsupported. No production/provider changes. See [current settings scope](TRISOCMD_ACCOUNT_SETTINGS.md).

Language/dashboard follow-up (2026-11-23): [x] shared persistent language for all source/generated routes, explicit URL consumption and stale OAuth/history protection; [x] clear Recent Activity and honest private-history states; [x] useful Account Settings with authenticated display-name update, language and existing session/notification preferences; [x] focused Node/browser/RTL/rendered/accessibility regression coverage. Owner reports real Google login and core dashboard actions passed. [ ] owner acceptance of this new language/profile-save behavior on hosted staging after the authorized staging-only publication. No production, migrations or provider changes. See latest handoff for precise evidence and the short acceptance sequence.

Account dashboard (2026-11-23): reference-based EN/FA/AR main/preview UI and shared canonical orders/notification integration implemented; rendered and targeted isolated tests pass. Hosted schema/RPC metadata contract verified read-only; actual dedicated-account hosted browser acceptance remains UNVERIFIED. No production, provider activation or migrations.

Focused Auth/UI batch (2026-11-22): confirmation/recovery/OAuth callback distinction and signup → Sign In implemented; compact main/preview EN/FA/AR authentication UI, duplicate-submit guards, safe errors and resend. Targeted synthetic tests verify source behavior; actual hosted email-template/Google acceptance remains UNVERIFIED. See [owner template check](TRISOCMD_HOSTED_ACCEPTANCE.md#authentication-correction-2026-11-22). Production remains NO-GO.

Updated 2026-11-12 (Asia/Tehran). **INCOMPLETE; not release-ready.**

Baseline: PR #36 at 3eea77c; all four commits including hosted marketplace status compatibility are preserved.
VERIFIED LOCAL means isolated fixtures/local services; hosted acceptance remains separate. PARTIAL means implementation exists with gaps. UNVERIFIED means acceptance pending; not necessarily absent. BLOCKED means external configuration or permissions required.

| Phase | Status and evidence |
|---|---|
| 1 | PARTIAL: PR #36 retained; 24 provider tests, 25 native PostgreSQL scenarios. Local same-project Auth/SQL integration passes; hosted rollout and real provider acceptance pending. |
| 2 | PARTIAL: admin pagination/gallery batching fixed; mocked cross-seller listing #241 visible; paginated browse/search/price filters and eight DB scenarios added. Migration unapplied; real role/upload/quota E2E pending. |
| 3 | PARTIAL: Session unit tests, real cross-tab Web Locks, six local Auth/Mailpit flows and actual private Realtime tests pass; hosted OAuth/Auth/chat acceptance remains pending. |
| 4 | VERIFIED LOCAL: private alerts, durable email/push outbox, signed webhooks and canonical support workflows; live sender/push/hosted rollout blocked. See TRISOCMD_COMMUNICATIONS_VERIFICATION.md. |
| 5 | VERIFIED LOCAL: product/spec/media/editor workflows, public CMS export, crawlable build, sitemap/robots and RTL; authorized hosted rollout, editorial content and indexing release gate pending. See TRISOCMD_CONTENT_VERIFICATION.md. |
| 6 | PARTIAL: 62 Node tests, 85 DB scenarios, 56 Python tests, eight Chromium suites; 13 native marketplace/Storage cases. 57 fresh native Supabase and six local Auth/Mailpit cases verified; hosted/provider/CI/Firefox acceptance remains blocked. |


## PHASE 1 — COMPLETE PAYMENT, CHECKOUT AND ORDER MANAGEMENT

| Requirement | Status |
|---|---|
| Server-generated BTC/LTC invoices | PARTIAL — PR #36; fixtures tested; live service blocked |
| Immutable server-authoritative pricing | PARTIAL — PR #36; fixtures tested; live service blocked |
| Exchange-rate conversion | PARTIAL — PR #36; fixtures tested; live service blocked |
| Invoice expiration | PARTIAL — PR #36; fixtures tested; live service blocked |
| Unique invoice identifiers | PARTIAL — PR #36; fixtures tested; live service blocked |
| Secure TXID submission | PARTIAL — PR #36; fixtures tested; live service blocked |
| Global TXID uniqueness across accounts and orders | PARTIAL — PR #36; fixtures tested; live service blocked |
| Independent blockchain payment verification | PARTIAL — PR #36; fixtures tested; live service blocked |
| Correct address, network and amount validation | PARTIAL — PR #36; fixtures tested; live service blocked |
| Sufficient confirmation checks | PARTIAL — PR #36; fixtures tested; live service blocked |
| Idempotent transaction processing | PARTIAL — PR #36; fixtures tested; live service blocked |
| Duplicate webhook protection | PARTIAL — PR #36; fixtures tested; live service blocked |
| Payment audit logging | PARTIAL — PR #36; fixtures tested; live service blocked |
| Expired/partial/late payments | PARTIAL — PR #36; fixtures tested; live service blocked |
| Safe retries and cancellations | PARTIAL — PR #36; fixtures tested; live service blocked |
| Payment failure and support flows | PARTIAL — PR #36; fixtures tested; live service blocked |
| Buyer/seller/admin order views | PARTIAL — PR #36; fixtures tested; live service blocked |
| Pending, submitted, confirmed, fulfilled, cancelled and disputed statuses | PARTIAL — PR #36; fixtures tested; live service blocked |
| Inventory reservation | PARTIAL — PR #36; fixtures tested; live service blocked |
| Atomic stock updates | PARTIAL — PR #36; fixtures tested; live service blocked |
| Duplicate-purchase protection | PARTIAL — PR #36; fixtures tested; live service blocked |
| Accurate Sold status | PARTIAL — PR #36; fixtures tested; live service blocked |
| Order history | PARTIAL — PR #36; fixtures tested; live service blocked |
| Fulfillment workflow | PARTIAL — PR #36; fixtures tested; live service blocked |
| Dispute management | PARTIAL — PR #36; fixtures tested; live service blocked |
| Transactional notifications | PARTIAL — PR #36; fixtures tested; live service blocked |

## PHASE 2 — COMPLETE MARKETPLACE

| Requirement | Status |
|---|---|
| Seller listing creation | VERIFIED LOCAL — isolated role/Storage/DB/browser checks; hosted rollout pending |
| Mandatory image upload from local gallery | VERIFIED LOCAL — isolated role/Storage/DB/browser checks; hosted rollout pending |
| Secure Supabase Storage | VERIFIED LOCAL — isolated role/Storage/DB/browser checks; hosted rollout pending |
| Multiple listing photos where supported | VERIFIED LOCAL — isolated role/Storage/DB/browser checks; hosted rollout pending |
| Title, price, description and category fields | VERIFIED LOCAL — isolated role/Storage/DB/browser checks; hosted rollout pending |
| Listing editing and deletion | VERIFIED LOCAL — isolated role/Storage/DB/browser checks; hosted rollout pending |
| Listing previews | UNVERIFIED — acceptance pending; see phase evidence |
| Listing approval queue | VERIFIED LOCAL — isolated role/Storage/DB/browser checks; hosted rollout pending |
| Admin approve/decline/remove actions | VERIFIED LOCAL — isolated role/Storage/DB/browser checks; hosted rollout pending |
| Moderation notes | UNVERIFIED — acceptance pending; see phase evidence |
| Seller ownership checks | VERIFIED LOCAL — isolated role/Storage/DB/browser checks; hosted rollout pending |
| Three free listings per day | VERIFIED LOCAL — isolated role/Storage/DB/browser checks; hosted rollout pending |
| Seller Pro privileges and unlimited listings | VERIFIED LOCAL — isolated role/Storage/DB/browser checks; hosted rollout pending |
| Four percent commission records | VERIFIED LOCAL — isolated role/Storage/DB/browser checks; hosted rollout pending |
| Pro seller prioritization | VERIFIED LOCAL — isolated role/Storage/DB/browser checks; hosted rollout pending |
| Listing search | VERIFIED LOCAL — paginated RPC and main/preview 241-listing fixtures; migration/live acceptance pending |
| Category and price filters | VERIFIED LOCAL — paginated RPC and main/preview 241-listing fixtures; migration/live acceptance pending |
| Sorting | VERIFIED LOCAL — paginated RPC and main/preview 241-listing fixtures; migration/live acceptance pending |
| New arrivals | UNVERIFIED — acceptance pending; see phase evidence |
| Featured items | UNVERIFIED — acceptance pending; see phase evidence |
| Seller profiles | VERIFIED LOCAL — isolated role/Storage/DB/browser checks; hosted rollout pending |
| Listing status synchronization | VERIFIED LOCAL — isolated role/Storage/DB/browser checks; hosted rollout pending |
| Sold-out inventory protection | VERIFIED LOCAL — isolated role/Storage/DB/browser checks; hosted rollout pending |
| Responsive product cards | VERIFIED LOCAL — isolated role/Storage/DB/browser checks; hosted rollout pending |
| Loading, empty and error states | VERIFIED LOCAL — paginated RPC and main/preview 241-listing fixtures; migration/live acceptance pending |

## PHASE 3 — AUTHENTICATION, CHAT AND ADMIN

| Requirement | Status |
|---|---|
| Email registration and confirmation | UNVERIFIED — acceptance pending; see phase evidence |
| Password login | UNVERIFIED — acceptance pending; see phase evidence |
| Google OAuth | BLOCKED / UNVERIFIED — service configuration and E2E required |
| Password recovery | UNVERIFIED — acceptance pending; see phase evidence |
| Remember Me | UNVERIFIED — acceptance pending; see phase evidence |
| Persistent sessions | UNVERIFIED — acceptance pending; see phase evidence |
| Refresh-token handling | UNVERIFIED — acceptance pending; see phase evidence |
| Logout | UNVERIFIED — acceptance pending; see phase evidence |
| Expired sessions | UNVERIFIED — acceptance pending; see phase evidence |
| Account permissions | UNVERIFIED — acceptance pending; see phase evidence |
| Buyer/seller conversations | UNVERIFIED — acceptance pending; see phase evidence |
| Real-time message delivery | UNVERIFIED — acceptance pending; see phase evidence |
| Message history | UNVERIFIED — acceptance pending; see phase evidence |
| Inbox | UNVERIFIED — acceptance pending; see phase evidence |
| Unread counters | UNVERIFIED — acceptance pending; see phase evidence |
| Chat notifications | UNVERIFIED — acceptance pending; see phase evidence |
| Mobile layout | UNVERIFIED — acceptance pending; see phase evidence |
| Reconnect and subscription cleanup | UNVERIFIED — acceptance pending; see phase evidence |
| Conversation authorization | UNVERIFIED — acceptance pending; see phase evidence |
| Admin oversight where legitimately permitted | UNVERIFIED — acceptance pending; see phase evidence |
| Product listings | UNVERIFIED — acceptance pending; see phase evidence |
| Marketplace moderation | UNVERIFIED — acceptance pending; see phase evidence |
| Users and sellers | UNVERIFIED — acceptance pending; see phase evidence |
| Orders | UNVERIFIED — acceptance pending; see phase evidence |
| Payment claims | UNVERIFIED — acceptance pending; see phase evidence |
| Support tickets | UNVERIFIED — acceptance pending; see phase evidence |
| Disputes | UNVERIFIED — acceptance pending; see phase evidence |
| Chats | UNVERIFIED — acceptance pending; see phase evidence |
| Seller Pro entitlements | UNVERIFIED — acceptance pending; see phase evidence |
| Product media | UNVERIFIED — acceptance pending; see phase evidence |
| Blog content | UNVERIFIED — acceptance pending; see phase evidence |
| Operational logs | UNVERIFIED — acceptance pending; see phase evidence |

## PHASE 4 — NOTIFICATIONS, EMAIL AND SUPPORT

| Requirement | Status |
|---|---|
| In-site notifications | VERIFIED LOCAL — isolated role/SQL/browser coverage; hosted rollout pending |
| Browser foreground notifications | VERIFIED LOCAL — isolated role/SQL/browser coverage; hosted rollout pending |
| Optional background Web Push with a genuine configured delivery service | BLOCKED / UNVERIFIED — service configuration and E2E required |
| Notification permission controls | VERIFIED LOCAL — isolated role/SQL/browser coverage; hosted rollout pending |
| Notification preferences | VERIFIED LOCAL — isolated role/SQL/browser coverage; hosted rollout pending |
| Duplicate-event prevention | VERIFIED LOCAL — isolated role/SQL/browser coverage; hosted rollout pending |
| Seller order notifications | VERIFIED LOCAL — isolated role/SQL/browser coverage; hosted rollout pending |
| Buyer payment notifications | VERIFIED LOCAL — isolated role/SQL/browser coverage; hosted rollout pending |
| New-message alerts | VERIFIED LOCAL — isolated role/SQL/browser coverage; hosted rollout pending |
| Listing moderation notifications | VERIFIED LOCAL — isolated role/SQL/browser coverage; hosted rollout pending |
| Order cancellation and dispute updates | VERIFIED LOCAL — isolated role/SQL/browser coverage; hosted rollout pending |
| Registration confirmation | BLOCKED / UNVERIFIED — service configuration and E2E required |
| Password reset | UNVERIFIED — acceptance pending; see phase evidence |
| Order confirmation | VERIFIED LOCAL — templates/queue/worker tested; live sending disabled and unverified |
| Payment status | VERIFIED LOCAL — templates/queue/worker tested; live sending disabled and unverified |
| Seller purchase notices | VERIFIED LOCAL — templates/queue/worker tested; live sending disabled and unverified |
| Listing approval/decline | VERIFIED LOCAL — templates/queue/worker tested; live sending disabled and unverified |
| Support replies | VERIFIED LOCAL — templates/queue/worker tested; live sending disabled and unverified |
| Customer contact form | VERIFIED LOCAL — isolated role/SQL/browser coverage; hosted rollout pending |
| Support tickets | VERIFIED LOCAL — isolated role/SQL/browser coverage; hosted rollout pending |
| Ticket history | VERIFIED LOCAL — isolated role/SQL/browser coverage; hosted rollout pending |
| Admin replies | VERIFIED LOCAL — isolated role/SQL/browser coverage; hosted rollout pending |
| Ticket statuses | VERIFIED LOCAL — isolated role/SQL/browser coverage; hosted rollout pending |
| Help Center | UNVERIFIED — acceptance pending; see phase evidence |
| FAQ | UNVERIFIED — acceptance pending; see phase evidence |
| Dispute and refund information | UNVERIFIED — acceptance pending; see phase evidence |

## PHASE 5 — STOREFRONT, CONTENT, DESIGN AND SEO

| Requirement | Status |
|---|---|
| Near-black backgrounds | UNVERIFIED — acceptance pending; see phase evidence |
| Purple accents | UNVERIFIED — acceptance pending; see phase evidence |
| Premium typography | UNVERIFIED — acceptance pending; see phase evidence |
| Modern gaming imagery | UNVERIFIED — acceptance pending; see phase evidence |
| Professional and clean | UNVERIFIED — acceptance pending; see phase evidence |
| Not generic or overly cyberpunk | UNVERIFIED — acceptance pending; see phase evidence |
| Consistent components | UNVERIFIED — acceptance pending; see phase evidence |
| Mobile-first responsive behavior | VERIFIED LOCAL — isolated CMS/role/browser/static-build tests; hosted rollout/indexing pending |
| Main navigation | VERIFIED LOCAL — isolated CMS/role/browser/static-build tests; hosted rollout/indexing pending |
| Hero | UNVERIFIED — acceptance pending; see phase evidence |
| Fortnite categories | UNVERIFIED — acceptance pending; see phase evidence |
| Gaming gear categories | UNVERIFIED — acceptance pending; see phase evidence |
| Digital products | UNVERIFIED — acceptance pending; see phase evidence |
| Featured items | VERIFIED LOCAL — isolated CMS/role/browser/static-build tests; hosted rollout/indexing pending |
| Best sellers | VERIFIED LOCAL — isolated CMS/role/browser/static-build tests; hosted rollout/indexing pending |
| New arrivals | VERIFIED LOCAL — isolated CMS/role/browser/static-build tests; hosted rollout/indexing pending |
| Product cards | VERIFIED LOCAL — isolated CMS/role/browser/static-build tests; hosted rollout/indexing pending |
| Product search | VERIFIED LOCAL — isolated CMS/role/browser/static-build tests; hosted rollout/indexing pending |
| Product detail pages | VERIFIED LOCAL — isolated CMS/role/browser/static-build tests; hosted rollout/indexing pending |
| Photo galleries | VERIFIED LOCAL — isolated CMS/role/browser/static-build tests; hosted rollout/indexing pending |
| Specifications | VERIFIED LOCAL — isolated CMS/role/browser/static-build tests; hosted rollout/indexing pending |
| Approved YouTube reviews | VERIFIED LOCAL — isolated CMS/role/browser/static-build tests; hosted rollout/indexing pending |
| Category filters | VERIFIED LOCAL — isolated CMS/role/browser/static-build tests; hosted rollout/indexing pending |
| Reviews where supported | UNVERIFIED — acceptance pending; see phase evidence |
| Newsletter functionality where configured | UNVERIFIED — acceptance pending; see phase evidence |
| Footer | UNVERIFIED — acceptance pending; see phase evidence |
| Contact links | UNVERIFIED — acceptance pending; see phase evidence |
| Storefront checkout entry points | UNVERIFIED — acceptance pending; see phase evidence |
| Admin article creation | VERIFIED LOCAL — isolated CMS/role/browser/static-build tests; hosted rollout/indexing pending |
| Draft and publish | VERIFIED LOCAL — isolated CMS/role/browser/static-build tests; hosted rollout/indexing pending |
| Article editing | VERIFIED LOCAL — isolated CMS/role/browser/static-build tests; hosted rollout/indexing pending |
| Article deletion | VERIFIED LOCAL — isolated CMS/role/browser/static-build tests; hosted rollout/indexing pending |
| Cover images | VERIFIED LOCAL — isolated CMS/role/browser/static-build tests; hosted rollout/indexing pending |
| Categories | VERIFIED LOCAL — isolated CMS/role/browser/static-build tests; hosted rollout/indexing pending |
| Published article pages | VERIFIED LOCAL — isolated CMS/role/browser/static-build tests; hosted rollout/indexing pending |
| Article SEO metadata | VERIFIED LOCAL — isolated CMS/role/browser/static-build tests; hosted rollout/indexing pending |
| Clean crawlable article URLs | VERIFIED LOCAL — isolated CMS/role/browser/static-build tests; hosted rollout/indexing pending |
| Canonical URLs | VERIFIED LOCAL — isolated CMS/role/browser/static-build tests; hosted rollout/indexing pending |
| Sitemap integration | VERIFIED LOCAL — isolated CMS/role/browser/static-build tests; hosted rollout/indexing pending |
| Sanitized content | VERIFIED LOCAL — isolated CMS/role/browser/static-build tests; hosted rollout/indexing pending |
| Help | UNVERIFIED — acceptance pending; see phase evidence |
| Terms | UNVERIFIED — acceptance pending; see phase evidence |
| Privacy | UNVERIFIED — acceptance pending; see phase evidence |
| Marketplace rules | UNVERIFIED — acceptance pending; see phase evidence |
| Refund policy | UNVERIFIED — acceptance pending; see phase evidence |
| Contact | UNVERIFIED — acceptance pending; see phase evidence |
| Videos | UNVERIFIED — acceptance pending; see phase evidence |
| User account | UNVERIFIED — acceptance pending; see phase evidence |
| Seller profile | UNVERIFIED — acceptance pending; see phase evidence |
| Order history | UNVERIFIED — acceptance pending; see phase evidence |
| Admin pages | UNVERIFIED — acceptance pending; see phase evidence |
| 404 | UNVERIFIED — acceptance pending; see phase evidence |
| robots.txt | VERIFIED LOCAL — isolated CMS/role/browser/static-build tests; hosted rollout/indexing pending |
| sitemap.xml | VERIFIED LOCAL — isolated CMS/role/browser/static-build tests; hosted rollout/indexing pending |
| Canonical URLs | VERIFIED LOCAL — isolated CMS/role/browser/static-build tests; hosted rollout/indexing pending |
| Meta descriptions | UNVERIFIED — acceptance pending; see phase evidence |
| Open Graph tags | UNVERIFIED — acceptance pending; see phase evidence |
| Structured data | UNVERIFIED — acceptance pending; see phase evidence |
| Crawlable product/blog pages | UNVERIFIED — acceptance pending; see phase evidence |
| Broken links | UNVERIFIED — acceptance pending; see phase evidence |
| Redirect behavior | UNVERIFIED — acceptance pending; see phase evidence |
| Staging noindex | UNVERIFIED — acceptance pending; see phase evidence |

## PHASE 6 — COMPLETE WEBSITE AUDIT AND REGRESSION TESTING

| Requirement | Status |
|---|---|
| Broken buttons | VERIFIED LOCAL — bounded regression/role/fixture evidence; hosted acceptance pending |
| Broken links | VERIFIED LOCAL — bounded regression/role/fixture evidence; hosted acceptance pending |
| Failed API calls | VERIFIED LOCAL — bounded regression/role/fixture evidence; hosted acceptance pending |
| Auth loops | VERIFIED LOCAL — bounded regression/role/fixture evidence; hosted acceptance pending |
| Session expiration issues | VERIFIED LOCAL — bounded regression/role/fixture evidence; hosted acceptance pending |
| Missing marketplace items | VERIFIED LOCAL — bounded regression/role/fixture evidence; hosted acceptance pending |
| Broken admin actions | VERIFIED LOCAL — bounded regression/role/fixture evidence; hosted acceptance pending |
| Incorrect payment status | VERIFIED LOCAL — bounded regression/role/fixture evidence; hosted acceptance pending |
| Duplicate orders | VERIFIED LOCAL — bounded regression/role/fixture evidence; hosted acceptance pending |
| Duplicate TXIDs | VERIFIED LOCAL — bounded regression/role/fixture evidence; hosted acceptance pending |
| Duplicate notifications | VERIFIED LOCAL — bounded regression/role/fixture evidence; hosted acceptance pending |
| Inventory race conditions | VERIFIED LOCAL — bounded regression/role/fixture evidence; hosted acceptance pending |
| Chat realtime failures | VERIFIED LOCAL — actual WebSocket delivery/reconnect/history, cross-account and revoked-session denial; hosted acceptance pending |
| Unsafe file uploads | VERIFIED LOCAL — bounded regression/role/fixture evidence; hosted acceptance pending |
| Missing database permissions | VERIFIED LOCAL — bounded regression/role/fixture evidence; hosted acceptance pending |
| Privacy leaks | VERIFIED LOCAL — bounded regression/role/fixture evidence; hosted acceptance pending |
| Unauthorized access | VERIFIED LOCAL — bounded regression/role/fixture evidence; hosted acceptance pending |
| XSS and injection risks | VERIFIED LOCAL — bounded regression/role/fixture evidence; hosted acceptance pending |
| CSRF where applicable | VERIFIED LOCAL — bounded regression/role/fixture evidence; hosted acceptance pending |
| Broken mobile layouts | VERIFIED LOCAL — bounded regression/role/fixture evidence; hosted acceptance pending |
| RTL errors | VERIFIED LOCAL — bounded regression/role/fixture evidence; hosted acceptance pending |
| Accessibility problems | VERIFIED LOCAL — no critical/serious axe findings in eight tested route states; full conformance unclaimed |
| Browser console errors | VERIFIED LOCAL — bounded regression/role/fixture evidence; hosted acceptance pending |
| Unexpected uncaught exceptions | VERIFIED LOCAL — bounded regression/role/fixture evidence; hosted acceptance pending |
| Loading-state bugs | VERIFIED LOCAL — bounded regression/role/fixture evidence; hosted acceptance pending |
| Broken images | VERIFIED LOCAL — bounded regression/role/fixture evidence; hosted acceptance pending |
| Performance bottlenecks | PARTIAL — fixture DOM/overflow/navigation metrics recorded; production field/device acceptance pending |

## Residual implementation work

- Complete every UNVERIFIED row; this run does not meet the entire six-phase acceptance criteria.
- Verify authorized hosted sender/domain, Resend secrets/webhooks, scheduler and VAPID configuration after rollout; delivery infrastructure passes isolated tests and remains disabled. Integrate Auth templates/hooks separately.
- Verify canonical support migration and owner/staff workflows on authorized hosted staging; isolated preservation, history/replies/status/assignment tests pass.
- Author/review actual product media/specifications and published articles, authorize hosted content migration/upload acceptance and review the indexing release gate. Public export/static build and sitemap wiring now pass isolated tests.
- Apply/review the additive marketplace browse migration in an authorized staging rollout; verify the implemented seller/profile/edit and binary Storage workflows on authorized hosted staging. Paginated search/price filters pass local DB/browser tests.
- Review/apply the session/admin authorization migration in an authorized staging rollout; complete user/seller management and operational logs.
- Run isolated real staging signup/confirmation/recovery/OAuth/chat/storage and full buyer/seller/admin workflows.

## Requested end-to-end acceptance matrix

| Workflow | Status |
|---|---|
| 1. Visitor browses store | VERIFIED LOCAL — native SQL/JWT/REST/Storage and/or isolated browser coverage; hosted acceptance pending |
| 2. Customer registers | VERIFIED LOCAL — real signup, confirmation-required denial and Mailpit capture |
| 3. Email confirmation | VERIFIED LOCAL — actual captured local confirmation link; hosted delivery pending |
| 4. Login and Remember Me | VERIFIED LOCAL — native SQL/JWT/REST/Storage and/or isolated browser coverage; hosted acceptance pending |
| 5. Password recovery | VERIFIED LOCAL — real captured recovery, password change and old-password rejection |
| 6. Google OAuth | BLOCKED — provider unconfigured; only safe rejection tested |
| 7. Seller creates listing | VERIFIED LOCAL — native SQL/JWT/REST/Storage and/or isolated browser coverage; hosted acceptance pending |
| 8. Admin approves listing | VERIFIED LOCAL — native SQL/JWT/REST/Storage and/or isolated browser coverage; hosted acceptance pending |
| 9. Buyer searches and opens listing | VERIFIED LOCAL — native SQL/JWT/REST/Storage and/or isolated browser coverage; hosted acceptance pending |
| 10. Buyer messages seller | VERIFIED LOCAL — native SQL/JWT/REST/Storage and/or isolated browser coverage; hosted acceptance pending |
| 11. Buyer submits purchase request | VERIFIED LOCAL — native SQL/JWT/REST/Storage and/or isolated browser coverage; hosted acceptance pending |
| 12. Checkout creates an invoice | VERIFIED LOCAL — synthetic trusted invoice/SQL only; real provider blocked |
| 13. Payment claim submitted | VERIFIED LOCAL — native SQL/JWT/REST/Storage and/or isolated browser coverage; hosted acceptance pending |
| 14. Verified simulated transaction | VERIFIED LOCAL — native SQL/JWT/REST/Storage and/or isolated browser coverage; hosted acceptance pending |
| 15. Seller notification | VERIFIED LOCAL — native SQL/JWT/REST/Storage and/or isolated browser coverage; hosted acceptance pending |
| 16. Stock transition | VERIFIED LOCAL — native SQL/JWT/REST/Storage and/or isolated browser coverage; hosted acceptance pending |
| 17. Order fulfillment | VERIFIED LOCAL — native SQL/JWT/REST/Storage and/or isolated browser coverage; hosted acceptance pending |
| 18. Cancellation | VERIFIED LOCAL — native SQL/JWT/REST/Storage and/or isolated browser coverage; hosted acceptance pending |
| 19. Dispute | VERIFIED LOCAL — native SQL/JWT/REST/Storage and/or isolated browser coverage; hosted acceptance pending |
| 20. Support ticket | VERIFIED LOCAL — native SQL/JWT/REST/Storage and/or isolated browser coverage; hosted acceptance pending |
| 21. Admin moderation | VERIFIED LOCAL — native SQL/JWT/REST/Storage and/or isolated browser coverage; hosted acceptance pending |
| 22. Pro seller permissions | VERIFIED LOCAL — native SQL/JWT/REST/Storage and/or isolated browser coverage; hosted acceptance pending |
| 23. Cross-account security tests | VERIFIED LOCAL — native SQL/JWT/REST/Storage and/or isolated browser coverage; hosted acceptance pending |
| 24. Logout and session cleanup | VERIFIED LOCAL — native SQL/JWT/REST/Storage and/or isolated browser coverage; hosted acceptance pending |

## Supabase integration continuation

Full staging public-schema/ACL/Storage-policy snapshot restored with synthetic historical orders. Phase 1 and browse compatibility pass locally; authorization fixes and 18 embedded full-schema scenarios and 20 real local Supabase scenarios cover buyer/seller/admin isolation, quota concurrency, Pro expiry, moderation, chat, inventory/checkout and revocation. Hosted migrations/functions remain unchanged; see TRISOCMD_SUPABASE_VERIFICATION.md.

Marketplace/admin continuation: additive workflow migration, 241-row cross-seller queue and own history, actual local PNG authorization/type/size tests, canonical cancellation retries, 4% commission, Pro expiry, chat read watermark/send dedup and mobile RTL are covered. See TRISOCMD_MARKETPLACE_VERIFICATION.md. No hosted migrations or payment activation occurred.

Communications continuation: VERIFIED LOCAL — event/recipient/channel deduplication, server unread watermarks/preferences, foreground permission controls, generic Web Push architecture, fenced/retry-safe email leases, signed delivery events and redacted admin logs. Existing support model now covers ticket/reply retries, private history, staff assignment/status and order-linked disputes. 17 native local scenarios use real Auth/JWT/REST and intercepted Resend. Live delivery/hosted realtime remain BLOCKED / UNVERIFIED; see TRISOCMD_COMMUNICATIONS_VERIFICATION.md.

Storefront/content continuation: see TRISOCMD_CONTENT_VERIFICATION.md. Read-only staging public snapshot has three products and no published articles; eight static content pages build without hosted writes. Sixth migration preserves history, hardens content roles and creates an admin-uploaded public marketing-image bucket. New gallery/spec/editor/search/RTL and script-free SEO tests pass; no production-readiness claim.

Phase 6 review (2026-11-12): hosted baseline matches local columns/constraints/policies/functions fingerprints; all six migrations and rollback pass together. 57 real native scenarios plus six local Auth/Mailpit flows pass. New payload, notification read race, accessibility, Playwright advisory and security-scanner failure fixes are tested. Production remains NO-GO; read the consolidated release-readiness and external-dependency documents. CI queued is not a passing result.


Recovery preparation (2026-11-20): owner reports PG17 custom backup/listing/public extraction; full owner-archive recovery and Storage bytes remain unverified. New local-only restore/migration-rollback runner and offline object manifest verifier are tested with synthetic data. See [Windows recovery procedure](TRISOCMD_WINDOWS_RECOVERY.md) and [current readiness/owner actions](TRISOCMD_RELEASE_PREPARATION.md). Historical hosted counts/checks above are dated 2026-11-12; recheck before an approved rollout. No hosted write/deployment/merge or provider activation.
