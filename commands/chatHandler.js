const log = require('../utils/logger')
const { equipItem } = require('../inventory/manager') // Import the new feature

let lookAtPlayer = null
try { lookAtPlayer = require('../movement/basic').lookAtPlayer } catch (e) {}

async function handleChat(bot, username, message) {
    if (username === bot.username) return
    if (!message.startsWith('.')) return

    const parts = message.slice(1).trim().split(/ +/)
    const command = parts[0].toLowerCase()
    const args = parts.slice(1)

    if (log) log(`Command: ${command} | Args: ${JSON.stringify(args)}`)

    switch (command) {
        case 'hello':
            bot.chat(`Hello ${username}! 🤝`)
            break

        case 'say':
            if (args.length > 0) bot.chat(args.join(' '))
            else bot.chat("Tell me what to say!")
            break

        // NEW: Equip Command [Issue #16]
        case 'equip':
            if (args.length > 0) {
                const itemName = args[0]
                await equipItem(bot, itemName)
            } else {
                bot.chat("Tell me what to equip! (Usage: .equip <item_name>)")
            }
            break

        case 'look':
            if (lookAtPlayer) await lookAtPlayer(bot, username)
            break

        default:
            bot.chat(`Unknown command: .${command}`)
    }
}

module.exports = handleChat