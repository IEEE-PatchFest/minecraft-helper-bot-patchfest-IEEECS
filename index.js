// minecraft-helper-bot / index.js
// Feature: Action recording & replay system

require("dotenv").config();
const mineflayer = require("mineflayer");
const fs = require("fs");
const path = require("path");

// -------------------- BOT SETUP --------------------
const bot = mineflayer.createBot({
  host: process.env.MC_HOST || "localhost",
  port: process.env.MC_PORT ? parseInt(process.env.MC_PORT) : 25565,
  username: process.env.MC_USERNAME || "PatchFestBot"
});

// -------------------- RECORDING STATE --------------------
let isRecording = false;
let recordingInterval = null;
let recordingData = [];
let lastRecordTime = null;

const RECORD_DIR = path.join(__dirname, "recordings");
const RECORD_FILE = path.join(RECORD_DIR, "replay.json");

// -------------------- BOT EVENTS --------------------
bot.once("spawn", () => {
  console.log("🤖 Bot spawned");
  bot.chat("🤖 Bot online! Commands: .record start | .record stop | .replay");
});

bot.on("error", (err) => console.error("Bot error:", err));
bot.on("end", () => console.log("Bot disconnected"));

// -------------------- RECORDING LOGIC --------------------
function startRecording() {
  if (isRecording) {
    bot.chat("⚠️ Already recording.");
    return;
  }

  if (!fs.existsSync(RECORD_DIR)) {
    fs.mkdirSync(RECORD_DIR);
  }

  isRecording = true;
  recordingData = [];
  lastRecordTime = Date.now();

  bot.chat("⏺️ Recording started.");

  recordingInterval = setInterval(() => {
    const now = Date.now();
    const delay = now - lastRecordTime;
    lastRecordTime = now;

    const pos = bot.entity.position;

    recordingData.push({
      delay,
      position: {
        x: pos.x,
        y: pos.y,
        z: pos.z
      }
    });
  }, 500);
}

function stopRecording() {
  if (!isRecording) {
    bot.chat("⚠️ Not recording.");
    return;
  }

  clearInterval(recordingInterval);
  isRecording = false;

  fs.writeFileSync(RECORD_FILE, JSON.stringify(recordingData, null, 2));
  bot.chat("⏹️ Recording stopped and saved.");
}

async function replayRecording() {
  if (!fs.existsSync(RECORD_FILE)) {
    bot.chat("⚠️ No recording found.");
    return;
  }

  const data = JSON.parse(fs.readFileSync(RECORD_FILE));
  bot.chat("▶️ Replaying recording...");

  for (const step of data) {
    await new Promise((res) => setTimeout(res, step.delay));
    bot.entity.position.set(
      step.position.x,
      step.position.y,
      step.position.z
    );
  }

  bot.chat("✅ Replay finished.");
}

// -------------------- CHAT COMMANDS --------------------
bot.on("chat", (username, message) => {
  if (username === bot.username) return;

  if (message === ".record start") {
    startRecording();
  }

  if (message === ".record stop") {
    stopRecording();
  }

  if (message === ".replay") {
    replayRecording();
  }
});