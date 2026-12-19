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

## Making a look

On the product form (Hair Studio only, saved products with a photo) the
owner presses **Create look ($0.50)**. `createLook` in
`apps/dashboard/src/app/(owner)/products/actions.ts` checks ownership, then
`runLookJob` in `apps/dashboard/src/lib/looks.ts`:

1. Adds a `look_jobs` row (`working`) and charges one look with
   `charge_ai_credits`. Out of credits: the job is marked `failed` and the
   owner is sent to Billing.
2. Sends the wig photo and `lookPrompt()` to the image model on the Vercel
   AI Gateway (`LOOK_IMAGE_MODEL`, default `google/gemini-3-pro-image`, 3:4).
3. Saves the raw picture to `site-media/{businessId}/looks/{jobId}-raw.*`
   and sends its URL to fal's BiRefNet v2 (`Portrait`, WebP).
4. Saves the cut-out to `site-media/{businessId}/looks/{jobId}.webp` and
   marks the job `ready`.
5. Any failure after the charge marks the job `failed` and writes one
   `look_refund` (unique per job).

The owner then picks **Use this look** (`approveLook`: the cut-out becomes
the product photo, job `approved`), **Discard** (`rejectLook`, credit kept
because the model was paid for), or **Try again** (a new job, another look).

### Environment (dashboard project on Vercel)

| Variable | What |
| --- | --- |
| `AI_GATEWAY_API_KEY` | Vercel AI Gateway key. Not needed on Vercel when OIDC is on (`VERCEL_OIDC_TOKEN`). |
| `FAL_KEY` | fal.ai API key for background removal. |
| `LOOK_IMAGE_MODEL` | Optional. Overrides the Gateway model. |

Without the keys the button answers "Creating looks isn't switched on yet."
The page allows 120 seconds for the request (`maxDuration`).

### Not yet

The 360° spin (an 8-angle turntable sheet cut into frames) is still made by
hand with `apps/web/scripts/prepare-look-photos.py`. See `docs/follow-ups.md`.
