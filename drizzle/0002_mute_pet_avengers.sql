CREATE TABLE "media_timers" (
	"guildId" varchar(32) PRIMARY KEY NOT NULL,
	"channelId" varchar(32) NOT NULL,
	"interval" integer DEFAULT 3600 NOT NULL,
	"startDate" date DEFAULT now() NOT NULL,
	CONSTRAINT "media_timers_guildId_unique" UNIQUE("guildId"),
	CONSTRAINT "media_timers_channelId_unique" UNIQUE("channelId")
);
