# Account Order Center — 2026-12-06

PR #37 continues PR #36. Customer order management now lives only in Account → My orders / existing tracking buttons. Removed the storefront-appended form and legacy tracking modal; checkout tracking links preserve the actual order ID. Existing dedicated admin order management remains intact.

Canonical `tc42_orders`, `phase1_transition`, `phase1_submit_claim`, `TrisoOrders` subscriptions and RLS are reused. Buyer/seller queries remain explicitly scoped; stale account/token responses are rejected. No schema, policy, Auth, Live Support, provider or historical-record change. No demo records ship.

EN/FA/AR: five summary groups, ID/product search, all real status filters, client pagination after complete server pagination, buyer/seller cards, details, delivery notes, available history, confirmed cancellation/dispute/fulfillment actions, support links and unverified payment-reference review. Completed means `fulfilled`, never merely `paid`. Payment collection/payout/escrow remain disabled.

## Focused evidence

- 84 Order Center Chromium scenarios across main/preview, including >100 authorized records, foreign-row rejection, detail/list exclusivity, order-specific deep links, failure retention, restricted history, action confirmation, claims, seller fulfillment, logout races and account navigation. 48 rendered list/detail screenshots at 390/768/1365/1920 in EN/FA/AR; inspected desktop/mobile RTL screenshots. No new Order Center axe WCAG A/AA violations in tested details.
- 58 existing account-dashboard browser scenarios; existing Phase 1 browser suite (canonical claims/invoices, disabled provider, idempotency, logout); 34 checkout browser scenarios with specific-order tracking; 33 Support Center scenarios including tracking links. HTTP fixtures only, all external writes intercepted.
- 27 disposable PostgreSQL scenarios using the existing SQL/RPCs and actual buyer/seller/other/admin roles. New detail-boundary assertions verify foreign order/event denial, seller claim privacy, buyer creation-only history and admin audit visibility.
- Eight focused Node account-model/support-route tests; syntax and diff checks. No full-site audit or hosted data mutation.

## Backend limits and hosted acceptance

Existing event RLS intentionally exposes only a buyer's own `order_created` events; sellers cannot read private audit details. The UI explains limited history and also shows buyers their own reference records. A complete customer status timeline would require a separately reviewed, sanitized history RPC/policy; no broad audit access was added. Seller identity uses the stored seller account ID because orders do not contain a reliable seller display-name snapshot.

Hosted acceptance still required with dedicated staging accounts: Account → My orders; compare records and amounts, search/filter, refresh/reopen an order, follow a checkout-specific tracking link, confirm another account cannot access it, then use an authorized synthetic order to check cancel/dispute/reference review and seller delivery. Verify linked Support opens with the same order ID. Never submit funds or TXIDs. Isolated browser/SQL results do not prove hosted JWT/network acceptance.

Deploy only the existing owner-private staging Site from the committed branch, with `noindex,nofollow` and staging-only Supabase/CSP. No migrations/functions or production deployment are required.
