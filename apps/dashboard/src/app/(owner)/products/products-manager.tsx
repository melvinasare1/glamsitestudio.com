"use client";

/* eslint-disable @next/next/no-img-element -- public storage URLs at unknown sizes */
import { useState } from "react";
import { previewSources } from "@/lib/image-sources";
import { ArrowDownIcon, ArrowUpIcon, PencilIcon, PlusIcon, Trash2Icon, XIcon } from "lucide-react";
import { currencySymbol, formatMoney } from "@glamsite/shared/format";
import type { Product } from "@glamsite/shared/types";
import { ImageInput } from "@/components/editor/image-input";
import { EmptyState, Field, Panel } from "@/components/page";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { centsToInput } from "@/lib/order";
import { useAction } from "@/lib/use-action";
import { deleteProduct, moveProduct, saveProduct, type ProductInput } from "./actions";
import { usesAiCredits } from "@glamsite/shared/credits";
import type { OpenSpin } from "@glamsite/shared/looks";
import { CreateLookField } from "./create-look-field";
import { CreateSpinField } from "./create-spin-field";
import { SpinVideoInput } from "./spin-video-input";

const MAX_DETAILS = 12;
const DETAIL_HINTS = ["Length", "Texture", "Lace", "Density", "Cap size"];

function toDraft(product: Product | null): ProductInput {
  return {
    id: product?.id,
    name: product?.name ?? "",
    description: product?.description ?? "",
    category: product?.category ?? "",
    price: centsToInput(product?.priceCents ?? null),
    deliveryFee: centsToInput(product?.deliveryFeeCents || null),
    thumbnailUrl: product?.thumbnailUrl ?? "",
    spinFrames: product?.spinFrames ?? [],
    details: product?.details ?? [],
    isActive: product?.isActive ?? true,
  };
}

