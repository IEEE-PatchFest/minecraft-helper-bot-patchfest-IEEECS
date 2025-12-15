
const log = require('../utils/logger')
const { equipItem, throwAllItems, listInventory } = require('../inventory/manager')

const { lookAtPlayer, followPlayer, stopMoving } = require('../movement/basic')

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

        case 'equip':
            if (args.length > 0) await equipItem(bot, args[0])
            else bot.chat("Usage: .equip <item_name>")
            break

        case 'throwall':
            await throwAllItems(bot)
            break

        case 'listitems':
            listInventory(bot)
            break

        case 'stop':
            stopMoving(bot)
            break

        case 'look':
            await lookAtPlayer(bot, username)
            break
            
        case 'follow':
            const targetName = args.length > 0 ? args[0] : username
            followPlayer(bot, targetName)
            break

        default:
            bot.chat(`Unknown command: .${command}`)
    }
}

module.exports = handleChat