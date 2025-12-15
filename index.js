// index.js
require('dotenv').config()
const mineflayer = require('mineflayer')
const { safeExecute, validateEntity } = require('./safety') // Import the fix

const bot = mineflayer.createBot({
  host: process.env.MC_HOST || 'localhost',
  port: process.env.MC_PORT ? parseInt(process.env.MC_PORT) : 25565,
  username: process.env.MC_USERNAME || 'PatchFestBot'
})

bot.once('spawn', () => {
  console.log('🤖 Bot successfully spawned into the world!')
})

bot.on('chat', async (username, message) => {
  if (username === bot.username) return

  if (message === '.hello') {
    bot.chat(`Hello ${username}! I am your helper bot 🤝`)
  }

  // TEST COMMAND: Looks at the player safely
  // This satisfies Issue #20 (Crash Prevention)
  if (message === '.look') {
    await safeExecute(bot, 'look at player', async () => {
      // 1. Get entity
      const target = bot.players[username]?.entity
      
      // 2. Validate (Throws error if player is too far/null)
      validateEntity(target, username)

      // 3. Action
      await bot.lookAt(target.position.offset(0, target.height, 0))
    }, "I see you! 👀")
  }
})

bot.on('kicked', console.log)
bot.on('error', console.log)