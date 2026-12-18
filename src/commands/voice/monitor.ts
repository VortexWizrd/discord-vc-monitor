import {
  SlashCommandBuilder,
  EmbedBuilder,
  PermissionFlagsBits,
  ChatInputCommandInteraction,
  VoiceChannel,
  MessageFlags,
} from "discord.js";
import { db } from "../../db/index.js";
import { voiceChannelsTable } from "../../db/schema.js";
import voiceHandler from "../../handlers/voiceHandler.js";

export default {
  data: new SlashCommandBuilder()
    .setName("monitor")
    .setDescription("Monitor a voice channel")
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addChannelOption((option) =>
      option
        .setName("channel")
        .setDescription("The voice channel to monitor")
        .setRequired(true),
    ),
  async execute(interaction: ChatInputCommandInteraction) {
    // check if channel is a voice channel
    const channel = interaction.options.getChannel("channel");
    if (!(channel instanceof VoiceChannel))
      return interaction.reply({
        content: "Not a voice channel",
        flags: MessageFlags.Ephemeral,
      });

    // check if channel is in guild
    if (!channel.guild)
      return interaction.reply({
        content: "Must be in a guild",
        flags: MessageFlags.Ephemeral,
      });

    // add to db
    const [row] = await db
      .insert(voiceChannelsTable)
      .values({
        guildId: channel.guildId,
        channelId: channel.id,
      })
      .onConflictDoUpdate({
        target: voiceChannelsTable.guildId,
        set: { channelId: channel.id },
      })
      .returning();

    if (row) {
      voiceHandler.joinVoice(channel);

      return interaction.reply({
        content:
          "Started monitoring voice channel with id `" + channel.id + "`",
        flags: MessageFlags.Ephemeral,
      });
    } else {
      return interaction.reply({
        content: "Failed to add voice channel to monitoring list",
        flags: MessageFlags.Ephemeral,
      });
    }
  },
};
