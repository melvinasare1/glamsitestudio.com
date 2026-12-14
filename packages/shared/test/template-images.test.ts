// Demo photos stand in for every photo an owner hasn't uploaded. Run with `npm run test:unit`.
import { strict as assert } from "node:assert";
import { test } from "node:test";
import { fillTemplateImages } from "../src/template-images.ts";

const cat = (id: string, position: number) => ({ id, businessId: "b", name: id, position });
const svc = (id: string, categoryId: string | null, position: number, imageUrl = "") =>
  ({ id, businessId: "b", categoryId, name: id, description: "", durationMinutes: 60, priceCents: 100, priceIsFrom: false, imageUrl, bufferMinutes: 0, depositCents: null, isVisible: true, isBookable: true, position });
const site = (content: object, categories: any[] = [], services: any[] = []) =>
  ({ business: { templateId: "t", content } as any, categories, services, staff: [], hours: [], products: [] }) as any;

const demo = site(
  {
    hero: { image: "/demo/hero.jpg", headline: "Demo headline" },
    about: { image: "/demo/about.jpg" },
    gallery: { images: [{ image: "/demo/g1.jpg", caption: "One" }] },
    services: { highlights: [{ title: "Demo A", image: "/demo/h1.jpg" }, { title: "Demo B", image: "/demo/h2.jpg" }] },
  },
  [],
  [svc("d1", null, 0, "/demo/s1.jpg"), svc("d2", null, 1, "/demo/s2.jpg")]
);

test("an empty site gets every demo photo but none of the demo's words", () => {
  const out = fillTemplateImages(site({}), demo);
  assert.equal(out.business.content.hero?.image, "/demo/hero.jpg");
  assert.equal(out.business.content.hero?.headline, undefined);
  assert.equal(out.business.content.about?.image, "/demo/about.jpg");
  assert.deepEqual(out.business.content.gallery?.images, [{ image: "/demo/g1.jpg", caption: "One" }]);
});

test("an owner's own photo wins, slot by slot", () => {
  const out = fillTemplateImages(site({ hero: { image: "/mine.jpg", headline: "Mine" } }), demo);
  assert.equal(out.business.content.hero?.image, "/mine.jpg");
  assert.equal(out.business.content.hero?.headline, "Mine");
  assert.equal(out.business.content.about?.image, "/demo/about.jpg");
});

test("featured tiles use the owner's treatments, first of each category first", () => {
  const out = fillTemplateImages(
    site({}, [cat("c2", 1), cat("c1", 0)], [svc("c1-b", "c1", 1), svc("c1-a", "c1", 0), svc("c2-a", "c2", 0)]),
    demo
  );
  assert.deepEqual(out.business.content.services?.highlights, [
    { title: "c1-a", image: "/demo/h1.jpg" },
    { title: "c2-a", image: "/demo/h2.jpg" },
  ]);
});

test("owner's featured tiles are kept", () => {
  const own = [{ title: "Mine", image: "/mine.jpg" }];
  const out = fillTemplateImages(site({ services: { highlights: own } }, [], [svc("x", null, 0)]), demo);
  assert.deepEqual(out.business.content.services?.highlights, own);
});

test("services without a photo borrow the demo's, in turn", () => {
  const out = fillTemplateImages(site({}, [], [svc("a", null, 0), svc("b", null, 1, "/mine.jpg"), svc("c", null, 2), svc("d", null, 3)]), demo);
  assert.deepEqual(out.services.map((s: any) => s.imageUrl), ["/demo/s1.jpg", "/mine.jpg", "/demo/s2.jpg", "/demo/s1.jpg"]);
});
