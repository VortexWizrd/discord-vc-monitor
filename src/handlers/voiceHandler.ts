import { Client, VoiceChannel } from "discord.js";
import { joinVoiceChannel, VoiceConnectionStatus } from "@discordjs/voice";
import { client } from "../index.js";
import { db } from "../db/index.js";
import { voiceChannelsTable } from "../db/schema.js";

class VoiceHandler {
  client: Client;

  constructor(client: Client) {
    this.client = client;
  }

  async joinVoice(channel: VoiceChannel) {
    if (!channel.guild) return false;
    const connection = joinVoiceChannel({
      channelId: channel.id,
      guildId: channel.guild.id,
      adapterCreator: channel.guild.voiceAdapterCreator,
      selfDeaf: false,
      selfMute: false,
    });

    connection.on(VoiceConnectionStatus.Ready, () => {
      console.log(
        `Joined voice channel ${channel.id} from guild ${channel.guildId}`,
      );
    });

    // Handle reconnections
    connection.on(VoiceConnectionStatus.Disconnected, async () => {
      connection.destroy();
    });

    connection.on(VoiceConnectionStatus.Destroyed, async () => {
      console.log(
        `Disconnected from voice channel ${channel.id} from guild ${channel.guildId}, reconnecting...`,
      );
      this.joinVoice(channel);
    });

    return !!connection;
  }

  async startMonitoring() {
    const rows = await db.select().from(voiceChannelsTable);

    for (const row of rows) {
      try {
        const guild = await client.guilds.cache.get(row.guildId);
        if (!guild) throw new Error("Failed to get guild");
        const channel = guild.channels.cache.get(row.channelId);
        if (!channel) throw new Error("Failed to get channel");
        if (!(channel instanceof VoiceChannel))
          throw new Error("Channel is not voice channel");
        this.joinVoice(channel);
      } catch (err) {
        console.log(
          `Failed joining voice channel ${row.channelId} from guild ${row.guildId}: ${err}`,
        );
      }
    }
  }
}

export default new VoiceHandler(client);
