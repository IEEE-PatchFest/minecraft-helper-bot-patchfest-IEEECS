// index.js
require('dotenv').config()
const mineflayer = require('mineflayer')
const log = require('./utils/logger')
const handleChat = require('./commands/chatHandler')

const bot = mineflayer.createBot({
  host: process.env.MC_HOST || 'localhost',
  port: process.env.MC_PORT ? parseInt(process.env.MC_PORT) : 25565,
  username: process.env.MC_USERNAME || 'PatchFestBot'
})

bot.once('spawn', () => {
  log('🤖 Bot successfully spawned into the world!')
})

// Forward chat events to our new handler
bot.on('chat', (username, message) => handleChat(bot, username, message))

bot.on('kicked', (reason) => log(`Kicked: ${reason}`))
bot.on('error', (err) => log(`Error: ${err.message}`))