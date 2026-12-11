const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const ts = require("typescript");

const root = path.resolve(__dirname, "..");

function loadTypeScriptModule(relativePath) {
  const filename = path.join(root, relativePath);
  const source = fs.readFileSync(filename, "utf8");
  const output = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  }).outputText;
  const compiledModule = { exports: {} };
  new Function("module", "exports", output)(compiledModule, compiledModule.exports);
  return compiledModule.exports;
}

const copy = loadTypeScriptModule("src/lib/store-copy.ts");
const { SETTING_DEFAULTS } = loadTypeScriptModule("src/lib/content-defaults.ts");
const fallback = "Safe 5HIFT fallback.";

const productFixture = {
  id: 42,
  slug: "legacy-branded-product-slug",
  name: "NØCHD Oversized Hoodie",
  description: "We are not a marketplace; orders are direct.\nExplore your own path through the 5HIFT catalogue.",
  details: "A local retailer with direct order options.\nSome parts of us prefer browsing by category.",
  care: "Machine wash cold; air dry.",
  price: 12900,
  categoryId: 7,
  categoryName: "Clothing & Culture",
  featured: true,
  published: true,
  createdAt: new Date("2026-01-01T00:00:00.000Z"),
  images: ["/uploads/front.jpg", "/uploads/back.jpg"],
  sizes: [{ size: "M", stock: 2 }, { size: "L", stock: 0 }],
  inStock: true,
  totalStock: 2,
};

test("blocks known former identity names, label wording, slogans, and manifesto phrases", () => {
  const legacyExamples = [
    "NØCHD™",
    "NOCHD",
    "NØCHDBYMB",
    "NOCHD BY MB",
    "NØCHDBYMB25",
    "NOCHD-BY-MB-25",
    "DROP_001 — AFTER DARK",
    "This was the DROP_001 — AFTER DARK release.",
    "The AFTER DARK collection is now archived.",
    "AFTER DARK brand wording is retired.",
    "After-Dark",
    "Clothing & Culture",
    "Clothing and Culture",
    "Shop streetwear from multiple brands.",
    "5HIFT · Multi-brand streetwear",
    "Some parts of us only exist after dark.",
    "The parts of us that only exist after dark.",
    "AFTER DARK, WE ARE HONEST.",
    "Clothing & Culture — made for the hours that belong to you.",
    "Own paths. Own hours.",
    "Stay in the dark.",
    "Daytime has its rules.",
    "The version of ourselves that is easy for others to understand.",
    "When the noise of the day fades.",
    "Then the light leaves, and another person arrives.",
    "The one who writes the plan nobody has seen.",
    "Leave the path that was drawn for us.",
    "Night is not sadness here. Night is space.",
    "A uniform for the part of you that is real.",
    "Garments built to disappear into the dark.",
    "We make clothing for people who think differently.",
    "The best parts of them exist after dark.",
    "Made to be worn after dark.",
  ];

  for (const text of legacyExamples) {
    assert.equal(copy.cleanStoreCopy(text, fallback), fallback, `expected legacy copy to be blocked: ${text}`);
  }
});

test("keeps all audited ordinary phrases and standalone path/hour wording unchanged", () => {
  const validExamples = [
    "We are not a marketplace; orders are direct.",
    "Explore your own path through the 5HIFT catalogue.",
    "Some parts of us prefer browsing by category.",
    "A local retailer with direct order options.",
    "Browse the 5HIFT store for current products.",
    "Product details explain the path from fabric selection to finishing.",
    "Choose your own hours for pickup.",
    "Questions about an order? Contact us after dark.",
  ];

  for (const text of validExamples) {
    assert.equal(copy.cleanStoreCopy(text, fallback), text, `ordinary copy changed: ${text}`);
  }
  assert.equal(copy.cleanPublicLabel("After Dark Hoodie", "5HIFT Product"), "5HIFT Product");
  assert.equal(copy.cleanPublicLabel("NOCHD Hoodie", "5HIFT Product"), "5HIFT Product");
  assert.equal(copy.cleanPublicLabel("Everyday Hoodie", "5HIFT Product"), "Everyday Hoodie");
});

test("does not treat an arbitrary saved brand name or generic substring as a legacy label", () => {
  const text = "Browse the 5HIFT store for current products.";
  assert.equal(copy.cleanStoreCopy(text, fallback), text);
  assert.equal(copy.cleanStoreCopy(text, fallback, ["store"]), text);
  assert.equal(copy.cleanStoreCopy("A local retailer with direct order options.", fallback), "A local retailer with direct order options.");
});

