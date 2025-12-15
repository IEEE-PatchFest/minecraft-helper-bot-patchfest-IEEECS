require('dotenv').config()
const mineflayer = require('mineflayer')
const { safeExecute, validateEntity } = require('./safety')
const log = require('./logger') // Import the new logger

const bot = mineflayer.createBot({
  host: process.env.MC_HOST || 'localhost',
  port: process.env.MC_PORT ? parseInt(process.env.MC_PORT) : 25565,
  username: process.env.MC_USERNAME || 'PatchFestBot'
})

bot.once('spawn', () => {
  log('Bot successfully spawned into the world!')
})

bot.on('chat', async (username, message) => {
  if (username === bot.username) return

  // Log every command/message received
  log(`Command received: ${message} (from ${username})`)

  if (message === '.hello') {
    bot.chat(`Hello ${username}! I am your helper bot 🤝`)
  }

  if (message === '.look') {
    await safeExecute(bot, 'look at player', async () => {
      const target = bot.players[username]?.entity
      validateEntity(target, username)
      await bot.lookAt(target.position.offset(0, target.height, 0))
    }, "I see you! 👀")
  }
})

// Log errors and kicks using the timestamped logger
bot.on('kicked', (reason) => log(`Kicked: ${reason}`))
bot.on('error', (err) => log(`Error: ${err.message}`))