"use client";

/* eslint-disable @next/next/no-img-element -- storage URLs at unknown sizes */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Loader2, Lock, Minus, Plus, ShoppingBag } from "lucide-react";
import {
  CHECKOUT_FIELDS,
  MAX_ITEM_QUANTITY,
  addressLines,
  addressRules,
  checkDetails,
  type CheckoutDetails,
  type CheckoutErrors,
  type CheckoutField,
  type Quote,
  type QuoteLine,
} from "@glamsite/shared/checkout";
import { formatMoney } from "@glamsite/shared/format";
import { useCart, type CartItem } from "@/lib/cart";
import { readCheckout, writeCheckout } from "@/lib/checkout-storage";
import { imageSources } from "@/templates/media";

type Step = "details" | "review";

const STEPS = ["Details", "Review", "Payment"];

const PRIMARY =
  "flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--brand)] px-6 text-center font-medium text-[var(--brand-ink)] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none " +
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#252321]";
const FOCUS = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#252321]";
const TEXT_BUTTON = `-mx-2 inline-flex min-h-11 items-center rounded px-2 text-sm font-medium underline underline-offset-4 ${FOCUS}`;
const CARD = "rounded-2xl border border-[#E4E0DB] bg-white";
const MUTED = "text-[#6B6560]";

/**
 * Product checkout for every template with a shop: details, then review, then
 * Stripe. The basket comes from useCart; names, prices and totals always come
 * from the server (/api/shop/quote), never from the saved basket.
 */
