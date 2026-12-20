# Hair Studio: AI looks and credits

The Hair Studio template shows each wig on a person, in a ring of cut-out
models with a 360° spin. Owners don't have photos like that, so the
dashboard makes them: the owner uploads a wig photo, an image model puts it
on a model, the background is removed, and the owner approves the result
before it appears on the site.

## Buying the template

Hair Studio is a premium template: **$60 once** (`priceCents` in
`packages/shared/src/templates.ts`), and the purchase includes **$5 of AI
credit**. Free templates switch straight away; a premium one shows **Buy for
$60** on its details page in the dashboard (`/templates/hair-studio`).

1. `startTemplateCheckout` (`apps/dashboard/src/app/(owner)/website/actions.ts`)
   opens a one-off Stripe Checkout on the Glam Site Studios account (rule 9).
   Metadata: `kind=template_purchase`, `templateBusinessId`, `templateId`.
2. `recordTemplatePurchase` (`packages/shared/src/template-purchases-sync.ts`)
   checks the session is paid, in USD, at the template's price, then writes
   `public.template_purchases` (unique per business and template, and per
   session) and grants the welcome credit. Run by whichever comes first: the
   Stripe webhook, or the details page on return
   (`?purchase=done&session_id=…`, `completeTemplatePurchase`), which also
   switches the site to the template.
3. `saveTemplate` refuses a premium template the business hasn't bought
   (`canUseTemplate`). A site already on Hair Studio keeps it.

## Credits

Making a look costs money (about $0.03 to $0.07 of model time), so it's paid
for with credits, in US dollars.

| | |
| --- | --- |
| Welcome credit | $5, once per business, granted with the Hair Studio purchase |
| Price of one look | $0.50 (`LOOK_PRICE_CENTS`) |
| Price of one 360° spin | $1.50 (`SPIN_PRICE_CENTS`) |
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

### The AI credits page

`/ai-credits` in the dashboard (in the sidebar under Products for Hair Studio
sites) shows the balance, what it buys, every ledger entry with what it paid
for (`creditEntryLabel`: "Look for Bob wig", "360° spin for Bob wig",
refunds, top-ups, the included credit) and the top-up buttons. The billing
page links to it.

### Buying credits

"Add $N" on the AI credits page calls `startCreditsCheckout`, a one-off Stripe
Checkout payment on the Glam Site Studios account (our revenue, rule 9).
Metadata: `kind=ai_credits`, `creditBusinessId`, `amountCents`.

The credit is added by whichever arrives first, both idempotent:

1. the Stripe webhook (`checkout.session.completed`, apps/web), or
2. the AI credits page on return (`?credits=added&session_id=…`).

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
| `LOOK_IMAGE_MODEL` | Optional. Overrides the Gateway image model. |
| `SPIN_VIDEO_MODEL` | Optional. Overrides the Gateway video model for spins. |

Without the keys the button answers "Creating looks isn't switched on yet."
The page allows 120 seconds for the request (`maxDuration`).

## Making a 360° spin

Below the owner's own "360° view" upload, Hair Studio products get **Make
360° spin ($1.50)** (`SPIN_PRICE_CENTS`). A video takes minutes, longer than
a request may run, so it happens in three steps (`apps/dashboard/src/lib/spins.ts`):

1. **Start** (`createSpin` → `startSpinJob`). Adds a `look_jobs` row with
   `kind = 'spin'`, charges one spin, and starts an image-to-video job on the
   AI Gateway (`SPIN_VIDEO_MODEL`, default `google/veo-3.1-fast-generate-001`,
   8 s, 9:16, no audio) with `spinPrompt()`: the camera circles once while the
   model stands still. The start picture is the raw AI portrait behind the
   product's approved look (it has the plain studio backdrop), else the
   product photo. The video job reference is saved in `video_operation`.
2. **Wait** (`checkSpin` → `checkSpinJob`, every 6 s from the browser). When
   the video is done it is copied to `site-media/{businessId}/looks/{jobId}.mp4`
   (`video_url`). The owner can leave; reopening the form resumes from the
   job row. No video after 20 minutes counts as a failure.
3. **Cut** (browser, then `finishSpin` → `finishSpinJob`). The browser takes
   36 evenly spaced frames from the video, exactly as for an uploaded
   turntable video, and uploads them to the business's folder. The server
   checks every URL is in that folder, removes each frame's background with
   BiRefNet (6 at a time) to `looks/{jobId}/spin-NN.webp`, and marks the
   job `ready`.

Any failure after the charge marks the job `failed` and refunds the spin.
The owner drags through the preview, then **Use this spin** (`approveSpin`:
the frames become the product's `spin_frames`) or **Discard**.

**Cost per spin** at Gateway list prices (Dec 2026): Veo 3.1 Fast without
audio is $0.10 a second, so 8 s is $0.80, plus 36 BiRefNet calls billed by
fal per compute second (check fal's usage page after the first spins). Set
`SPIN_VIDEO_MODEL` to try others, e.g. `google/veo-3.1-lite-generate-001`
($0.03/s at 720p) or `klingai/kling-v2.6-i2v` ($0.042/s standard, 5 or 10 s);
re-check the price if the default changes.
