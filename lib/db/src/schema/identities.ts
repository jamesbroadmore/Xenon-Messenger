import { pgTable, text, boolean, timestamp, uuid } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const identitiesTable = pgTable("identities", {
  id: uuid("id").primaryKey().defaultRandom(),
  xid: text("xid").notNull().unique(),
  displayName: text("display_name").notNull(),
  avatar: text("avatar"),
  isActive: boolean("is_active").notNull().default(false),
  ghostMode: boolean("ghost_mode").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertIdentitySchema = createInsertSchema(identitiesTable).omit({
  id: true,
  createdAt: true,
});

export type InsertIdentity = z.infer<typeof insertIdentitySchema>;
export type Identity = typeof identitiesTable.$inferSelect;
