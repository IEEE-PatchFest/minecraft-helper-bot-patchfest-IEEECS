// minecraft-helper-bot / index.js
// Minimal PatchFest Starter Bot

require('dotenv').config();
const mineflayer = require('mineflayer');
const { pathfinder, Movements, goals } = require('mineflayer-pathfinder')


// Create the bot instance
const bot = mineflayer.createBot({
  host:"localhost",     
  port: 53662,//must be changed according to servers manually
  username:"PatchFestBot"
});
bot.loadPlugin(pathfinder)
// Bot events
bot.once("spawn", () => {
  bot.chat("Bot successfully spawned into the world! Type .help for a list of commands");
});

// Basic chat command listener
bot.on("chat", (username, message) => {

  if (username === bot.username) return; // ignore itself

  if (message === ".hello") {
    bot.chat(`Hello ${username}! I am your helper bot `);
  }
  if (message === ".follow"){
    const player = bot.players['FinalAsura']

    if (!player || !player.entity) {
      bot.chat("I can't see you right now")
      return
    }

    bot.chat("Bot has been set to follow")
    bot.pathfinder.setGoal(
      new goals.GoalFollow(player.entity, 2),
      true
    )
  }

  if (message === ".stop") {
    bot.pathfinder.setGoal(null)
    bot.clearControlStates()
    bot.chat("Bot has been set to stay")
  }
  if (message === ".findtree") {
    const mcData = require('minecraft-data')(bot.version)

    const logBlock = bot.findBlock({
      matching: block =>
        block.name.includes("log"),
      maxDistance: 64
    })

    if (!logBlock) {
      bot.chat("No trees found nearby..")
      return
    }

    bot.chat("Tree found!Follow me")

    bot.pathfinder.setGoal(
      new goals.GoalBlock(
        logBlock.position.x,
        logBlock.position.y,
        logBlock.position.z
      )
    )
  }
  if (message === '.ashley') { //refrence to the scene in "The Boys" where homelander says 'Ashley! look at me
      const pos = bot.players['FinalAsura'].entity.position.offset(0, bot.players['FinalAsura'].entity.height, 0)

      bot.lookAt(pos)
  }
  if (message == '.coords'||message == '.whereami'){
  
    const pos = bot.entity.position
    bot.chat(
      ` My position: ${pos.x.toFixed(1)}, ${pos.y.toFixed(1)}, ${pos.z.toFixed(1)}`)
}

})