export function CheckoutFlow({
  slug,
  businessName,
  currency,
  homeCountry,
  countries,
  shopHref,
}: {
  slug: string;
  businessName: string;
  currency: string;
  homeCountry: string;
  countries: { code: string; name: string }[];
  shopHref: string;
}) {
  const cart = useCart(slug);
  const [step, setStep] = useState<Step>("details");
  const [details, setDetails] = useState<CheckoutDetails>({
    name: "", email: "", phone: "", line1: "", line2: "", city: "", region: "", postcode: "", country: homeCountry,
  });
  const [errors, setErrors] = useState<CheckoutErrors>({});
  const [restored, setRestored] = useState(false);
  const [cancelled, setCancelled] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const checkoutKey = useRef("");
  const busy = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const form = useRef<HTMLFormElement>(null);

  const { quote, state: quoteState, setQuote, retry } = useQuote(slug, cart.items, cart.ready);

  // Pick up where this tab left off: after a refresh, or back from a cancelled payment.
  useEffect(() => {
    const saved = readCheckout(slug);
    checkoutKey.current = saved.key;
    const merged = checkDetails({ country: homeCountry, ...saved.details });
    setDetails(merged.details);
    const canReview = Object.keys(merged.errors).length === 0;
    const params = new URLSearchParams(window.location.search);
    if (params.get("step") === "review" && canReview) {
      setStep("review");
      setCancelled(params.get("cancelled") === "1");
    } else if (params.has("step")) {
      window.history.replaceState(null, "", window.location.pathname);
    }
    setRestored(true);

    function onPopState() {
      const wantsReview = new URLSearchParams(window.location.search).get("step") === "review";
      setStep(wantsReview ? "review" : "details");
      setSubmitError("");
    }
    // The browser's Back button from Stripe can bring this page back frozen mid-submit.
    function onPageShow(event: PageTransitionEvent) {
      if (!event.persisted) return;
      busy.current = false;
      setSubmitting(false);
    }
    window.addEventListener("popstate", onPopState);
    window.addEventListener("pageshow", onPageShow);
    return () => {
      window.removeEventListener("popstate", onPopState);
      window.removeEventListener("pageshow", onPageShow);
    };
  }, [slug, homeCountry]);

  useEffect(() => {
    if (restored) writeCheckout(slug, { key: checkoutKey.current, details });
  }, [restored, slug, details]);

  // Move to the top of the new step, for sight and for screen readers.
  const shownStep = useRef<Step | null>(null);
  useEffect(() => {
    if (!restored) return;
    if (shownStep.current && shownStep.current !== step) {
      window.scrollTo(0, 0);
      heading.current?.focus({ preventScroll: true });
    }
    shownStep.current = step;
  }, [restored, step]);

  const goTo = useCallback((next: Step) => {
    window.history.pushState(null, "", next === "review" ? "?step=review" : window.location.pathname);
    setCancelled(false);
    setSubmitError("");
    setStep(next);
  }, []);

  function focusFirst(found: CheckoutErrors) {
    const first = CHECKOUT_FIELDS.find((field) => found[field]);
    if (first) requestAnimationFrame(() => (form.current?.elements.namedItem(first) as HTMLElement | null)?.focus());
  }

  function change(field: CheckoutField, value: string) {
    setDetails((prev) => ({ ...prev, [field]: value }));
    // Clear a problem as soon as it is being fixed; it is checked again on leaving the field.
    setErrors((prev) => ({ ...prev, [field]: undefined, ...(field === "country" ? { region: undefined, postcode: undefined } : {}) }));
  }

  function blur(field: CheckoutField) {
    if (!details[field].trim()) return; // don't nag about a field they are only passing through
    setErrors((prev) => ({ ...prev, [field]: checkDetails(details).errors[field] }));
  }

  function submitDetails(event: React.FormEvent) {
    event.preventDefault();
    const checked = checkDetails(details);
    setDetails(checked.details);
    setErrors(checked.errors);
    if (Object.keys(checked.errors).length) focusFirst(checked.errors);
    else goTo("review");
  }

  async function pay() {
    if (busy.current || !quote) return;
    busy.current = true; // state alone is too slow to stop a double click
    setSubmitting(true);
    setSubmitError("");
    setCancelled(false);
    let leaving = false;
    try {
      const response = await fetch("/api/shop/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug,
          items: cart.items.map(({ productId, quantity }) => ({ productId, quantity })),
          details,
          checkoutKey: checkoutKey.current,
          expectedTotalCents: quote.totalCents,
        }),
      });
      const data = (await response.json()) as { url?: string; error?: string; errors?: CheckoutErrors; quote?: Quote };
      if (response.ok && data.url) {
        leaving = true;
        window.location.href = data.url;
        return;
      }
      if (data.quote) setQuote(data.quote);
      if (data.errors) {
        setErrors(data.errors);
        goTo("details");
        return;
      }
      setSubmitError(data.error ?? "Couldn't start checkout. Please try again.");
    } catch {
      setSubmitError("Couldn't reach the shop. Check your connection and try again. You haven't been charged.");
    } finally {
      if (!leaving) {
        busy.current = false;
        setSubmitting(false);
      }
    }
  }

  const countryName = countries.find((country) => country.code === details.country)?.name;

  if (!cart.ready || !restored) {
    return (
      <p role="status" className={`flex min-h-60 items-center justify-center gap-3 ${MUTED}`}>
        <Loader2 className="size-5 animate-spin motion-reduce:animate-none" aria-hidden />
        Loading your basket…
      </p>
    );
  }

  if (!cart.items.length) {
    return (
      <CheckoutNotice title="Your basket is empty" href={shopHref} linkLabel="Back to the shop">
        Add something from {businessName} and it will show up here.
      </CheckoutNotice>
    );
  }

  const lines = new Map(quote?.lines.map((line) => [line.productId, line]));
  const settled = quoteState === "ready" && quote !== null;
  const unavailable = settled ? cart.items.filter((item) => !lines.has(item.productId)) : [];
  const count = cart.items.reduce((sum, item) => sum + item.quantity, 0);
  const canPay = settled && !unavailable.length && quote.totalCents > 0 && !submitting;
  const total = quote ? formatMoney(quote.totalCents, quote.currency) : "…";

  const quoteProblem =
    quoteState === "error" ? (
      <div role="alert" className="rounded-xl bg-[#FBF3F1] p-4 text-sm text-[#8F1D1D]">
        <p>We couldn&apos;t load the current prices.</p>
        <button type="button" onClick={retry} className={TEXT_BUTTON}>Try again</button>
      </div>
    ) : null;

  const summaryList = (
    <ul className="grid gap-4">
      {cart.items.map((item) => (
        <SummaryItem key={item.productId} item={item} line={lines.get(item.productId)} settled={settled} currency={currency} />
      ))}
    </ul>
  );

  const totals = <Totals quote={quote} updating={quoteState === "loading"} />;

  return (
    <div>
      <Progress step={step} onBack={() => goTo("details")} locked={submitting} />

      <div className="mt-6 grid items-start gap-6 lg:mt-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-8">
        {step === "details" ? (
          <>
            {/* On a phone the order folds away above the form; on a desktop it sits beside it. */}
            <details className={`${CARD} group lg:hidden`}>
              <summary className={`flex min-h-14 cursor-pointer list-none items-center gap-2 rounded-2xl px-5 text-sm font-medium [&::-webkit-details-marker]:hidden ${FOCUS}`}>
                <ShoppingBag className="size-4 shrink-0" aria-hidden />
                <span className="flex-1">Your order ({count})</span>
                <span className="tabular-nums">{total}</span>
                <ChevronDown className="size-4 shrink-0 transition-transform group-open:rotate-180 motion-reduce:transition-none" aria-hidden />
              </summary>
              <div className="grid gap-5 border-t border-[#E4E0DB] p-5">
                {quoteProblem}
                {summaryList}
                {totals}
                <a href={shopHref} className={`${TEXT_BUTTON} justify-self-start`}>Back to the shop</a>
              </div>
            </details>

            <section className={`${CARD} p-5 sm:p-8`} aria-labelledby="checkout-step">
              <h1 id="checkout-step" ref={heading} tabIndex={-1} className="font-[family-name:var(--font-heading)] text-2xl font-semibold outline-none sm:text-3xl">
                Where should we send it?
              </h1>
              <form ref={form} onSubmit={submitDetails} noValidate className="mt-6 grid gap-8">
                <DetailsFields details={details} errors={errors} countries={countries} onChange={change} onBlur={blur} />
                <div>
                  <button type="submit" className={PRIMARY}>Review your order</button>
                  <p className={`mt-3 text-center text-sm ${MUTED}`}>You won&apos;t pay yet.</p>
                </div>
              </form>
            </section>

            <aside className={`${CARD} sticky top-6 hidden p-6 lg:block`} aria-labelledby="order-summary">
              <h2 id="order-summary" className="text-lg font-semibold">Your order</h2>
              <div className="mt-5 grid gap-5">
                {quoteProblem}
                <div className="max-h-[45vh] overflow-y-auto">{summaryList}</div>
                {totals}
                <a href={shopHref} className={`${TEXT_BUTTON} justify-self-start`}>Back to the shop</a>
              </div>
            </aside>
          </>
        ) : (
          <>
            <div className="grid min-w-0 gap-6">
              {cancelled ? (
                <p role="status" className="rounded-2xl border border-[#E4E0DB] bg-[#F4F1EC] p-5">
                  <span className="font-medium">You haven&apos;t been charged.</span> Your basket and details are still here. Continue when you&apos;re ready.
                </p>
              ) : null}

              <section className={`${CARD} p-5 sm:p-8`} aria-labelledby="checkout-step">
                <h1 id="checkout-step" ref={heading} tabIndex={-1} className="font-[family-name:var(--font-heading)] text-2xl font-semibold outline-none sm:text-3xl">
                  Check your order
                </h1>
                {quoteProblem ? <div className="mt-5">{quoteProblem}</div> : null}
                <ul className="mt-2 divide-y divide-[#E4E0DB]">
                  {cart.items.map((item) => (
                    <ReviewItem
                      key={item.productId}
                      item={item}
                      line={lines.get(item.productId)}
                      settled={settled}
                      currency={currency}
                      disabled={submitting}
                      onQuantity={(quantity) => {
                        setSubmitError("");
                        cart.setQuantity(item.productId, quantity);
                      }}
                    />
                  ))}
                </ul>
                <a href={shopHref} className={TEXT_BUTTON}>Back to the shop</a>
              </section>

              <section className={`${CARD} p-5 sm:p-8`} aria-labelledby="deliver-to">
                <div className="flex items-center justify-between gap-4">
                  <h2 id="deliver-to" className="text-lg font-semibold">Deliver to</h2>
                  <button type="button" disabled={submitting} onClick={() => goTo("details")} className={TEXT_BUTTON}>
                    Change<span className="sr-only"> your details</span>
                  </button>
                </div>
                <div className="mt-2 grid gap-5 break-words sm:grid-cols-2">
                  <address className="not-italic leading-relaxed">
                    {[details.name, ...addressLines(details, countryName)].map((line, index) => (
                      <span key={index} className="block">{line}</span>
                    ))}
                  </address>
                  <div className={`min-w-0 leading-relaxed ${MUTED}`}>
                    <p>{details.email}</p>
                    {details.phone ? <p>{details.phone}</p> : null}
                  </div>
                </div>
              </section>
            </div>

            <aside className={`${CARD} p-5 sm:p-6 lg:sticky lg:top-6`} aria-label="Payment">
              {totals}
              {unavailable.length ? (
                <p className="mt-4 text-sm text-[#8F1D1D]">Remove what&apos;s no longer available to carry on.</p>
              ) : null}
              {submitError ? (
                <p role="alert" className="mt-4 rounded-xl bg-[#FBF3F1] p-4 text-sm text-[#8F1D1D]">{submitError}</p>
              ) : null}
              <button type="button" onClick={pay} disabled={!canPay} aria-busy={submitting} className={`${PRIMARY} mt-5`}>
                {submitting ? (
                  <>
                    <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden />
                    Opening payment…
                  </>
                ) : (
                  <>
                    <Lock className="size-4" aria-hidden />
                    Continue to payment
                  </>
                )}
              </button>
              <p className={`mt-3 text-sm leading-relaxed ${MUTED}`}>
                You&apos;ll pay {businessName} on Stripe&apos;s secure page. Your details are used to deliver this order.
              </p>
            </aside>
          </>
        )}
      </div>
    </div>
  );
}

