import {
  boolean,
  customType,
  index,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";

const bytea = customType<{ data: Buffer; driverData: Buffer }>({
  dataType() {
    return "bytea";
  },
});

/* ---------- Admin ---------- */
export const adminUsers = pgTable("admin_users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const adminSessions = pgTable("admin_sessions", {
  id: serial("id").primaryKey(),
  tokenHash: text("token_hash").notNull().unique(),
  adminId: integer("admin_id")
    .notNull()
    .references(() => adminUsers.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const loginAttempts = pgTable("login_attempts", {
  id: serial("id").primaryKey(),
  ip: text("ip").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

/* ---------- Catalogue ---------- */
export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  sortOrder: integer("sort_order").notNull().default(0),
  /** Optional editorial image shown on the public Categories index. */
  imageUrl: text("image_url").notNull().default(""),
  /** Optional short line shown under the category name. */
  description: text("description").notNull().default(""),
});

export const products = pgTable(
  "products",
  {
    id: serial("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    name: text("name").notNull(),
    description: text("description").notNull().default(""),
    details: text("details").notNull().default(""),
    care: text("care").notNull().default(""),
    price: integer("price").notNull(),
    categoryId: integer("category_id").references(() => categories.id, {
      onDelete: "set null",
    }),
    featured: boolean("featured").notNull().default(false),
    published: boolean("published").notNull().default(true),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [index("products_published_idx").on(t.published, t.createdAt)],
);

export const productSizes = pgTable(
  "product_sizes",
  {
    id: serial("id").primaryKey(),
    productId: integer("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    size: text("size").notNull(),
    stock: integer("stock").notNull().default(0),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (t) => [unique("product_sizes_unique").on(t.productId, t.size)],
);

export const productImages = pgTable("product_images", {
  id: serial("id").primaryKey(),
  productId: integer("product_id")
    .notNull()
    .references(() => products.id, { onDelete: "cascade" }),
  url: text("url").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
});

/* Uploaded images are stored in Postgres so they survive redeployments
   on serverless hosts (Vercel has no persistent disk). */
export const media = pgTable("media", {
  id: uuid("id").primaryKey().defaultRandom(),
  mime: text("mime").notNull(),
  data: bytea("data").notNull(),
  size: integer("size").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

/* ---------- Drops ---------- */
/** A drop is a curated release: a named, ordered group of products (e.g. DROP_001 — AFTER DARK). */
export const drops = pgTable(
  "drops",
  {
    id: serial("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    /** e.g. DROP_001 */
    name: text("name").notNull(),
    /** e.g. AFTER DARK */
    subtitle: text("subtitle").notNull().default(""),
    description: text("description").notNull().default(""),
    coverImage: text("cover_image").notNull().default(""),
    published: boolean("published").notNull().default(false),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [index("drops_published_idx").on(t.published, t.sortOrder)],
);

/** Products assigned to a drop. Removing a drop or a product only removes the link. */
export const dropProducts = pgTable(
  "drop_products",
  {
    id: serial("id").primaryKey(),
    dropId: integer("drop_id")
      .notNull()
      .references(() => drops.id, { onDelete: "cascade" }),
    productId: integer("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (t) => [unique("drop_products_unique").on(t.dropId, t.productId)],
);

/* ---------- Delivery ---------- */
export const wilayas = pgTable("wilayas", {
  code: integer("code").primaryKey(),
  name: text("name").notNull(),
  homePrice: integer("home_price"),
  deskPrice: integer("desk_price"),
  homeEnabled: boolean("home_enabled").notNull().default(true),
  deskEnabled: boolean("desk_enabled").notNull().default(true),
});

/* ---------- Orders ---------- */
export const orders = pgTable(
  "orders",
  {
    id: serial("id").primaryKey(),
    reference: text("reference").notNull().unique(),
    productId: integer("product_id").references(() => products.id, {
      onDelete: "set null",
    }),
    productName: text("product_name").notNull(),
    productImage: text("product_image"),
    size: text("size").notNull(),
    productPrice: integer("product_price").notNull(),
    firstName: text("first_name").notNull(),
    lastName: text("last_name").notNull(),
    phone: text("phone").notNull(),
    wilayaCode: integer("wilaya_code").notNull(),
    wilayaName: text("wilaya_name").notNull(),
    municipality: text("municipality").notNull(),
    deliveryMethod: text("delivery_method").notNull(), // 'home' | 'desk'
    deliveryFee: integer("delivery_fee").notNull(),
    total: integer("total").notNull(),
    status: text("status").notNull().default("new"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [index("orders_status_idx").on(t.status), index("orders_created_idx").on(t.createdAt)],
);

/* ---------- Content & settings ---------- */
export const siteSettings = pgTable("site_settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
});

export const subscribers = pgTable("subscribers", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});
