import { bigint, jsonb, pgTable, text } from "drizzle-orm/pg-core";

export interface NotificationPrefs {
  weeklySummary?: boolean;
  placesRefreshAlerts?: boolean;
  productUpdates?: boolean;
}

export const places = pgTable("places", {
  placeId: text("place_id").primaryKey(),
  rawDetails: jsonb("raw_details").notNull(),
  fetchedAt: bigint("fetched_at", { mode: "number" }).notNull(),
});

export const users = pgTable("users", {
  id: text("id").primaryKey(),
  googleSub: text("google_sub").unique(),
  email: text("email").notNull(),
  name: text("name"),
  picture: text("picture"),
  passwordHash: text("password_hash"),
  phone: text("phone"),
  company: text("company"),
  role: text("role"),
  location: text("location"),
  websiteUrl: text("website_url"),
  bio: text("bio"),
  billingName: text("billing_name"),
  billingEmail: text("billing_email"),
  billingAddress: text("billing_address"),
  notificationPrefs: jsonb("notification_prefs").$type<NotificationPrefs>(),
  plan: text("plan", { enum: ["free", "starter", "growth"] })
    .notNull()
    .default("free"),
  billingCycle: text("billing_cycle", { enum: ["monthly", "annual"] })
    .notNull()
    .default("monthly"),
  createdAt: bigint("created_at", { mode: "number" }).notNull(),
  lastLoginAt: bigint("last_login_at", { mode: "number" }).notNull(),
  updatedAt: bigint("updated_at", { mode: "number" }),
});

export const usageEvents = pgTable("usage_events", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  kind: text("kind", { enum: ["generation"] }).notNull(),
  createdAt: bigint("created_at", { mode: "number" }).notNull(),
});

export const sites = pgTable("sites", {
  id: text("id").primaryKey(),
  userId: text("user_id"),
  slug: text("slug").notNull().unique(),
  placeId: text("place_id")
    .notNull()
    .references(() => places.placeId),
  category: text("category").notNull(),
  config: jsonb("config").notNull(),
  status: text("status", { enum: ["draft", "published"] })
    .notNull()
    .default("draft"),
  createdAt: bigint("created_at", { mode: "number" }).notNull(),
  updatedAt: bigint("updated_at", { mode: "number" }).notNull(),
  publishedAt: bigint("published_at", { mode: "number" }),
});

export const jobs = pgTable("jobs", {
  id: text("id").primaryKey(),
  userId: text("user_id"),
  template: text("template"),
  placeId: text("place_id").notNull(),
  siteId: text("site_id"),
  status: text("status", {
    enum: ["pending", "running", "completed", "failed"],
  })
    .notNull()
    .default("pending"),
  step: text("step").notNull().default("found"),
  error: text("error"),
  createdAt: bigint("created_at", { mode: "number" }).notNull(),
});