/** Asks the server what the basket costs, again each time it changes. */
function useQuote(slug: string, items: CartItem[], ready: boolean) {
  const [quote, setQuoteState] = useState<Quote | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [attempt, setAttempt] = useState(0);
  const basket = useMemo(() => JSON.stringify(items.map(({ productId, quantity }) => ({ productId, quantity }))), [items]);

  useEffect(() => {
    if (!ready || basket === "[]") return;
    const controller = new AbortController();
    setState("loading");
    // A short wait, so tapping + five times asks once.
    const timer = setTimeout(async () => {
      try {
        const response = await fetch("/api/shop/quote", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: `{"slug":${JSON.stringify(slug)},"items":${basket}}`,
          signal: controller.signal,
        });
        const data = (await response.json()) as { quote?: Quote };
        if (controller.signal.aborted) return;
        if (!response.ok || !data.quote) throw new Error("quote failed");
        setQuoteState(data.quote);
        setState("ready");
      } catch {
        if (!controller.signal.aborted) setState("error");
      }
    }, 200);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [slug, basket, ready, attempt]);

  const setQuote = useCallback((next: Quote) => {
    setQuoteState(next);
    setState("ready");
  }, []);
  return { quote, state, setQuote, retry: () => setAttempt((value) => value + 1) };
}

