import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const places = sqliteTable("places", {
  placeId: text("place_id").primaryKey(),
  rawDetails: text("raw_details", { mode: "json" }).notNull(),
  fetchedAt: integer("fetched_at", { mode: "number" }).notNull(),
});

export interface NotificationPrefs {
  weeklySummary?: boolean;
  placesRefreshAlerts?: boolean;
  productUpdates?: boolean;
}

export const users = sqliteTable("users", {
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
  notificationPrefs: text("notification_prefs", { mode: "json" }).$type<NotificationPrefs>(),
  plan: text("plan", { enum: ["free", "starter", "growth"] }).notNull().default("free"),
  billingCycle: text("billing_cycle", { enum: ["monthly", "annual"] }).notNull().default("monthly"),
  createdAt: integer("created_at", { mode: "number" }).notNull(),
  lastLoginAt: integer("last_login_at", { mode: "number" }).notNull(),
  updatedAt: integer("updated_at", { mode: "number" }),
});

export const usageEvents = sqliteTable("usage_events", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  kind: text("kind", { enum: ["generation"] }).notNull(),
  createdAt: integer("created_at", { mode: "number" }).notNull(),
});

export const sites = sqliteTable("sites", {
  id: text("id").primaryKey(),
  userId: text("user_id"),
  slug: text("slug").notNull().unique(),
  placeId: text("place_id")
    .notNull()
    .references(() => places.placeId),
  category: text("category").notNull(),
  config: text("config", { mode: "json" }).notNull(),
  status: text("status", { enum: ["draft", "published"] })
    .notNull()
    .default("draft"),
  createdAt: integer("created_at", { mode: "number" }).notNull(),
  updatedAt: integer("updated_at", { mode: "number" }).notNull(),
  publishedAt: integer("published_at", { mode: "number" }),
});

export const jobs = sqliteTable("jobs", {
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
  createdAt: integer("created_at", { mode: "number" }).notNull(),
});

export type UserRow = typeof users.$inferSelect;
export type PlaceRow = typeof places.$inferSelect;
export type SiteRow = typeof sites.$inferSelect;
export type JobRow = typeof jobs.$inferSelect;
