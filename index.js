// minecraft-helper-bot / index.js
// Feature: Task queue & execution system

require("dotenv").config();
const mineflayer = require("mineflayer");

// -------------------- BOT SETUP --------------------
const bot = mineflayer.createBot({
  host: process.env.MC_HOST || "localhost",
  port: process.env.MC_PORT ? parseInt(process.env.MC_PORT) : 25565,
  username: process.env.MC_USERNAME || "PatchFestBot"
});

// -------------------- QUEUE STATE --------------------
const taskQueue = [];
let isRunning = false;

// -------------------- BOT EVENTS --------------------
bot.once("spawn", () => {
  console.log("🤖 Bot successfully spawned into the world!");
  bot.chat("🤖 Bot online! Use .queue <task>, .run, .stop");
});

bot.on("error", (err) => console.error("Bot error:", err));
bot.on("end", () => {
  taskQueue.length = 0;
  isRunning = false;
  console.log("Bot disconnected");
});

// -------------------- TASK DEFINITIONS --------------------

// Example task: move (simulated)
function createMoveTask(x, y, z) {
  return {
    name: "move",
    args: [x, y, z],
    execute: async () => {
      bot.chat(`🚶 Moving to (${x}, ${y}, ${z})`);
      await bot.waitForTicks(40); // simulate movement delay
    }
  };
}

// Example task: mine (simulated)
function createMineTask(radius) {
  return {
    name: "mine",
    args: [radius],
    execute: async () => {
      bot.chat(`⛏️ Mining area with radius ${radius}`);
      await bot.waitForTicks(40); // simulate mining delay
    }
  };
}

// Example task: throw all items (simulated)
function createThrowAllTask() {
  return {
    name: "throwall",
    args: [],
    execute: async () => {
      bot.chat("📦 Throwing all items");
      await bot.waitForTicks(20);
    }
  };
}

// -------------------- QUEUE EXECUTION --------------------
async function runQueue() {
  if (isRunning) {
    bot.chat("⚠️ Queue already running.");
    return;
  }

  if (taskQueue.length === 0) {
    bot.chat("📭 Queue is empty.");
    return;
  }

  isRunning = true;
  bot.chat(`▶️ Running ${taskQueue.length} tasks...`);

  while (taskQueue.length > 0 && isRunning) {
    const task = taskQueue.shift();

    try {
      bot.chat(`➡️ Executing task: ${task.name}`);
      await task.execute();
    } catch (err) {
      console.log(`Task failed: ${task.name}`, err);
      bot.chat(`⚠️ Task failed: ${task.name} (skipped)`);
    }
  }

  isRunning = false;
  bot.chat("✅ Task queue finished.");
}

// -------------------- CHAT COMMANDS --------------------
bot.on("chat", (username, message) => {
  if (username === bot.username) return;

  const args = message.split(" ");

  // Queue commands
  if (args[0] === ".queue") {
    const type = args[1];

    if (type === "come" && args.length === 5) {
      const [x, y, z] = args.slice(2).map(Number);
      taskQueue.push(createMoveTask(x, y, z));
      bot.chat("📌 Move task added to queue.");
      return;
    }

    if (type === "mine" && args[2] === "area") {
      const radius = parseInt(args[3]) || 5;
      taskQueue.push(createMineTask(radius));
      bot.chat("📌 Mine task added to queue.");
      return;
    }

    if (type === "throwall") {
      taskQueue.push(createThrowAllTask());
      bot.chat("📌 Throw-all task added to queue.");
      return;
    }

    bot.chat("❌ Invalid queue command.");
  }

  // Run queue
  if (message === ".run") {
    runQueue();
  }

  // Stop & clear
  if (message === ".stop") {
    isRunning = false;
    taskQueue.length = 0;
    bot.chat("🛑 Queue stopped and cleared.");
  }
});