function Progress({ step, onBack, locked }: { step: Step; onBack: () => void; locked: boolean }) {
  const active = step === "details" ? 0 : 1;
  return (
    <nav aria-label="Checkout progress">
      <ol className="flex items-center gap-2 text-sm sm:gap-3">
        {STEPS.map((label, index) => {
          const done = index < active;
          const current = index === active;
          const content = (
            <>
              <span
                aria-hidden
                className={`flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                  current ? "bg-[var(--brand)] text-[var(--brand-ink)]" : done ? "bg-[var(--accent)] text-[var(--accent-ink)]" : "border border-[#8A8580] text-[#6B6560]"
                }`}
              >
                {done ? <Check className="size-3.5" /> : index + 1}
              </span>
              <span className={current ? "font-semibold" : done ? "underline underline-offset-4" : MUTED}>{label}</span>
              {done ? <span className="sr-only">, done. Go back to change it</span> : null}
            </>
          );
          return (
            <li key={label} aria-current={current ? "step" : undefined} className="flex items-center gap-2 sm:gap-3">
              {index > 0 ? <span className="h-px w-4 bg-[#C9C3BC] sm:w-10" aria-hidden /> : null}
              {done ? (
                <button type="button" onClick={onBack} disabled={locked} className={`flex min-h-11 items-center gap-2 rounded ${FOCUS}`}>
                  {content}
                </button>
              ) : (
                <span className="flex min-h-11 items-center gap-2">{content}</span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function DetailsFields({
  details,
  errors,
  countries,
  onChange,
  onBlur,
}: {
  details: CheckoutDetails;
  errors: CheckoutErrors;
  countries: { code: string; name: string }[];
  onChange: (field: CheckoutField, value: string) => void;
  onBlur: (field: CheckoutField) => void;
}) {
  const rules = addressRules(details.country);
  const field = (name: CheckoutField, label: string, props: React.InputHTMLAttributes<HTMLInputElement> & { optional?: boolean } = {}) => {
    const { optional, className, ...input } = props;
    return (
      <Field name={name} label={label} optional={optional} error={errors[name]} className={className}>
        <input
          {...input}
          {...fieldProps(name, errors[name], !optional)}
          value={details[name]}
          onChange={(event) => onChange(name, event.target.value)}
          onBlur={() => onBlur(name)}
          className={`${CONTROL} ${errors[name] ? CONTROL_ERROR : CONTROL_OK}`}
        />
      </Field>
    );
  };

  return (
    <>
      <fieldset className="grid gap-5">
        <legend className="mb-4 text-lg font-semibold">Contact</legend>
        {field("name", "Full name", { autoComplete: "name" })}
        <div className="grid gap-5 sm:grid-cols-2">
          {field("email", "Email", { type: "email", inputMode: "email", autoComplete: "email", autoCapitalize: "none", spellCheck: false })}
          {field("phone", "Phone", { type: "tel", autoComplete: "tel", optional: true })}
        </div>
      </fieldset>

      <fieldset className="grid gap-5">
        <legend className="mb-4 text-lg font-semibold">Delivery address</legend>
        <Field name="country" label="Country" error={errors.country}>
          <div className="relative">
            <select
              {...fieldProps("country", errors.country, true)}
              autoComplete="shipping country"
              value={details.country}
              onChange={(event) => onChange("country", event.target.value)}
              className={`${CONTROL} appearance-none pr-10 ${errors.country ? CONTROL_ERROR : CONTROL_OK}`}
            >
              {countries.map((country) => (
                <option key={country.code} value={country.code}>{country.name}</option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2" aria-hidden />
          </div>
        </Field>
        {field("line1", "Street address", { autoComplete: "shipping address-line1" })}
        {field("line2", "Apartment, suite or floor", { autoComplete: "shipping address-line2", optional: true })}
        {field("city", "Town or city", { autoComplete: "shipping address-level2" })}
        <div className="grid gap-5 sm:grid-cols-2">
          {field("region", rules.regionLabel, { autoComplete: "shipping address-level1", optional: !rules.regionRequired })}
          {field("postcode", rules.postcodeLabel, { autoComplete: "shipping postal-code", autoCapitalize: "characters", optional: !rules.postcodeRequired })}
        </div>
      </fieldset>
    </>
  );
}

const CONTROL = "h-12 w-full rounded-lg border bg-white px-3.5 text-base focus:outline focus:outline-2 focus:outline-offset-1";
const CONTROL_OK = "border-[#8A8580] focus:outline-[#252321]";
const CONTROL_ERROR = "border-[#B42318] focus:outline-[#B42318]";

function fieldProps(name: CheckoutField, error: string | undefined, required: boolean) {
  return {
    id: `checkout-${name}`,
    name,
    required,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `checkout-${name}-error` : undefined,
  };
}

function Field({
  name,
  label,
  optional,
  error,
  className = "",
  children,
}: {
  name: CheckoutField;
  label: string;
  optional?: boolean;
  error?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={`grid min-w-0 content-start gap-1.5 ${className}`}>
      <label htmlFor={`checkout-${name}`} className="text-sm font-medium">
        {label}
        {optional ? <span className={`font-normal ${MUTED}`}> (optional)</span> : null}
      </label>
      {children}
      {error ? <p id={`checkout-${name}-error`} className="text-sm text-[#B42318]">{error}</p> : null}
    </div>
  );
}

function Thumbnail({ url, className }: { url: string; className: string }) {
  return (
    <span className={`block shrink-0 overflow-hidden rounded-lg bg-[#F1EDE8] ${className}`}>
      {url ? <img {...imageSources(url, 80)} alt="" decoding="async" className="h-full w-full object-cover object-top" /> : null}
    </span>
  );
}

type LineProps = { item: CartItem; line: QuoteLine | undefined; settled: boolean; currency: string };

function SummaryItem({ item, line, settled, currency }: LineProps) {
  return (
    <li className="flex items-start gap-3 text-sm">
      <Thumbnail url={line?.imageUrl ?? item.thumbnailUrl} className="size-14" />
      <div className="min-w-0 flex-1">
        <p className="line-clamp-2 break-words font-medium">{line?.name ?? item.name}</p>
        <p className={MUTED}>{settled && !line ? "No longer available" : `Qty ${item.quantity}`}</p>
      </div>
      {line ? <p className="shrink-0 tabular-nums">{formatMoney(line.lineCents, currency)}</p> : null}
    </li>
  );
}

function ReviewItem({ item, line, settled, currency, disabled, onQuantity }: LineProps & { disabled: boolean; onQuantity: (quantity: number) => void }) {
  const name = line?.name ?? item.name;
  const gone = settled && !line;
  const stepper = `flex size-11 items-center justify-center rounded-full border border-[#8A8580] disabled:opacity-40 ${FOCUS}`;
  return (
    <li className="flex gap-4 py-5">
      <Thumbnail url={line?.imageUrl ?? item.thumbnailUrl} className="size-20" />
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="break-words font-medium">{name}</p>
            {gone ? (
              <p className="text-sm text-[#8F1D1D]">No longer available</p>
            ) : line ? (
              <div className={`text-sm ${MUTED}`}>
                <p>{formatMoney(line.priceCents, currency)} each</p>
                <p>{line.deliveryFeeCents ? `${formatMoney(line.deliveryFeeCents, currency)} delivery` : "Free delivery"}</p>
              </div>
            ) : null}
          </div>
          {line ? <p className="shrink-0 font-medium tabular-nums">{formatMoney(line.lineCents, currency)}</p> : null}
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
          {gone ? null : (
            <div role="group" aria-label={`Quantity of ${name}`} className="flex items-center gap-1">
              <button type="button" aria-label="One fewer" disabled={disabled || item.quantity <= 1} onClick={() => onQuantity(item.quantity - 1)} className={stepper}>
                <Minus className="size-4" aria-hidden />
              </button>
              <span className="w-8 text-center tabular-nums" aria-live="polite">{item.quantity}</span>
              <button type="button" aria-label="One more" disabled={disabled || item.quantity >= MAX_ITEM_QUANTITY} onClick={() => onQuantity(item.quantity + 1)} className={stepper}>
                <Plus className="size-4" aria-hidden />
              </button>
            </div>
          )}
          <button type="button" disabled={disabled} onClick={() => onQuantity(0)} className={TEXT_BUTTON}>
            Remove<span className="sr-only"> {name}</span>
          </button>
        </div>
      </div>
    </li>
  );
}

function Totals({ quote, updating }: { quote: Quote | null; updating: boolean }) {
  const money = (cents: number) => formatMoney(cents, quote!.currency);
  return (
    <div aria-live="polite" aria-busy={updating} className={updating ? "opacity-60" : ""}>
      <dl className="grid gap-2">
        <div className="flex justify-between gap-4 text-sm">
          <dt>Subtotal</dt>
          <dd className="tabular-nums">{quote ? money(quote.subtotalCents) : "…"}</dd>
        </div>
        <div className="flex justify-between gap-4 text-sm">
          <dt>Delivery</dt>
          <dd className="tabular-nums">{!quote ? "…" : quote.deliveryCents ? money(quote.deliveryCents) : "Free"}</dd>
        </div>
        <div className="flex items-baseline justify-between gap-4 text-lg font-semibold">
          <dt>Total</dt>
          <dd className="tabular-nums">{quote ? money(quote.totalCents) : "…"}</dd>
        </div>
      </dl>
    </div>
  );
}

export function CheckoutNotice({ title, href, linkLabel, children }: { title: string; href: string; linkLabel: string; children: React.ReactNode }) {
  return (
    <div className={`${CARD} mx-auto max-w-md p-8 text-center sm:p-10`}>
      <h1 className="font-[family-name:var(--font-heading)] text-2xl font-semibold">{title}</h1>
      <p className={`mt-3 ${MUTED}`}>{children}</p>
      <a href={href} className={`${PRIMARY} mt-7`}>{linkLabel}</a>
    </div>
  );
}
