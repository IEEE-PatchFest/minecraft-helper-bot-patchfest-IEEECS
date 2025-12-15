// movement/basic.js
const { safeExecute, validateEntity } = require('../utils/safety')

async function lookAtPlayer(bot, username) {
    await safeExecute(bot, 'look at player', async () => {
        const target = bot.players[username]?.entity
        validateEntity(target, username)
        await bot.lookAt(target.position.offset(0, target.height, 0))
    }, "I see you! 👀")
}

module.exports = { lookAtPlayer }