// safety.js
async function safeExecute(bot, actionName, actionFunction, successMessage = null) {
    try {
        console.log(`[INFO] Attempting: ${actionName}...`)
        await actionFunction()
        console.log(`[SUCCESS] ${actionName} finished.`)
        if (successMessage) bot.chat(successMessage)
    } catch (err) {
        console.error(`[ERROR] ${actionName} failed! Details: ${err.message}`)
        // Send a simple error to chat
        bot.chat(`⚠️ I couldn't ${actionName}. Something went wrong.`)
    }
}

function validateEntity(entity, entityName = 'Target') {
    if (!entity) throw new Error(`${entityName} cannot be found.`)
    if (!entity.isValid) throw new Error(`${entityName} is invalid.`)
    return entity
}

module.exports = { safeExecute, validateEntity }