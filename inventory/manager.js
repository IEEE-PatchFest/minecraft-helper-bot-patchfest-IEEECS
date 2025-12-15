async function equipItem(bot, itemName) {
    // 1. Find the item in the bot's inventory
    const item = bot.inventory.items().find(item => item.name === itemName)

    if (item) {
        try {
            // 2. Equip the item in the main hand
            await bot.equip(item, 'hand')
            bot.chat(`I have equipped the ${itemName}.`)
        } catch (err) {
            bot.chat(`I cannot equip ${itemName}: ${err.message}`)
        }
    } else {
        bot.chat(`I do not have a ${itemName} in my inventory.`)
    }
}

module.exports = { equipItem }