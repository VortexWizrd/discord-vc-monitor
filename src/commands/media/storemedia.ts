import {
  SlashCommandBuilder,
  PermissionFlagsBits,
  ChatInputCommandInteraction,
  MessageFlags,
} from "discord.js";
import { db } from "../../db/index.js";
import { mediaTable } from "../../db/schema.js";
import { extname, join } from "path";
import { mkdir, unlink, writeFile } from "fs/promises";
import { eq } from "drizzle-orm/sql";

const MEDIA_DIR = join(process.cwd(), "media");

export default {
  data: new SlashCommandBuilder()
    .setName("storemedia")
    .setDescription("Store a media file")
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addAttachmentOption((option) =>
      option
        .setName("attachment")
        .setDescription("file to store")
        .setRequired(true),
    )
    .addStringOption((option) =>
      option.setName("name").setDescription("name").setRequired(true),
    )
    .addStringOption((option) =>
      option
        .setName("description")
        .setDescription("description of the file")
        .setRequired(true),
    ),
  async execute(interaction: ChatInputCommandInteraction) {
    await mkdir(MEDIA_DIR, { recursive: true });

    await interaction.deferReply({ flags: MessageFlags.Ephemeral });
    try {
      const attachment = interaction.options.getAttachment("attachment");
      if (!attachment)
        return interaction.editReply({
          content: "Missing attachment",
        });

      const name = interaction.options.getString("name");
      const description = interaction.options.getString("name");
      if (!name || !description)
        return interaction.reply({
          content: "Missing name/description",
        });

      const ext = extname(attachment.name) || ".bin";
      const res = await fetch(attachment.url);
      const buffer = Buffer.from(await res.arrayBuffer());

      const row = await db.transaction(async (tx) => {
        const [insert] = await tx
          .insert(mediaTable)
          .values({
            name: name,
            description: description,
            path: "",
          })
          .returning();

        if (!insert) throw new Error();

        const relPath = join("media", `${insert.id}${ext}`);
        const absPath = join(process.cwd(), relPath);

        try {
          await writeFile(absPath, buffer);
        } catch (e) {
          await unlink(absPath).catch(() => {});
          throw e;
        }

        const [updated] = await tx
          .update(mediaTable)
          .set({ path: relPath })
          .where(eq(mediaTable.id, insert.id))
          .returning();

        return updated;
      });

      if (!row) throw new Error();

      return interaction.editReply({
        content: `Saved media to with id ${row.id} to ${row.path}`,
      });
    } catch (err) {
      return interaction.reply({
        content: "Failed to upload media",
        flags: MessageFlags.Ephemeral,
      });
    }
  },
};
