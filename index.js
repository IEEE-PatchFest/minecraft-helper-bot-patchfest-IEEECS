// minecraft-helper-bot / index.js
// Minimal PatchFest Starter Bot

require('dotenv').config();
const mineflayer = require('mineflayer');

// Create the bot instance
const bot = mineflayer.createBot({
  host: process.env.MC_HOST || "localhost",     // Server IP
  port: process.env.MC_PORT ? parseInt(process.env.MC_PORT) : 25565,
  username: process.env.MC_USERNAME || "PatchFestBot" // Bot username
});

// Bot events
bot.once("spawn", () => {
  console.log("🤖 Bot successfully spawned into the world!");
});

// Basic chat command listener
bot.on("chat", (username, message) => {
  if (username === bot.username) return; // ignore itself

  // .hello command
  if (message === ".hello") {
    bot.chat(`Hello ${username}! I am your helper bot 🤝`);
    return;
  }

  // .help command
  if (message === ".help") {
    bot.whisper(
      username,
      [
        "📘 Helper Bot Commands",
        "----------------------",
        ".help   - Show this help menu",
        ".hello  - Get a greeting from the bot",
        "",
        "🚧 Coming Soon",
        "--------------",
        ".stats  - View your player stats",
        ".time   - Show server time",
        ".home   - Teleport to home",
        ".trade  - Trade with players"
      ].join("\n")
    );
  }
});