test("current 5HIFT defaults remain unchanged by the sanitizer", () => {
  for (const [key, value] of Object.entries(SETTING_DEFAULTS)) {
    if (typeof value !== "string" || !value.trim()) continue;
    assert.equal(copy.cleanStoreCopy(value, fallback), value, `current default changed: ${key}`);
  }
});

test("product display projection filters copy only and preserves operational product data", () => {
  const original = structuredClone(productFixture);
  const display = copy.displayProductCopy(productFixture);

  assert.equal(display.name, "5HIFT Product");
  assert.equal(display.categoryName, null);
  assert.equal(display.description, productFixture.description);
  assert.equal(display.details, productFixture.details);
  assert.equal(display.care, productFixture.care);
  assert.equal(display.id, productFixture.id);
  assert.equal(display.slug, productFixture.slug);
  assert.equal(display.price, productFixture.price);
  assert.deepEqual(display.sizes, productFixture.sizes);
  assert.strictEqual(display.sizes, productFixture.sizes);
  assert.strictEqual(display.images, productFixture.images);
  assert.deepEqual(productFixture, original, "display projection must not mutate the stored fixture");

  const legacyFields = copy.displayProductCopy({
    ...productFixture,
    name: "NOCHD Hoodie",
    description: "Some parts of us only exist after dark.",
    details: "Own paths. Own hours.",
    care: "Made to be worn after dark.",
  });
  assert.equal(legacyFields.name, "5HIFT Product");
  assert.equal(legacyFields.description, "");
  assert.equal(legacyFields.details, "");
  assert.equal(legacyFields.care, "");
});

test("category and drop public fields and metadata contain safe copy", () => {
  const category = {
    id: 7,
    slug: "clothing-culture-category",
    name: "Clothing & Culture",
    description: "Some parts of us prefer browsing by category.",
    imageUrl: "/uploads/category.jpg",
  };
  const displayedCategory = copy.displayCategoryCopy(category);
  assert.equal(displayedCategory.name, "Category");
  assert.equal(displayedCategory.description, category.description);
  assert.equal(displayedCategory.id, category.id);
  assert.equal(displayedCategory.slug, category.slug);
  assert.equal(displayedCategory.imageUrl, category.imageUrl);
  assert.deepEqual(copy.categoryMetadataCopy(category), {
    title: "Category — 5HIFT",
    description: category.description,
  });
  assert.deepEqual(copy.categoryMetadataCopy({
    ...category,
    name: "After Dark",
    description: "Daytime has its rules.",
  }), {
    title: "Category — 5HIFT",
    description: "Browse Category at 5HIFT.",
  });

  const drop = {
    id: 11,
    slug: "drop-001",
    name: "DROP_001",
    subtitle: "AFTER DARK",
    description: "The first release was made for the hours that belong to you.",
    coverImage: "/uploads/drop.jpg",
    published: true,
    sortOrder: 0,
    products: [productFixture],
  };
  const originalDrop = structuredClone(drop);
  const displayedDrop = copy.displayDropCopy(drop);
  assert.equal(displayedDrop.name, "DROP_001");
  assert.equal(displayedDrop.subtitle, "");
  assert.equal(displayedDrop.description, "");
  assert.equal(displayedDrop.products[0].name, "5HIFT Product");
  assert.equal(displayedDrop.id, drop.id);
  assert.equal(displayedDrop.slug, drop.slug);
  assert.equal(displayedDrop.published, drop.published);
  assert.equal(displayedDrop.sortOrder, drop.sortOrder);
  assert.equal(displayedDrop.products[0].id, productFixture.id);
  assert.equal(displayedDrop.products[0].price, productFixture.price);
  assert.deepEqual(displayedDrop.products[0].sizes, productFixture.sizes);
  assert.deepEqual(drop, originalDrop, "display projection must not mutate the stored drop fixture");
  assert.deepEqual(copy.dropMetadataCopy(drop), {
    title: "DROP_001 — 5HIFT",
    description: "Explore products in this 5HIFT release.",
  });
});

