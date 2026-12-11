const LEGACY_IDENTITY_PATTERNS = [
  /(?:^|[^\p{L}\p{N}])N[ØO]CHD(?:\s*(?:™|®))?(?:[\s-]*BY[\s-]*MB)?(?:[\s-]*25)?(?![\p{L}\p{N}])/iu,
  /\bclothing\s*(?:&|and)\s*culture\b/iu,
];

const LEGACY_COPY_PATTERNS = [
  /\bdrop[\s_-]*\d+\s*[—–:-]\s*after[\s-]*dark\b/iu,
  /\bafter[\s-]*dark\s+(?:drop|release|collection|store|brand|label)\b/iu,
  /\bafter[\s-]*dark\s*,?\s+we\s+are\s+honest\b/iu,
  /\bsome\s+parts\s+of\s+us\s+only\s+exist\s+after[\s-]*dark\b/iu,
  /\bparts\s+of\s+us\s+that\s+only\s+exist\s+after[\s-]*dark\b/iu,
  /\bthe\s+hours?\s+that\s+belong\s+to\s+you\b/iu,
  /\bown\s+paths?\s*[.!?;:—–-]\s*own\s+hours?\b/iu,
  /\bstay\s+in\s+the\s+dark\b/iu,
  /\bdaytime\s+has\s+its\s+rules\b/iu,
  /\bthe\s+version\s+of\s+ourselves\s+that\s+is\s+easy\s+for\s+others\s+to\s+understand\b/iu,
  /\bwhen\s+the\s+noise\s+of\s+the\s+day\s+fades\b/iu,
  /\bthen\s+the\s+light\s+leaves,?\s+and\s+another\s+person\s+arrives\b/iu,
  /\bthe\s+one\s+who\s+writes\s+the\s+plan\s+nobody\s+has\s+seen\b/iu,
  /\bleave\s+the\s+path\s+that\s+was\s+drawn\s+for\s+us\b/iu,
  /\bnight\s+is\s+(?:not\s+sadness|space)\b/iu,
  /\buniform\s+for\s+the\s+part\s+of\s+you\s+that\s+is\s+real\b/iu,
  /\bgarments\s+built\s+to\s+disappear\s+into\s+the\s+dark\b/iu,
  /\bwe\s+make\s+clothing\s+for\s+people\s+who\s+think\s+differently\b/iu,
  /\bthe\s+best\s+parts\s+of\s+them\s+exist(?:\s+after[\s-]*dark)?\b/iu,
  /\bmade\s+to\s+be\s+worn\s+after[\s-]*dark\b/iu,
  /\b(?:multi[\s-]*brand\s+streetwear|shop\s+streetwear\s+from\s+(?:multiple|different)\s+brands?)\b/iu,
];

const AFTER_DARK_IDENTITY_LABEL = /^(?:(?:drop[\s_-]*\d+)\s*[—–:-]\s*)?after[\s-]*dark[.!?]?$/iu;
const AFTER_DARK_LABEL_WORDING = /\bafter[\s-]*dark\b/iu;

/**
 * Return saved copy unchanged unless it is blank or matches a known former
 * identity phrase. Generic retail terms and arbitrary saved brand names are
 * deliberately not treated as legacy copy.
 */
export function cleanStoreCopy(value: string | null | undefined, fallback: string): string {
  const text = typeof value === "string" ? value : "";
  const trimmed = text.trim();
  if (!trimmed) return fallback;

  if (
    AFTER_DARK_IDENTITY_LABEL.test(trimmed) ||
    LEGACY_IDENTITY_PATTERNS.some((pattern) => pattern.test(trimmed)) ||
    LEGACY_COPY_PATTERNS.some((pattern) => pattern.test(trimmed))
  ) {
    return fallback;
  }

  return text;
}

/** Clean a short public name/label, where any After Dark wording is an identity label. */
export function cleanPublicLabel(value: string | null | undefined, fallback: string): string {
  const text = typeof value === "string" ? value : "";
  if (AFTER_DARK_LABEL_WORDING.test(text)) return fallback;
  return cleanStoreCopy(text, fallback);
}

type ProductCopy = {
  name: string;
  description: string;
  details: string;
  care: string;
  categoryName: string | null;
};

type DisplayProduct<T extends ProductCopy> = Omit<T, keyof ProductCopy> & ProductCopy;

/** Project only visible copy; identifiers, price, inventory, sizes and images remain untouched. */
export function displayProductCopy<T extends ProductCopy>(product: T): DisplayProduct<T> {
  return {
    ...product,
    name: cleanPublicLabel(product.name, "5HIFT Product"),
    description: cleanStoreCopy(product.description, ""),
    details: cleanStoreCopy(product.details, ""),
    care: cleanStoreCopy(product.care, ""),
    categoryName: product.categoryName === null
      ? null
      : cleanPublicLabel(product.categoryName, "") || null,
  } as DisplayProduct<T>;
}

type CategoryCopy = {
  name: string;
  description: string;
};

type DisplayCategory<T extends CategoryCopy> = Omit<T, keyof CategoryCopy> & CategoryCopy;

export function displayCategoryCopy<T extends CategoryCopy>(category: T): DisplayCategory<T> {
  return {
    ...category,
    name: cleanPublicLabel(category.name, "Category"),
    description: cleanStoreCopy(category.description, ""),
  } as DisplayCategory<T>;
}

type DropReferenceCopy = {
  name: string;
  subtitle: string;
};

type DisplayDropReference<T extends DropReferenceCopy> = Omit<T, keyof DropReferenceCopy> & DropReferenceCopy;

export function displayDropReferenceCopy<T extends DropReferenceCopy>(drop: T): DisplayDropReference<T> {
  return {
    ...drop,
    name: cleanPublicLabel(drop.name, "5HIFT Release"),
    subtitle: cleanPublicLabel(drop.subtitle, ""),
  } as DisplayDropReference<T>;
}

type DropCopy = DropReferenceCopy & {
  description: string;
  products: readonly ProductCopy[];
};

type DisplayDrop<T extends DropCopy> = Omit<T, keyof DropCopy> & {
  name: string;
  subtitle: string;
  description: string;
  products: DisplayProduct<T["products"][number]>[];
};

export function displayDropCopy<T extends DropCopy>(drop: T): DisplayDrop<T> {
  return {
    ...drop,
    ...displayDropReferenceCopy(drop),
    description: cleanStoreCopy(drop.description, ""),
    products: drop.products.map(displayProductCopy),
  } as DisplayDrop<T>;
}

export function productMetadataCopy(product: ProductCopy) {
  const display = displayProductCopy(product);
  const title = `${display.name} — 5HIFT`;
  return {
    title,
    description: display.description.slice(0, 160) || `Product details for ${display.name} at 5HIFT.`,
  };
}

export function categoryMetadataCopy(category: CategoryCopy) {
  const display = displayCategoryCopy(category);
  return {
    title: `${display.name} — 5HIFT`,
    description: display.description || `Browse ${display.name} at 5HIFT.`,
  };
}

export function dropMetadataCopy(drop: DropReferenceCopy) {
  const display = displayDropReferenceCopy(drop);
  const dropTitle = display.subtitle && display.subtitle !== display.name
    ? `${display.name} — ${display.subtitle}`
    : display.name;
  const title = `${dropTitle} — 5HIFT`;
  return {
    title,
    description: "Explore products in this 5HIFT release.",
  };
}
