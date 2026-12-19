import { Client, Events } from "discord.js";
import mediaHandler from "../../handlers/mediaHandler.js";

export default {
  data: {
    type: Events.ClientReady,
    once: true,
  },
  execute(client: Client): void {
    mediaHandler.startTimers();
  },
};
