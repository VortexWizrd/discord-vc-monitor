import { pgTable, varchar } from "drizzle-orm/pg-core";

export const voiceChannelsTable = pgTable("voice_channels", {
  guildId: varchar({ length: 32 }).unique().primaryKey().notNull(),
  channelId: varchar({ length: 32 }).unique().notNull(),
});
