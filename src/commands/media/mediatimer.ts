import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  MessageFlags,
  PermissionFlagsBits,
} from "discord.js";
import { db } from "../../db/index.js";
import { mediaTimersTable } from "../../db/schema.js";
import mediaHandler from "../../handlers/mediaHandler.js";

export default {
  data: new SlashCommandBuilder()
    .setName("mediatimer")
    .setDescription("Create a timer to send random media to a channel")
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addChannelOption((option) =>
      option.setName("channel").setDescription("channel").setRequired(true),
    )
    .addIntegerOption((option) =>
      option
        .setName("interval")
        .setDescription("Interval (in seconds)")
        .setRequired(true),
    ),
  async execute(interaction: ChatInputCommandInteraction) {
    const interactionChannel = interaction.options.getChannel("channel");
    if (interactionChannel == null)
      return interaction.reply({
        content: "No channel found",
        flags: MessageFlags.Ephemeral,
      });

    const channel = await interaction.guild?.channels.fetch(
      interactionChannel.id,
    );

    if (!channel || !channel.isSendable()) {
      return interaction.reply({
        content: "Not a text channel",
        flags: MessageFlags.Ephemeral,
      });
    }

    const interval = interaction.options.getInteger("interval");

    if (interval == null || interval < 1)
      return interaction.reply({
        content: "Interval must be at least 1 second",
        flags: MessageFlags.Ephemeral,
      });

    const [row] = await db
      .insert(mediaTimersTable)
      .values({
        guildId: channel.guildId,
        channelId: channel.id,
        interval: interval,
      })
      .onConflictDoUpdate({
        target: mediaTimersTable.guildId,
        set: { channelId: channel.id, interval: interval },
      })
      .returning();

    if (!row)
      return interaction.reply({
        content: "Failed to create media timer",
        flags: MessageFlags.Ephemeral,
      });

    mediaHandler.startTimer(channel, interval);

    return interaction.reply({
      content: `Sending random media to <#${channel.id}> every ${interval} seconds`,
      flags: MessageFlags.Ephemeral,
    });
  },
};
