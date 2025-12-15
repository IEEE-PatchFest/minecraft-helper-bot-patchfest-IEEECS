
let moveInterval = null

async function lookAtPlayer(bot, username) {
    const target = bot.players[username]?.entity
    if (target) await bot.lookAt(target.position.offset(0, target.height, 0))
}

function clearMoveInterval(bot) {
    if (moveInterval) {
        clearInterval(moveInterval)
        moveInterval = null
    }
    bot.clearControlStates()
}

function followPlayer(bot, username) {
    clearMoveInterval(bot)

    const target = bot.players[username]?.entity
    if (!target) {
        bot.chat("I can't see you!")
        return
    }

    bot.chat(`Following ${username} (Basic Mode) 🏃`)

    moveInterval = setInterval(() => {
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
            if (bot.entity.isCollidedHorizontally) bot.setControlState('jump', true)
            else bot.setControlState('jump', false)
        } else {
            bot.clearControlStates()
        }
    }, 50)
}

function moveToCoordinates(bot, x, y, z) {
    clearMoveInterval(bot)

    const targetPos = { x, y, z }
    bot.chat(`Walking to ${x}, ${y}, ${z}... 🚶`)

    moveInterval = setInterval(() => {
        const currentPos = bot.entity.position
        const dx = targetPos.x - currentPos.x
        const dy = targetPos.y - currentPos.y // vertical difference
        const dz = targetPos.z - currentPos.z
        
        const distance = Math.sqrt(dx * dx + dz * dz)

        if (distance < 2) {
            bot.chat("I have arrived! 📍")
            stopMoving(bot)
            return
        }

        const lookTarget = currentPos.offset(dx, dy, dz)
        bot.lookAt(lookTarget)

        bot.setControlState('forward', true)
        bot.setControlState('sprint', true)

        if (bot.entity.isCollidedHorizontally) {
            bot.setControlState('jump', true)
        } else {
            bot.setControlState('jump', false)
        }

    }, 50)
}

function stopMoving(bot) {
    clearMoveInterval(bot)
    bot.chat("Stopped. 🛑")
}

module.exports = { lookAtPlayer, followPlayer, moveToCoordinates, stopMoving }