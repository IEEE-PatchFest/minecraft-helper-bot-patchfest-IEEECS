const { safeExecute, validateEntity } = require('../utils/safety')

async function lookAtPlayer(bot, username) {
    
    if (safeExecute) {
        await safeExecute(bot, 'look at player', async () => {
            const target = bot.players[username]?.entity
            validateEntity(target, username)
            await bot.lookAt(target.position.offset(0, target.height, 0))
        }, "I see you! 👀")
    } else {
        
        const target = bot.players[username]?.entity
        if (target) await bot.lookAt(target.position.offset(0, target.height, 0))
    }
}

function stopMoving(bot) {
    if (bot.pathfinder) {
        bot.pathfinder.setGoal(null)
    }

    bot.clearControlStates()
    
    bot.chat("I have stopped everything. 🛑")
}

module.exports = { lookAtPlayer, stopMoving }