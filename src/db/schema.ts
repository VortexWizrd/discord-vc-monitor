import { date, integer, pgTable, text, varchar } from "drizzle-orm/pg-core";

export const voiceChannelsTable = pgTable("voice_channels", {
  guildId: varchar({ length: 32 }).unique().primaryKey().notNull(),
  channelId: varchar({ length: 32 }).unique().notNull(),
});

export const mediaTable = pgTable("media", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  name: text().unique().notNull(),
  description: text().notNull(),
  path: text().notNull(),
});

export const mediaTimersTable = pgTable("media_timers", {
  guildId: varchar({ length: 32 }).unique().primaryKey().notNull(),
  channelId: varchar({ length: 32 }).unique().notNull(),
  interval: integer().notNull().default(3600),
  startDate: date().notNull().defaultNow(),
});
