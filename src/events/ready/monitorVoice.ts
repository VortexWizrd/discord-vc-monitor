import { Client, Events } from "discord.js";
import voiceHandler from "../../handlers/voiceHandler.js";

export default {
  data: {
    type: Events.ClientReady,
    once: true,
  },
  execute(client: Client): void {
    voiceHandler.startMonitoring();
  },
};
