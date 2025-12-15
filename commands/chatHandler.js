
const log = require('../utils/logger')

async function handleChat(bot, username, message) {
    
    if (username === bot.username) return

    
    if (!message.startsWith('.')) return

    const parts = message.slice(1).trim().split(/ +/)
    const command = parts[0].toLowerCase()
    const args = parts.slice(1)

    if (log) log(`Command: ${command} | Args: ${JSON.stringify(args)}`)
    else console.log(`Command: ${command} | Args: ${JSON.stringify(args)}`)

    switch (command) {
        case 'hello':
            bot.chat(`Hello ${username}! I am ready to help 🤝`)
            break

        case 'say':
            if (args.length > 0) {
                bot.chat(args.join(' '))
            } else {
                bot.chat("Tell me what to say!")
            }
            break

        case 'look':
        
             const target = bot.players[username]?.entity
             if (target) bot.lookAt(target.position.offset(0, target.height, 0))
             break

        default:
            bot.chat(`Unknown command: .${command}`)
    }
}

module.exports = handleChat