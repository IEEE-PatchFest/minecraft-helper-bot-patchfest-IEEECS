

let followInterval = null

async function lookAtPlayer(bot, username) {
    const target = bot.players[username]?.entity
    if (target) await bot.lookAt(target.position.offset(0, target.height, 0))
}

function followPlayer(bot, username) {
    if (followInterval) clearInterval(followInterval)

    const target = bot.players[username]?.entity
    if (!target) {
        bot.chat("I can't see you!")
        return
    }

    bot.chat(`Following ${username} (Basic Mode) 🏃`)

    followInterval = setInterval(() => {
        const targetEntity = bot.players[username]?.entity
        
        if (!targetEntity) {
            stopMoving(bot)
            return
        }

        bot.lookAt(targetEntity.position.offset(0, targetEntity.height, 0))

        const distance = bot.entity.position.distanceTo(targetEntity.position)

        if (distance > 3) {
            bot.setControlState('forward', true)
            bot.setControlState('sprint', true)

            if (bot.entity.isCollidedHorizontally) {
                bot.setControlState('jump', true)
            } else {
                bot.setControlState('jump', false)
            }
        } else {
            bot.clearControlStates()
        }
    }, 50)
}

function stopMoving(bot) {
    if (followInterval) {
        clearInterval(followInterval)
        followInterval = null
    }
    
    bot.clearControlStates()
    bot.chat("Stopped. 🛑")
}

module.exports = { lookAtPlayer, followPlayer, stopMoving }