# Namaa BannAi: the problem it solves (brief for the story)

Who: a Salla store owner (small or mid-size, usually running the store alone or with one helper).
Where: BannAi is the Salla marketplace's "build or install an app for your store" platform
(bannai-marketing, bannai/README.md). Namaa is a ready-made app from the BannAi store.

## The problem

The shopper is already in the store, and the order still ends with one item.
The owner's only lever to grow the order is a discount, and a discount that the shopper
doesn't see until the cart gives no reason to add a second item.

Sources in the repos:
- `app-gaps/bundles-prompt-ar.md`: "raise average order value: the shopper is already in the store,
  we give them a reason to buy more". Prices come from the store's own special offers; the widget shows the same numbers.
- `agent-platform/skills/store-api/glossary.md`: a Salla special offer "applies by itself in the cart,
  with no code"; `order-money/scenarios.md`: "offers are made in the dashboard" (buy X get Y, quantity, category).
  So the discount lives in the dashboard and the cart, away from the product page where the shopper decides.

What the owner does today (the pain, as framing, not a statistic):
- Each offer type is a separate setup, and none shows on the product page.
- A "bought together" deal, a pick-your-own bundle, an add-on or an upgrade means a developer or a custom theme change.
- Prices shown by hand can drift from what the cart really charges.

## What Namaa changes (only what the listing says)

- Ready-made offers inside the store: nine types, including quantity discounts, "bought together" bundles,
  add-ons (free or discounted, added in one tap), upgrade to a better product, free gift with a progress bar,
  cart recommendations, and "build your bundle" (shopper picks pieces, cheapest-item discount, live preview).
- The discount applies automatically.
- Widgets take the store's colors and wording, in Arabic and English.

## Not verified (confirm with the team before claiming)
- Whether Salla's own storefront shows special offers on the product page (assumed: mainly in the cart).
- Any number (order value uplift, conversion): none exists in the repos, so none is claimed.

## Story angle
The one-item cart: the shopper adds one dress and leaves, while three dresses would have fit.
The owner sees only single-item orders and has a discount that nobody notices in time.
Characters: the store owner (problem), the shopper (the moment the offer shows up).
