import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  MessageFlags,
  PermissionFlagsBits,
} from "discord.js";
import { db } from "../../db/index.js";
import { mediaTimersTable } from "../../db/schema.js";
import { eq } from "drizzle-orm/sql";
import mediaHandler from "../../handlers/mediaHandler.js";

export default {
  data: new SlashCommandBuilder()
    .setName("deletemediatimer")
    .setDescription("Delete all media timers in the current guild")
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
  async execute(interaction: ChatInputCommandInteraction) {
    if (!interaction.guildId)
      return interaction.reply({
        content: "This command can only be used in a guild",
        flags: MessageFlags.Ephemeral,
      });

    await db
      .delete(mediaTimersTable)
      .where(eq(mediaTimersTable.guildId, interaction.guildId));

    mediaHandler.stopTimer(interaction.guildId);

    return interaction.reply({
      content: "Done",
      flags: MessageFlags.Ephemeral,
    });
  },
};