test("product metadata is built only from sanitized visible fields", () => {
  const metadata = copy.productMetadataCopy(productFixture);
  assert.equal(metadata.title, "5HIFT Product — 5HIFT");
  assert.equal(metadata.description, productFixture.description);
  assert.doesNotMatch(`${metadata.title} ${metadata.description}`, /NØCHD|NOCHD|AFTER DARK|CLOTHING & CULTURE/i);

  const legacyDescriptionMetadata = copy.productMetadataCopy({
    ...productFixture,
    name: "Oversized Hoodie",
    description: "When the noise of the day fades.",
  });
  assert.equal(legacyDescriptionMetadata.title, "Oversized Hoodie — 5HIFT");
  assert.equal(legacyDescriptionMetadata.description, "Product details for Oversized Hoodie at 5HIFT.");

  const valid = {
    ...productFixture,
    name: "Oversized Hoodie",
    description: "A heavyweight cotton hoodie with a relaxed fit.",
    categoryName: "Hoodies",
  };
  assert.deepEqual(copy.productMetadataCopy(valid), {
    title: "Oversized Hoodie — 5HIFT",
    description: valid.description,
  });
});

test("public route and component boundaries use the display projections", () => {
  const expectedHelpers = new Map([
    ["src/app/(site)/page.tsx", ["displayProductCopy", "displayCategoryCopy"]],
    ["src/app/(site)/shop/page.tsx", ["displayCategoryCopy", "displayDropCopy"]],
    ["src/app/(site)/categories/page.tsx", ["displayCategoryCopy"]],
    ["src/app/(site)/categories/[slug]/page.tsx", ["displayCategoryCopy", "categoryMetadataCopy"]],
    ["src/app/(site)/drops/page.tsx", ["displayDropCopy"]],
    ["src/app/(site)/drops/[slug]/page.tsx", ["displayDropCopy", "dropMetadataCopy"]],
    ["src/app/(site)/product/[slug]/page.tsx", ["displayProductCopy", "displayCategoryCopy", "displayDropReferenceCopy", "productMetadataCopy"]],
    ["src/components/site/ProductCard.tsx", ["displayProductCopy"]],
    ["src/components/site/OrderModal.tsx", ["cleanPublicLabel", "safeConfirmationProductName"]],
  ]);

  for (const [relativePath, helperNames] of expectedHelpers) {
    const source = fs.readFileSync(path.join(root, relativePath), "utf8");
    for (const helperName of helperNames) {
      assert.ok(source.includes(helperName), `${relativePath} must use ${helperName}`);
    }
  }

  const requiredWiring = new Map([
    ["src/app/(site)/page.tsx", ["featured.map(displayProductCopy)", "newest.map(displayProductCopy)", "cats.map(displayCategoryCopy)"]],
    ["src/app/(site)/shop/page.tsx", ["cats.map(displayCategoryCopy)", "drops.map(displayDropCopy)"]],
    ["src/app/(site)/categories/page.tsx", ["displayCategoryCopy(c)"]],
    ["src/app/(site)/categories/[slug]/page.tsx", ["categoryMetadataCopy(cat)", "displayCategoryCopy(storedCategory)"]],
    ["src/app/(site)/drops/page.tsx", ["drops.map(displayDropCopy)"]],
    ["src/app/(site)/drops/[slug]/page.tsx", ["dropMetadataCopy(drop)", "displayDropCopy(storedDrop)"]],
    ["src/app/(site)/product/[slug]/page.tsx", ["productMetadataCopy(p)", "displayProductCopy(storedProduct)"]],
    ["src/components/site/ProductCard.tsx", ["displayProductCopy(sourceProduct)"]],
    ["src/components/site/OrderModal.tsx", ["cleanPublicLabel(done.productName, safeProductName)", "{safeConfirmationProductName} · {size}"]],
  ]);
  for (const [relativePath, snippets] of requiredWiring) {
    const source = fs.readFileSync(path.join(root, relativePath), "utf8");
    for (const snippet of snippets) {
      assert.ok(source.includes(snippet), `${relativePath} must wire ${snippet}`);
    }
  }

  const modal = fs.readFileSync(path.join(root, "src/components/site/OrderModal.tsx"), "utf8");
  const request = modal.match(/body:\s*JSON\.stringify\(\{\s*([\s\S]*?)\n\s*\}\),/);
  assert.ok(request, "order request payload must remain present");
  const payloadKeys = [...request[1].matchAll(/^\s*([a-zA-Z_$][\w$]*)\s*(?::|,)/gm)].map((match) => match[1]);
  assert.deepEqual(payloadKeys, ["productId", "size", "firstName", "lastName", "phone", "wilayaCode", "municipality", "deliveryMethod", "website"]);
  assert.match(request[1], /productId:\s*product\.id/);
  assert.doesNotMatch(request[1], /safeProductName|cleanPublicLabel|displayProductCopy/);
  assert.match(modal, /\{safeConfirmationProductName\}\s*·\s*\{size\}/);
});
