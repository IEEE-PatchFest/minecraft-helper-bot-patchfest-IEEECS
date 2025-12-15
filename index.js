
require('dotenv').config()
const mineflayer = require('mineflayer')
const handleChat = require('./commands/chatHandler') // Import the new handler

const bot = mineflayer.createBot({
  host: process.env.MC_HOST || 'localhost',
  port: process.env.MC_PORT ? parseInt(process.env.MC_PORT) : 25565,
  username: process.env.MC_USERNAME || 'PatchFestBot'
})

bot.once('spawn', () => {
  console.log('🤖 Bot successfully spawned into the world!')
})

// Pass chat events to our new handler
bot.on('chat', (username, message) => handleChat(bot, username, message))

bot.on('kicked', console.log)
bot.on('error', console.log)