import { Client, GatewayIntentBits } from "discord.js";
import eventHandler from "./handlers/eventHandler.js";
import { runMigrations } from "./db/migrate.js";

export const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildVoiceStates,
  ],
});

(async () => {
  await runMigrations();
  console.log("Finished running migrations, starting bot...");
  await eventHandler(client);
  client.login(process.env.DISCORD_TOKEN);
})();
