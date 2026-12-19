import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  MessageFlags,
  PermissionFlagsBits,
} from "discord.js";
import { db } from "../../db/index.js";
import { mediaTable } from "../../db/schema.js";
import { eq } from "drizzle-orm/sql";
import { unlink } from "node:fs/promises";
import { join } from "path";

export default {
  data: new SlashCommandBuilder()
    .setName("deletemedia")
    .setDescription("Delete a stored media file")
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addIntegerOption((option) =>
      option.setName("id").setDescription("Database ID").setRequired(true),
    ),
  async execute(interaction: ChatInputCommandInteraction) {
    const id = interaction.options.getInteger("id", true);

    const [row] = await db
      .select()
      .from(mediaTable)
      .where(eq(mediaTable.id, id));

    if (!row)
      return interaction.reply({
        content: "File not found",
        flags: MessageFlags.Ephemeral,
      });

    try {
      await unlink(join(process.cwd(), row.path));
    } catch (err: any) {
      if (err?.code !== "ENOENT") {
        return interaction.reply({
          content: "Failed to delete media file",
          flags: MessageFlags.Ephemeral,
        });
      }
    }

    await db.delete(mediaTable).where(eq(mediaTable.id, id));

    return interaction.reply({
      content: `Deleted media \`${row.name}\``,
      flags: MessageFlags.Ephemeral,
    });
  },
};
