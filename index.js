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

  if (message === ".hello") {
    bot.chat(`Hello ${username}! I am your helper bot 🤝`);
  }

  if (message === ".help") {
    const helpMessage = `
Available Commands:
[✓] .hello - Greets you back with a friendly message
[✓] .help - Shows this list of commands
[✓] .players - Lists all online players
[✓] .time - Shows the current time of day
[✓] .weather - Checks if it's raining or clear
[✓] .location - Shows the bot's current position
[✓] .inventory - Displays items in the bot's inventory

Coming Soon:
[ ] .tp <player> - Teleports you to another player
[ ] .follow <player> - Follows a specific player
[ ] .stop - Stops following
[ ] .mine <block> - Mines a nearby block
[ ] .build <house/tower> - Builds a simple structure
[ ] .craft <item> - Crafts an item if possible
[ ] .eat - Eats food from inventory
[ ] .drop <item> - Drops an item from inventory
[ ] .look <direction> - Makes the bot look in a direction
[ ] .jump - Makes the bot jump
[ ] .attack - Attacks the nearest entity
[ ] .guard - Guards a position
[ ] .farm - Starts farming nearby crops

Type a command to use it! More features coming soon.
    `.trim();
    bot.whisper(username, helpMessage);
  }

  if (message === ".players") {
    const players = Object.keys(bot.players).filter(p => p !== bot.username);
    bot.whisper(username, `Online players: ${players.join(', ') || 'None'}`);
  }

  if (message === ".time") {
    const timeOfDay = bot.time.timeOfDay;
    const timeDesc = timeOfDay < 6000 ? 'Dawn' : timeOfDay < 12000 ? 'Day' : timeOfDay < 18000 ? 'Dusk' : 'Night';
    bot.whisper(username, `Current time: ${timeDesc} (${timeOfDay} ticks)`);
  }

  if (message === ".weather") {
    const weather = bot.isRaining ? 'Raining' : 'Clear';
    bot.whisper(username, `Weather: ${weather}`);
  }

  if (message === ".location") {
    const pos = bot.entity.position;
    bot.whisper(username, `My location: x=${Math.floor(pos.x)}, y=${Math.floor(pos.y)}, z=${Math.floor(pos.z)}`);
  }

  if (message === ".inventory") {
    const items = bot.inventory.items.map(item => `${item.displayName || item.name} x${item.count}`).join(', ');
    bot.whisper(username, `Inventory: ${items || 'Empty'}`);
  }
});
