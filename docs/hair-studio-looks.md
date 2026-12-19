# Hair Studio: AI looks and credits

The Hair Studio template shows each wig on a person, in a ring of cut-out
models with a 360° spin. Owners don't have photos like that, so the
dashboard makes them: the owner uploads a wig photo, an image model puts it
on a model, the background is removed, and the owner approves the result
before it appears on the site.

## Credits

Making a look costs money (about $0.03 to $0.07 of model time), so it's paid
for with credits, in US dollars.

| | |
| --- | --- |
| Welcome credit | $5, once per business, granted when the billing page first loads |
| Price of one look | $0.50 (`LOOK_PRICE_CENTS`) |
| Top-up | $5 minimum, $100 maximum, whole dollars; buttons for $5, $10, $20 |
| Templates | Only `hair-studio` (`AI_CREDIT_TEMPLATES`) |

Constants and pure helpers: `packages/shared/src/credits.ts`.
Server writes: `packages/shared/src/credits-sync.ts`.

### Ledger

`public.ai_credit_entries` (migration `20261219100000_ai_credits`). One row
per change; the balance is the sum of `amount_cents`.

- `welcome` +500, at most one per business (partial unique index).
- `top_up` +amount, needs a unique `stripe_checkout_session_id`.
- `look_charge` negative, written by `charge_ai_credits`, which locks the
  business and refuses a charge above the balance.
- `look_refund` positive, when a look fails after it was charged.

Owners read their own rows (RLS). Only the service role writes or calls the
functions.

### Buying credits

"Add $N" on the billing page calls `startCreditsCheckout`, a one-off Stripe
Checkout payment on the Glam Site Studios account (our revenue, rule 9).
Metadata: `kind=ai_credits`, `creditBusinessId`, `amountCents`.

The credit is added by whichever arrives first, both idempotent:

1. the Stripe webhook (`checkout.session.completed`, apps/web), or
2. the billing page on return (`?credits=added&session_id=…`).

`addCreditsFromSession` checks the session is paid, in USD, and that the
amount paid matches the metadata before writing.

## Making a look (not built yet)

Planned flow, waiting on the model test and the background-removal choice:

1. Owner uploads a wig photo on the product form and presses "Create look".
2. A `look_jobs` row is created and `charge_ai_credits` takes $0.50.
3. The server asks an image model on the Vercel AI Gateway for a model
   wearing that wig (portrait, plus an 8-angle turntable sheet for the spin).
4. The background is removed and the images are cut and saved to
   `site-media/{businessId}/looks/…` (same steps as
   `apps/web/scripts/prepare-look-photos.py`).
5. Owner approves or tries again. If generation fails, a `look_refund`
   returns the credit.
