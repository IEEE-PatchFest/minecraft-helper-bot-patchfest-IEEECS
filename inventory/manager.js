
async function equipItem(bot, itemName) {
    const item = bot.inventory.items().find(item => item.name === itemName)

    if (item) {
        try {
            await bot.equip(item, 'hand')
            bot.chat(`I have equipped the ${itemName}.`)
        } catch (err) {
            bot.chat(`I cannot equip ${itemName}: ${err.message}`)
        }
    } else {
        bot.chat(`I do not have a ${itemName} in my inventory.`)
    }
}

async function throwAllItems(bot) {
    const items = bot.inventory.items()

    if (items.length === 0) {
        bot.chat("My inventory is already empty!")
        return
    }

    bot.chat("Dropping everything...")

    for (const item of items) {
        try {
            await bot.tossStack(item)
        } catch (err) {
            console.log(`Error dropping ${item.name}: ${err.message}`)
        }
    }

    bot.chat("All items dropped!")
}

module.exports = { equipItem, throwAllItems }