export function ProductsManager({
  businessId,
  products,
  currency,
  templateId,
  openSpins = {},
}: {
  businessId: string;
  products: Product[];
  currency: string;
  templateId: string;
  openSpins?: Record<string, OpenSpin>;
}) {
  const { pending, run } = useAction();
  const [draft, setDraft] = useState<ProductInput | null>(null);
  const looksEnabled = usesAiCredits(templateId);
  const sorted = [...products].sort((a, b) => a.position - b.position || a.name.localeCompare(b.name));
  const set = <K extends keyof ProductInput>(key: K, value: ProductInput[K]) =>
    setDraft((prev) => (prev ? { ...prev, [key]: value } : prev));

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!draft) return;
    run(() => saveProduct(draft), draft.id ? "Product updated" : "Product added", () => setDraft(null));
  }

  return (
    <>
      <Panel
        title="Products"
        description="Shown on your site in this order. Draft products stay here but don't appear on your site."
        actions={
          <Button onClick={() => setDraft(toDraft(null))}>
            <PlusIcon /> Add product
          </Button>
        }
      >
        {sorted.length === 0 ? (
          <EmptyState title="No products yet">
            Add your first product, like &ldquo;Bob wig, £49.99&rdquo;.
          </EmptyState>
        ) : (
          <ul className="divide-y divide-black/5 rounded-xl border border-black/5">
            {sorted.map((product, index) => (
              <li key={product.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                {product.thumbnailUrl ? (
                  <img {...previewSources(product.thumbnailUrl, 48)} alt="" className="size-12 shrink-0 rounded-lg object-cover" />
                ) : null}
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{product.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {formatMoney(product.priceCents, currency)}
                    {product.deliveryFeeCents ? ` · ${formatMoney(product.deliveryFeeCents, currency)} delivery` : " · Free delivery"}
                    {product.category ? ` · ${product.category}` : ""}
                  </p>
                </div>
                <div className="flex gap-1.5">
                  {!product.isActive ? <Badge variant="outline">Draft</Badge> : null}
                  {product.spinFrames.length ? <Badge variant="outline">360°</Badge> : null}
                </div>
                <div className="flex gap-0.5">
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Move up"
                    disabled={pending || index === 0}
                    onClick={() => run(() => moveProduct(product.id, -1))}
                  >
                    <ArrowUpIcon />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Move down"
                    disabled={pending || index === sorted.length - 1}
                    onClick={() => run(() => moveProduct(product.id, 1))}
                  >
                    <ArrowDownIcon />
                  </Button>
                  <Button variant="ghost" size="icon-sm" aria-label={`Edit ${product.name}`} onClick={() => setDraft(toDraft(product))}>
                    <PencilIcon />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Delete ${product.name}`}
                    disabled={pending}
                    onClick={() => {
                      if (window.confirm(`Delete “${product.name}”? Past orders keep their details.`)) {
                        run(() => deleteProduct(product.id), "Product deleted");
                      }
                    }}
                  >
                    <Trash2Icon />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <Sheet open={draft !== null} onOpenChange={(open) => !open && setDraft(null)}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-md">
          {draft ? (
            <form onSubmit={submit} className="flex h-full flex-col">
              <SheetHeader>
                <SheetTitle>{draft.id ? "Edit product" : "Add a product"}</SheetTitle>
                <SheetDescription>What clients see in your shop.</SheetDescription>
              </SheetHeader>
              <div className="grid gap-5 px-4">
                <Field label="Photo" description="Shown as the product thumbnail. For wigs, a PNG with the background removed looks best on Hair Studio. On iPhone, long-press the subject in Photos to lift it out.">
                  <ImageInput businessId={businessId} value={draft.thumbnailUrl} aspect="square" onChange={(url) => set("thumbnailUrl", url)} />
                </Field>
                {looksEnabled && draft.id ? (
                  <Field
                    label="Model look"
                    description="We put the wig on a model and remove the background, ready for your Hair Studio line-up."
                  >
                    <CreateLookField
                      productId={draft.id}
                      hasSavedPhoto={Boolean(products.find((product) => product.id === draft.id)?.thumbnailUrl)}
                      onApproved={(url) => set("thumbnailUrl", url)}
                    />
                  </Field>
                ) : null}
                <Field id="prd-name" label="Name">
                  <Input id="prd-name" required maxLength={120} value={draft.name} placeholder="e.g. Bob wig" onChange={(event) => set("name", event.target.value)} />
                </Field>
                <Field id="prd-category" label="Category" description="Optional, e.g. Wigs, Extensions, Hair care.">
                  <Input id="prd-category" maxLength={80} value={draft.category} onChange={(event) => set("category", event.target.value)} />
                </Field>
                <Field id="prd-price" label={`Price (${currencySymbol(currency)})`} description="e.g. 49.99">
                  <Input id="prd-price" inputMode="decimal" value={draft.price} placeholder="49.99" onChange={(event) => set("price", event.target.value)} />
                </Field>
                <Field
                  id="prd-delivery"
                  label={`Delivery fee (${currencySymbol(currency)})`}
                  description="One fee for this product, charged once per order however many are bought. Leave empty for free delivery."
                >
                  <Input id="prd-delivery" inputMode="decimal" value={draft.deliveryFee} placeholder="4.50" onChange={(event) => set("deliveryFee", event.target.value)} />
                </Field>
                <Field id="prd-description" label="Description" description="Optional. Shown on the product page.">
                  <Textarea id="prd-description" maxLength={600} value={draft.description} onChange={(event) => set("description", event.target.value)} />
                </Field>
                <Field
                  label="360° view"
                  description="Optional. Film the wig turning exactly once (on a mannequin on a lazy Susan, or a model turning slowly), 10–15 seconds. We take 36 frames from it."
                >
                  <SpinVideoInput businessId={businessId} value={draft.spinFrames} onChange={(frames) => set("spinFrames", frames)} disabled={pending} />
                </Field>
                {looksEnabled && draft.id ? (
                  <Field
                    label="AI 360° spin"
                    description="No video? We film a camera circling the model in your look, then cut out 36 frames for a smooth spin."
                  >
                    <CreateSpinField
                      key={draft.id}
                      businessId={businessId}
                      productId={draft.id}
                      hasSavedPhoto={Boolean(products.find((product) => product.id === draft.id)?.thumbnailUrl)}
                      open={openSpins[draft.id]}
                      onApproved={(frames) => set("spinFrames", frames)}
                    />
                  </Field>
                ) : null}
                <Field label="Details" description="Optional specs shown with the product, e.g. Length: 24 inches.">
                  <div className="grid gap-2">
                    {draft.details.map((row, index) => (
                      <div key={index} className="flex gap-2">
                        <Input
                          aria-label={`Detail ${index + 1} label`}
                          maxLength={40}
                          value={row.label}
                          placeholder={DETAIL_HINTS[index] ?? "Label"}
                          onChange={(event) =>
                            set("details", draft.details.map((item, i) => (i === index ? { ...item, label: event.target.value } : item)))
                          }
                          className="w-32 shrink-0"
                        />
                        <Input
                          aria-label={`Detail ${index + 1} value`}
                          maxLength={80}
                          value={row.value}
                          onChange={(event) =>
                            set("details", draft.details.map((item, i) => (i === index ? { ...item, value: event.target.value } : item)))
                          }
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Remove detail ${index + 1}`}
                          onClick={() => set("details", draft.details.filter((_, i) => i !== index))}
                        >
                          <XIcon />
                        </Button>
                      </div>
                    ))}
                    {draft.details.length < MAX_DETAILS ? (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="justify-self-start"
                        onClick={() => set("details", [...draft.details, { label: "", value: "" }])}
                      >
                        <PlusIcon /> Add a detail
                      </Button>
                    ) : null}
                  </div>
                </Field>
                <label className="flex items-center justify-between gap-4 text-sm">
                  Show on my site
                  <Switch checked={draft.isActive} onCheckedChange={(checked) => set("isActive", checked)} />
                </label>
              </div>
              <SheetFooter>
                <Button type="submit" size="lg" loading={pending}>
                  {pending ? "Saving…" : "Save product"}
                </Button>
              </SheetFooter>
            </form>
          ) : null}
        </SheetContent>
      </Sheet>
    </>
  );
}
