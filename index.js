// minecraft-helper-bot / index.js
// Minimal PatchFest Starter Bot

require('dotenv').config();
const mineflayer = require('mineflayer');

// Create the bot instance
const bot = mineflayer.createBot({
  host: process.env.MC_HOST || 'localhost',     // Server IP
  port: process.env.MC_PORT ? Number(process.env.MC_PORT) : 25565,
  username: process.env.MC_USERNAME || 'PatchFestBot' // Bot username
});

// Bot events
bot.once('spawn', () => {
  console.log('🤖 Bot successfully spawned into the world!');
});

// Handle errors safely
bot.on('error', (err) => {
  console.error('Bot error:', err.message);
});

// Handle disconnects
bot.on('end', () => {
  console.log('Bot disconnected from server.');
});

// Basic chat command listener
bot.on('chat', (username, message) => {
  if (username === bot.username) return; // ignore itself

  if (message === '.hello') {
    bot.chat(`Hello ${username}! I am your helper bot 🤝`);
  }
});

