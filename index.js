// minecraft-helper-bot / index.js
// PatchFest Minecraft Helper Bot
// Features: Area mining + tool validation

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

bot.on("error", (err) => console.error("Bot error:", err));
bot.on("end", () => {
  isMining = false;
  console.log("Bot disconnected");
});

// -------------------- TOOL MAPPING --------------------
const TOOL_MAP = {
  pickaxe: ["stone", "coal_ore", "iron_ore", "gold_ore", "diamond_ore", "cobblestone"],
  shovel: ["dirt", "sand", "gravel", "clay"],
  axe: ["oak_log", "birch_log", "spruce_log", "jungle_log", "acacia_log"]
};

function getRequiredTool(blockName) {
  for (const tool in TOOL_MAP) {
    if (TOOL_MAP[tool].includes(blockName)) {
      return tool;
    }
  }
  return null;
}

function findToolInInventory(toolType) {
  return bot.inventory.items().find(item =>
    item.name.includes(toolType)
  );
}

// -------------------- MINING LOGIC --------------------
async function mineArea(radius = 5) {
  if (isMining) {
    bot.chat("⛏️ Already mining. Use .stop to cancel.");
    return;
  }

  isMining = true;
  bot.chat(`⛏️ Mining blocks within radius ${radius}...`);

  const origin = bot.entity.position;
  const targets = [];

  // Scan nearby blocks
  for (let x = -radius; x <= radius; x++) {
    for (let y = -2; y <= 2; y++) {
      for (let z = -radius; z <= radius; z++) {
        if (!isMining) break;

        const pos = origin.offset(x, y, z);
        const block = bot.blockAt(pos);

        if (block && block.name !== "air") {
          targets.push(block);
        }
      }
    }
  }

  // Mine nearest blocks first
  targets.sort(
    (a, b) =>
      a.position.distanceTo(origin) - b.position.distanceTo(origin)
  );

  for (const block of targets) {
    if (!isMining) {
      bot.chat("🛑 Mining stopped.");
      break;
    }

    // Skip unreachable blocks
    if (block.position.distanceTo(bot.entity.position) > 4.5) continue;

    const requiredTool = getRequiredTool(block.name);

    if (requiredTool) {
      const tool = findToolInInventory(requiredTool);

      if (!tool) {
        bot.chat(`⚠️ Cannot mine ${block.name}. Missing ${requiredTool}.`);
        continue;
      }

      try {
        await bot.equip(tool, "hand");
      } catch {
        bot.chat(`⚠️ Failed to equip ${requiredTool}.`);
        continue;
      }
    }

    try {
      bot.chat(
        `⛏️ Mining ${block.name} at (${Math.floor(block.position.x)}, ${Math.floor(
          block.position.y
        )}, ${Math.floor(block.position.z)})`
      );

      await bot.dig(block);
      await bot.waitForTicks(5);
    } catch (err) {
      console.log(`⚠️ Mining failed for ${block.name}`);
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
    const parts = message.split(" ");
    const radius = parseInt(parts[1]) || 5;
    mineArea(radius);
  }

  if (message === ".stop") {
    isMining = false;
    bot.chat("🛑 Stop command received.");
  }
});