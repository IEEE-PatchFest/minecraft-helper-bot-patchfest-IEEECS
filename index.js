// minecraft-helper-bot / index.js
// Feature: Structured error handling & stability improvements

require("dotenv").config();
const mineflayer = require("mineflayer");

// -------------------- BOT SETUP --------------------
const bot = mineflayer.createBot({
  host: process.env.MC_HOST || "localhost",
  port: process.env.MC_PORT ? parseInt(process.env.MC_PORT) : 25565,
  username: process.env.MC_USERNAME || "PatchFestBot"
});

// -------------------- BOT EVENTS --------------------
bot.once("spawn", () => {
  console.log("🤖 Bot successfully spawned into the world!");
  bot.chat("🤖 Bot online! Try .hello");
});

// Global error handling
bot.on("error", (err) => {
  console.error("Bot error:", err.message);
});

bot.on("kicked", (reason) => {
  console.error("Bot kicked:", reason);
});

bot.on("end", () => {
  console.log("Bot disconnected safely.");
});

// -------------------- SAFE HELPERS --------------------
function safeChat(message) {
  try {
    bot.chat(message);
  } catch (err) {
    console.error("Failed to send chat message:", err.message);
  }
}

function isValidNumber(value) {
  return typeof value === "number" && !isNaN(value) && isFinite(value);
}

// Example risky operation: coordinate validation
function validateCoordinates(x, y, z) {
  if (![x, y, z].every(isValidNumber)) {
    throw new Error("Invalid coordinates provided");
  }
}

// -------------------- CHAT COMMANDS --------------------
bot.on("chat", (username, message) => {
  if (username === bot.username) return;

  try {
    // Simple hello command (safe)
    if (message === ".hello") {
      safeChat(`Hello ${username}! I am your helper bot 🤝`);
      return;
    }

    // Example risky command: teleport (validation demo)
    if (message.startsWith(".tp")) {
      const parts = message.split(" ");
      const x = Number(parts[1]);
      const y = Number(parts[2]);
      const z = Number(parts[3]);

      validateCoordinates(x, y, z);

      if (!bot.entity) {
        throw new Error("Bot entity not available");
      }

      // This is just a simulated risky action
      safeChat(`📍 Teleporting to (${x}, ${y}, ${z})`);
      return;
    }

  } catch (err) {
    // User-facing message
    safeChat(`⚠️ Action failed: ${err.message}`);

    // Developer-facing log
    console.error("Command handling error:", err.message);
  }
});