import {
  AttachmentBuilder,
  type Client,
  type GuildTextBasedChannel,
} from "discord.js";
import { client } from "../index.js";
import { db } from "../db/index.js";
import { mediaTable, mediaTimersTable } from "../db/schema.js";
import { sql } from "drizzle-orm";
import { extname, join } from "path";

class MediaHandler {
  client: Client;
  timers: Map<string, NodeJS.Timeout>;

  constructor(client: Client) {
    this.client = client;
    this.timers = new Map();
  }

  async sendRandomMedia(channel: GuildTextBasedChannel) {
    const [row] = await db
      .select()
      .from(mediaTable)
      .orderBy(sql`random()`)
      .limit(1);

    if (!row) return;

    const absPath = join(process.cwd(), row.path);
    const file = new AttachmentBuilder(absPath, {
      name: `${row.name}${extname(absPath)}`,
    });

    await channel.send({ files: [file] });
  }

  startTimer(channel: GuildTextBasedChannel, interval: number) {
    const existing = this.timers.get(channel.guildId);
    if (existing) clearInterval(existing);

    const handle = setInterval(() => {
      this.sendRandomMedia(channel).catch((err) =>
        console.log(
          `Failed sending media to channel ${channel.id} from guild ${channel.guildId}: ${err}`,
        ),
      );
    }, interval * 1000);

    this.timers.set(channel.guildId, handle);
  }

  stopTimer(guildId: string) {
    const existing = this.timers.get(guildId);
    if (existing) clearInterval(existing);
    this.timers.delete(guildId);
  }

  async startTimers() {
    const rows = await db.select().from(mediaTimersTable);

    for (const row of rows) {
      try {
        const guild = client.guilds.cache.get(row.guildId);
        if (!guild) throw new Error("Failed to get guild");
        const channel = guild.channels.cache.get(row.channelId);
        if (!channel) throw new Error("Failed to get channel");
        if (!channel.isSendable()) throw new Error("Channel is not sendable");
        this.startTimer(channel, row.interval);
      } catch (err) {
        console.log(
          `Failed starting media timer for channel ${row.channelId} from guild ${row.guildId}: ${err}`,
        );
      }
    }
  }
}

export default new MediaHandler(client);
