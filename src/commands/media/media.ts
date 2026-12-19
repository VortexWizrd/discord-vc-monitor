import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  MessageFlags,
  AttachmentBuilder,
} from "discord.js";
import { db } from "../../db/index.js";
import { mediaTable } from "../../db/schema.js";
import { eq, ilike, or } from "drizzle-orm/sql";
import { extname, join } from "path";

export default {
  data: new SlashCommandBuilder()
    .setName("media")
    .setDescription("Returns a stored media file")
    .addIntegerOption((option) =>
      option.setName("id").setDescription("Database ID").setRequired(false),
    )
    .addStringOption((option) =>
      option
        .setName("search")
        .setDescription("Search query")
        .setRequired(false),
    ),
  async execute(interaction: ChatInputCommandInteraction) {
    const fileId = interaction.options.getInteger("id");
    const fileQuery = interaction.options.getString("search");

    if (fileId) {
      const [row] = await db
        .select()
        .from(mediaTable)
        .where(eq(mediaTable.id, fileId));

      if (!row)
        return await interaction.reply({
          content: "File not found",
          flags: MessageFlags.Ephemeral,
        });

      const absPath = join(process.cwd(), row.path);

      const file = new AttachmentBuilder(absPath, {
        name: `${row.name}${extname(absPath)}`,
      });

      return interaction.reply({
        files: [file],
      });
    } else if (fileQuery) {
      const pattern = `%${fileQuery}%`;
      const [row] = await db
        .select()
        .from(mediaTable)
        .where(
          or(
            ilike(mediaTable.name, pattern),
            ilike(mediaTable.description, pattern),
          ),
        );
      if (!row)
        return await interaction.reply({
          content: "File not found",
          flags: MessageFlags.Ephemeral,
        });

      const absPath = join(process.cwd(), row.path);

      const file = new AttachmentBuilder(absPath, {
        name: `${row.name}${extname(absPath)}`,
      });

      return interaction.reply({
        files: [file],
      });
    }
  },
};
