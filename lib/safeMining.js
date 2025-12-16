const toolRequirements = {
  stone: 'pickaxe',
  cobblestone: 'pickaxe',
  iron_ore: 'pickaxe',
  diamond_ore: 'pickaxe',
  dirt: 'shovel',
  sand: 'shovel',
  log: 'axe',
  wood: 'axe'
};

function findBestTool(bot, category) {
  const tools = bot.inventory.items().filter(item => item.name.includes(category));
  if (tools.length === 0) return null;
  tools.sort((a, b) => (b.durability || 0) - (a.durability || 0));
  return tools[0];
}

async function safeMine(bot, block) {
  const requiredTool = toolRequirements[block.name];
  if (!requiredTool) {
    bot.chat(`Cannot mine ${block.name}: unknown tool.`);
    return;
  }
  const tool = findBestTool(bot, requiredTool);
  if (!tool) {
    bot.chat(`Cannot mine ${block.name}: missing ${requiredTool}.`);
    return;
  }
  try {
    await bot.equip(tool, 'hand');
    await bot.dig(block);
    bot.chat(`Mined ${block.name} with ${tool.name}.`);
  } catch (err) {
    bot.chat(`Failed to mine ${block.name}: ${err.message}`);
  }
}

module.exports = { safeMine };
