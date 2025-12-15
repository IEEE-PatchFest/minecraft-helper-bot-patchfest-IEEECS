// commands/chatHandler.js
const log = require('../utils/logger')
const { lookAtPlayer } = require('../movement/basic')

async function handleChat(bot, username, message) {
    if (username === bot.username) return

    log(`Command received: ${message} (from ${username})`)

    switch (message) {
        case '.hello':
            bot.chat(`Hello ${username}! I am your helper bot 🤝`)
            break
        case '.look':
            await lookAtPlayer(bot, username)
            break
    }
}

module.exports = handleChat