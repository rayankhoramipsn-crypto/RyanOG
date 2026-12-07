# Marketplace conversation enforcement — 2026-12-07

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
