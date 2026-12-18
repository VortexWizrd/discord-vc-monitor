CREATE TABLE "voice_channels" (
	"guildId" varchar(32) PRIMARY KEY NOT NULL,
	"channelId" varchar(32) NOT NULL,
	CONSTRAINT "voice_channels_guildId_unique" UNIQUE("guildId"),
	CONSTRAINT "voice_channels_channelId_unique" UNIQUE("channelId")
);
