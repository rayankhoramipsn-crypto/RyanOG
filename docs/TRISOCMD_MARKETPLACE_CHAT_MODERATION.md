# Marketplace conversation enforcement — 2026-12-07

## Hosted corrective rollout — 2026-12-11 (Asia/Tehran)

Owner explicitly approved this rollout. Only TRISO TEST `cxtytbjvdlngahytfilr` was accessed; production was not accessed. The sections below record earlier preparation and do not describe the current deployment state.

- Approved application source: PR #37 `6f967c2ba25556fd31c8166aeb10a5fe510b9ae2`, preserving PR #36 dependency. Existing four green CI workflows were reused.
- Target confirmed by the project API: **TRISO TEST**, ACTIVE_HEALTHY, PostgreSQL 17.11. Fresh checks matched all 30 reviewed prerequisite/order/support function bodies, ACLs, required columns, policies and original triggers. No naming collisions. Recovery remains stop-on-error/transaction rollback before commit and a reviewed forward correction after commit; no automatic downgrade, history repair or hosted restore.
- Applied exactly `20261208110000_marketplace_restrictions_correction.sql`, recorded as **`20261211163625 marketplace_restrictions_correction`**. Stored query SHA-256 `f61f11db9146948fc7bdd700d50772b5cdc830b2dc6f4b302cce30aa10a469d8` equals the approved payload. No other migration or Edge Function was applied/deployed.
- Original moderation is already recorded as `20261208135406 marketplace_chat_moderation`, with stored SQL matching the original repository file. It was not replayed or repaired. Earlier missing-history statements are superseded.
- Immediate before/after aggregate row fingerprints matched across **all 39 public tables**, `storage.objects` and selected non-secret Auth identity metadata: **41/41 unchanged**. No existing record was rewritten by this migration. This is preservation evidence, not an end-to-end functionality claim.
- All **19** deployed function bodies/search paths matched the reviewed correction, private helpers remained uncallable by ordinary client roles, all **three** new enforcement triggers were enabled, all **three** new Storage policies were RESTRICTIVE, and evidence tables had **zero** direct client/worker grants. The current critical-security check completed with no critical findings; this is not a claim that every advisory severity is clean.
- Hosted pure classifier checks passed **77/77**: 35 prohibited EN/FA/AR examples, 38 allowed/false-positive examples, two wallet cases, a full TXID boundary and redacted-credential detection. These actual SQL calls did not deliver messages, create flags or restrict any account. They are not substitutes for authenticated chat acceptance.
- Private frontend deployment **succeeded**: `appgdep_6b1c42cf95f8819184da93017df7ee40`, Site source commit `3a540a79c6d0d3506b44f588cdc79ac0c4c40892`, application source pinned above. URL: https://trisocmd-staging-review.rayankhoramipsn.chatgpt.site . Owner-only audience, staging-only Supabase destinations, CSP and noindex were preserved. The staged changed assets/entrypoints match the approved application source. No new payment, payout, email or push provider was activated.

### Hosted acceptance — incomplete, do not mark the phase complete

The Cloud shell's HTTPS CONNECT to the staging Supabase host returned **403**. A request to add only the staging API and private frontend hostnames was cancelled; subsequent environment status still shows no custom allowed hosts. No dedicated staging-account login or staging Auth-admin credential is bound. No dedicated account was created, no customer account was impersonated, and no real-account moderation action was performed.

Pending: actual authorized message delivery/non-delivery and false positives; warning/history; temporary suspension; manual permanent ban; same-session Restore; direct JWT/REST bypass denial; actual private Storage upload/delete denial and retained bytes; existing order/support operations and cross-account isolation; responsive EN/FA/AR browser states; actual one-hour expiry. Earlier local native/browser results remain valid isolated evidence, not hosted acceptance.

Next owner-side prerequisite: permit only `cxtytbjvdlngahytfilr.supabase.co` and `trisocmd-staging-review.rayankhoramipsn.chatgpt.site` in this Cloud environment and supply dedicated staging test access through secure environment bindings, or run the approved dedicated-account acceptance from the owner's browser. Never send passwords, access tokens or real verification links in chat. Resume tests on the already-applied correction; do not apply it again. For expiry, use the minimum supported one-hour suspension and verify automatic restoration after server expiry without editing the database clock/duration. Retain dedicated test records and audit evidence.

## Corrective review — 2026-12-08 (Asia/Tehran)

**Current hosted facts:** read-only inspection of TRISO TEST confirms the original chat moderation tables/functions/triggers are present. Its migration-history row is absent; the earlier unapplied statements below are historical. Do not reapply the original CREATE script or repair migration history to force a rollout. No hosted migration, user restriction or business record was modified in this task.

**Confirmed root causes:**

