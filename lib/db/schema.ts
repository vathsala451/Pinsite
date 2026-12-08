import * as pgSchema from "./schema.pg";
import * as sqliteSchema from "./schema.sqlite";
import type { NotificationPrefs } from "./schema.pg";

export type { NotificationPrefs };

const usePg = Boolean(process.env.DATABASE_URL?.trim());
const active = (usePg ? pgSchema : sqliteSchema) as unknown as typeof pgSchema;

export const places = active.places;
export const users = active.users;
export const usageEvents = active.usageEvents;
export const sites = active.sites;
export const jobs = active.jobs;

export type UserRow = typeof pgSchema.users.$inferSelect;
export type PlaceRow = typeof pgSchema.places.$inferSelect;
export type SiteRow = typeof pgSchema.sites.$inferSelect;
export type JobRow = typeof pgSchema.jobs.$inferSelect;
