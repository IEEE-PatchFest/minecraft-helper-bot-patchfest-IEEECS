// minecraft-helper-bot / index.js
// Minimal PatchFest Starter Bot

require('dotenv').config();
const mineflayer = require('mineflayer');

// Create the bot instance
const bot = mineflayer.createBot({
  host: process.env.MC_HOST || "localhost",      // Server IP
  port: process.env.MC_PORT ? parseInt(process.env.MC_PORT) : 25565,
  username: process.env.MC_USERNAME || "PatchFestBot" // Bot username
});

// Bot events
bot.once("spawn", () => {
  console.log("🤖 Bot successfully spawned into the world!");
  
  // Feature 1: Send welcome message
  bot.chat("Bot ready! Type .help to see commands."); 
});

// Basic chat command listener
bot.on("chat", (username, message) => {

  if (username === bot.username) return; // ignore itself
  
  // Feature 2: Basic chat commands (.hello and .help)
  if (message === ".hello") {
    bot.chat(`Hello ${username}! I am your helper bot 🤝`);
  } else if (message === ".help") {
    const commands = [
      ".hello - Get a friendly greeting from the bot.",
      ".help - Display this command list."
    ];
    bot.chat(`Available Commands: ${commands.join(" | ")}`);
  }
});