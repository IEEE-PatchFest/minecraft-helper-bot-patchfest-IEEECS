// minecraft-helper-bot / index.js
// PatchFest Minecraft Helper Bot
// Feature: Area-based mining automation

require("dotenv").config();
const mineflayer = require("mineflayer");

// -------------------- BOT SETUP --------------------
const bot = mineflayer.createBot({
  host: process.env.MC_HOST || "localhost",
  port: process.env.MC_PORT ? parseInt(process.env.MC_PORT) : 25565,
  username: process.env.MC_USERNAME || "PatchFestBot"
});

// -------------------- STATE --------------------
let isMining = false;

// -------------------- BOT EVENTS --------------------
bot.once("spawn", () => {
  console.log("🤖 Bot successfully spawned into the world!");
  bot.chat("🤖 Helper bot online! Commands: .hello | .mine <radius> | .stop");
});

bot.on("error", (err) => {
  console.error("Bot error:", err);
});

bot.on("end", () => {
  isMining = false;
  console.log("Bot disconnected");
});

// -------------------- MINING LOGIC --------------------
async function mineArea(radius = 5) {
  if (isMining) {
    bot.chat("⛏️ Already mining. Use .stop to cancel.");
    return;
  }

  isMining = true;
  bot.chat(`⛏️ Starting mining within radius ${radius}...`);

  const origin = bot.entity.position;
  const blocksToMine = [];

  // Scan nearby blocks manually
  for (let x = -radius; x <= radius; x++) {
    for (let y = -2; y <= 2; y++) {
      for (let z = -radius; z <= radius; z++) {
        if (!isMining) break;

        const pos = origin.offset(x, y, z);
        const block = bot.blockAt(pos);

        if (block && block.name !== "air") {
          blocksToMine.push(block);
        }
      }
    }
    if (!isMining) break;
  }

  // Mine nearest blocks first (more human-like)
  blocksToMine.sort(
    (a, b) =>
      a.position.distanceTo(origin) - b.position.distanceTo(origin)
  );

  bot.chat(`⛏️ Found ${blocksToMine.length} blocks to mine`);

  for (const block of blocksToMine) {
    if (!isMining) {
      bot.chat("🛑 Mining stopped.");
      break;
    }

    // Skip unreachable blocks
    if (block.position.distanceTo(bot.entity.position) > 4.5) continue;

    try {
      bot.chat(
        `⛏️ Mining block at (${Math.floor(block.position.x)}, ${Math.floor(
          block.position.y
        )}, ${Math.floor(block.position.z)})`
      );

      await bot.dig(block);
      await bot.waitForTicks(5); // small delay to avoid spamming actions
    } catch (err) {
      console.log(
        `⚠️ Could not mine block at ${block.position.toString()}`
      );
    }
  }

  isMining = false;
  bot.chat("✅ Mining operation completed.");
}

// -------------------- CHAT COMMANDS --------------------
bot.on("chat", (username, message) => {
  if (username === bot.username) return;

  if (message === ".hello") {
    bot.chat(`Hello ${username}! I am your helper bot 🤝`);
  }

  if (message.startsWith(".mine")) {
    const args = message.split(" ");
    const radius = parseInt(args[1]) || 5;
    mineArea(radius);
  }

  if (message === ".stop") {
    isMining = false;
    bot.chat("🛑 Stop command received.");
  }
});