- `market_chat_moderate` returns `void`. Sanitized staging logs show successful 200/204 responses, while the admin client unconditionally used `response.json()`. An empty successful response threw a parse error and displayed a false failure, skipping history refresh. Old browser mocks returned JSON `null`, masking the real HTTP contract. The failure was reproduced with an empty response before fixing it.
- `market_chat_violation` recognized a narrow phrase/channel list. Read-only synthetic probes returned NULL for explicit English wallet/outside-platform requests and Persian outside-site transactions. Negated warnings such as “Please do not send payments on Telegram” were falsely flagged. Escaping was checked and is **not** the cause.
- Suspension was chat-only: `market_account_guard` tested `state='banned'`, and some RPC retry fast paths returned before table triggers ran. Seller media/public profiles and private Storage writes lacked the marketplace restriction gate. Existing clients did not periodically refresh restriction capability, so a restored user could retain a disabled Send control until reopening/signing in.

**Proposed migration:** `supabase/migrations/20261208110000_marketplace_restrictions_correction.sql` — REVIEW ONLY, NOT APPLIED. It requires the existing original six migrations plus original chat moderation objects; it is independent of the pending avatar and review-quote migrations. It replaces canonical RPC definitions without changing signatures, grants, pricing or payment rules. Applied historical migration files are unchanged.

The correction:

- Normalizes Unicode, Persian/Arabic letter variants, diacritics and formatting characters; preserves clause boundaries; matches explicit requests and avoids broad substring matches. The corpus currently contains 35 prohibited examples and 38 allowed warnings/questions. Text detection only blocks/flags delivery; it never creates a suspension or permanent ban. Heuristics cannot guarantee interpretation of all ambiguous/obfuscated language.
- Uses ordered transaction locks and fresh backend checks for both participants. Temporary suspension and permanent bans deny new marketplace listings/edits, conversations/messages, purchase requests, new canonical marketplace orders, seller public-profile/media changes and market-gallery writes. Checks precede retry fast paths and also cover granted direct table operations. Additional Storage policies are restrictive; existing ownership, session and MIME rules remain.
- Keeps existing order reads, canonical order lookup, cancellation/dispute/fulfillment workflows, safe listing withdrawal, request cancellation, Auth and Support available. No existing product/order/chat/evidence row is rewritten. Staff review/restore is explicit and audited; automatic detection cannot permanently ban anyone.
- Adds authenticated own-account status only; private evidence/helper functions remain inaccessible to ordinary users and support-only staff. Status expiry is evaluated per statement; restore works with the same JWT/session.

**Frontend correction:** accepts empty 200/204 acknowledgements only for the void moderation RPC, validates JSON for read RPCs, displays safe error codes and specific role/validation/self-review/unknown-outcome diagnostics without SQL details, and distinguishes “action accepted, refresh unavailable” from a failed action. Hours are required only for temporary suspension. The marketplace polls own restriction and open-conversation status every 3.5 seconds, refreshes on focus/visibility, fails closed on chat status failure and clears old-account data. Existing v1 chat-only capability is labeled honestly; v1/v2 compatibility permits frontend-first staging rollout without falsely claiming marketplace-wide enforcement.

**Verification scope:** isolated PostgreSQL tests apply the original chain and correction, test rollback/history preservation, EN/FA/AR positives/false positives, seller and buyer restrictions, cached request/new-order bypasses, direct media/profile/Storage operations, RLS-filtered zero-row DELETE denial (or the native Storage prohibition on direct SQL deletes), Storage API denial with retained historical bytes, expiry, manual permanent ban/restore, concurrent restrictions and preserved support/order workflows. Native CI also runs actual local Supabase JWT/REST and binary Storage denial. Controlled browser tests cover empty HTTP acknowledgements, canonical history refresh, diagnostic codes, same-session remote suspend/restore, network failure, privacy and rendered EN/FA/AR layouts. These are isolated tests, not hosted acceptance of the corrective migration. Exact current test/CI results are recorded in the task delivery.

**Approval boundary / ordered rollout:**

1. Review the correction and explicitly approve it for **TRISO TEST (`cxtytbjvdlngahytfilr`) only**. Existing original chat objects are prerequisites; do not re-run their CREATE script, use a blind push, repair history, apply other deferred migrations or target production.
2. Publish the compatible corrected frontend to private staging, then apply this one approved corrective migration transactionally. Frontend-first fixes empty-response diagnostics and supports both capability versions; it does not claim that backend-wide restrictions exist before installation.
3. Verify object/grant/policy prerequisites and unchanged historical counts. With dedicated staging accounts, test normal chat, synthetic prohibited requests, Suspend, direct RPC denial, existing Order Center/Support, expiration, Ban and Restore using the same sessions. Verify new media uploads are denied during restriction and resume after Restore. Never send real payments or private credentials.

No new migration was executed, no frontend/Edge deployment was performed in this task, production was not accessed and providers remain disabled. Hosted acceptance remains pending the approved migration and frontend rollout.

## Earlier implementation record — 2026-12-07

Staging only, PR #37 based on PR #36. No hosted migration or Edge Function deployment is authorized by this task.

## Confirmed checkout diagnosis

Read-only inspection of TRISO TEST's deployed `store-crypto` version 6 confirms it lacks the newer capability response. Its unconfigured provider does not establish supported coins/networks. The authorized HTTPS attempt was inaccessible from this environment; it was not repeatedly retried. The frontend now distinguishes an unconfigured provider, missing metadata, unsupported adapter capabilities and a failed availability request. No fallback coin list or addresses are fabricated. Explicit supported native BTC/LTC metadata enables selection and safe restoration; unsupported combinations are rejected. The existing 10% calculation remains an estimate unless the pending read-only server quote is installed and validated. No payable quote or provider activation is claimed.

## Source implementation and safe staging behavior

- Marketplace conversation rules, Report Message / Report User, private report feedback and warning/restriction status are localized EN/FA/AR. The chat action is clearly **View listing / official checkout** and returns to the existing details/rules/canonical checkout path. Messages cannot create orders, invoices, payment confirmation, delivery or escrow actions.
- Sending requires a fresh, participant-authorized `market_chat_status` capability before every submission. An absent, invalid or unreachable backend pauses sending; history and checkout remain available. A blocked RPC's null result is never displayed as Sent; the draft remains. A busy guard prevents overlapping submissions, and late responses cannot clear another account's draft.
- Until the migration is approved and installed on TRISO TEST, hosted marketplace sending/reporting/moderation will be unavailable. This is a deliberate safe boundary, not a claim that frontend checks supervise the hosted database. Support and Live Support are separate and unchanged.
- Administrator controls mount in existing account/admin entrypoints. Server-verified admins can review private flags/evidence, open the existing read-only conversation viewer, inspect action history, warn, suspend for 1–720 hours, ban marketplace participation, restore access, dismiss and reopen flags. Ban requires explicit confirmation. No automatic suspension or ban follows a text match.

## Approval-required migration

`supabase/migrations/20261207110000_marketplace_chat_moderation.sql` requires the existing original six migrations, including active-session authorization, retry-safe marketplace messaging and notifications. It is independent of the deferred avatar and checkout-quote migrations. It is added to the recovery tool's explicit deferred inventory; the original six-migration backup drill never silently executes it.

The transaction adds private RLS-enabled flags, restrictions and append-only action records. Direct client/anonymous/worker grants on evidence are denied; administrator read/write RPCs re-check the live persisted admin role. Buyers/sellers can report only the actual counterparty in their own conversation; a message report snapshots canonical evidence. Report retries deduplicate, and new reports are capped per user/day.

A table-level guard covers retry-safe and legacy send RPCs plus direct inserts if a grant is later added. Obvious external payment instructions, wallet addresses and explicit credential sharing are suppressed before message/notification delivery. Suppression returns no inserted ID rather than raising after the audit insert (which would roll back the flag). Credential evidence is redacted. Flags deduplicate; ordinary references to a game/Discord and official-checkout questions are allowed. Heuristics cannot detect all obfuscation or intent: private reporting, human review and reversal remain necessary.

Suspension/ban checks precede the retry fast path. Per-user transaction locks serialize restriction changes against message writes. Marketplace bans also deny new listings, requests and marketplace orders; existing order management/history, Auth identities, support tickets and support chats are preserved. **This is not a Supabase Auth-wide ban or deletion.** It does not change `triso_active_user`, historical migrations, existing RLS or payment infrastructure. Restore removes only the current marketplace restriction; audit history and evidence remain.

## Verification and next owner acceptance

Isolated full-schema PostgreSQL tests cover rollback/history preservation, buyer/seller messages, no order side effects, blocked-message audit/no recipient notification, legacy/direct-insert restrictions, reports, support/customer/forged-admin denial, warning/suspension/expiry/ban/restore, private reads and stale admin revocation. The same cases include actual local JWT/REST acceptance in native Supabase CI. Controlled browser tests cover main/preview chat and admin entrypoints, reports, fail-closed missing/suspended backends, null-send handling, official checkout navigation, late account responses and responsive EN/FA/AR screenshots. These are isolated fixtures, not hosted customer acceptance.

Owner actions, in order:

1. Review and explicitly approve the single moderation migration for TRISO TEST; apply that file transactionally and verify the status/report/admin RPCs, trigger presence and unchanged historical counts. Do not use a blind push or apply the other deferred migrations implicitly.
2. With dedicated buyer/seller/admin staging accounts, verify ordinary chat, a clearly synthetic prohibited request that is not delivered, the private flag, Report Message/User, warnings, suspension/direct-RPC denial, restore and the existing Support appeal route. No actual funds, wallets or customer data are needed.
3. If coin selection is required, separately approve the source capability GET update to `store-crypto` and supply independently verified, supported provider configuration through secure configuration. Metadata alone does not activate payments. The existing review-quote migration needs separate approval; promotion funding/ledger, atomic quote-to-invoice and provider verification remain blockers. Keep financial holds enabled throughout.

The frontend is safe to deploy privately without either hosted approval: its unavailable states are explicit. It does not make the current hosted legacy messaging endpoints safe by itself; that guarantee begins only after the backend migration is installed and independently accepted.
