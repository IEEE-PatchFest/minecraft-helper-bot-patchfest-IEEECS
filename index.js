require('dotenv').config();
const mineflayer = require('mineflayer');
const { safeMine } = require('./lib/safeMining');
const TaskQueue = require('./lib/taskQueue');

const bot = mineflayer.createBot({
  host: process.env.MC_HOST || "localhost",
  port: process.env.MC_PORT ? parseInt(process.env.MC_PORT) : 25565,
  username: process.env.MC_USERNAME || "PatchFestBot"
});

const queue = new TaskQueue({ stopOnError: false });

function logConsole(...args) { console.log('[Queue]', ...args); }
function logChat(msg) {
  try { bot.chat(`[Queue] ${msg}`); } catch (e) { }
}

queue.on('taskEnqueued', task => logConsole('Enqueued:', task.name, task.description || ''));
queue.on('runStarted', () => { logConsole('Run started'); logChat('Starting queued tasks'); });
queue.on('taskStarted', task => { logConsole('Task started:', task.name); logChat(`Starting: ${task.name}`); });
queue.on('taskProgress', ({task, progress}) => { logConsole(`Progress ${task.name}:`, progress); });
queue.on('taskCompleted', task => { logConsole('Task completed:', task.name); logChat(`Completed: ${task.name}`); });
queue.on('taskFailed', ({task, error}) => { logConsole('Task failed:', task.name, error && error.message); logChat(`Failed: ${task.name} - ${error && error.message}`); });
queue.on('runFinished', () => { logConsole('Run finished (queue empty)'); logChat('All queued tasks finished'); });
queue.on('runStopped', () => { logConsole('Run stopped'); logChat('Queue processing stopped'); });

function sleep(ms, signal) {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => resolve(), ms);
    if (signal) {
      signal.addEventListener('abort', () => {
        clearTimeout(t);
        reject(new Error('aborted'));
      });
    }
  });
}

function createTaskFromCommand(commandString, requestedBy) {
  const parts = commandString.trim().split(/\s+/);
  const name = parts[0].replace(/^\./, '');
  const args = parts.slice(1);
  const id = `${Date.now()}-${Math.floor(Math.random()*10000)}`;

  const base = {
    id,
    name,
    description: commandString,
    requestedBy,
  };

  if (name === 'come') {
    const [x,y,z] = args.map(a => Number(a)).slice(0,3);
    base.execute = async (bot, signal, onProgress) => {
      onProgress({ step: 'announce', detail: `coming to ${x},${y},${z}` });
      if (bot && bot.chat) bot.chat(`Coming to ${x} ${y} ${z} (requested by ${requestedBy})`);
      const total = 6;
      for (let i=1;i<=total;i++){
        if (signal && signal.aborted) throw new Error('aborted');
        await sleep(500, signal);
        onProgress({ percent: Math.round((i/total)*100) });
      }
    };
   } else if (name === 'mine') {
  const sub = args[0] || 'single';
  const amount = Number(args[1] || 1);
  base.execute = async (bot, signal, onProgress) => {
    onProgress({ step: 'start', detail: `mining ${sub} x${amount}` });
    if (bot && bot.chat) bot.chat(`Mining ${sub} x${amount} (requested by ${requestedBy})`);

    const target = bot.blockAt(bot.entity.position.offset(0, -1, 0));
    if (!target) {
      bot.chat('No block below to mine.');
      return;
    }

    await safeMine(bot, target);
    onProgress({ percent: 100 });
  };
   
  } else if (name === 'throwall') {
    base.execute = async (bot, signal, onProgress) => {
      onProgress({ step: 'start', detail: 'throwing all items' });
      if (bot && bot.chat) bot.chat(`Throwing all items (requested by ${requestedBy})`);
      if (bot && bot.inventory && typeof bot.tossStack === 'function') {
        const items = bot.inventory.items();
        for (let i=0;i<items.length;i++){
          if (signal && signal.aborted) throw new Error('aborted');
          const it = items[i];
          try {
            await bot.tossStack(it);
            onProgress({ percent: Math.round(((i+1)/items.length)*100) });
          } catch (e) {
            onProgress({ warning: `could not toss ${it.name}` });
          }
        }
      } else {
        const total = 4;
        for (let i=1;i<=total;i++){
          if (signal && signal.aborted) throw new Error('aborted');
          await sleep(400, signal);
          onProgress({ percent: Math.round((i/total)*100) });
        }
      }
    };
  } else {
    base.execute = async (bot, signal, onProgress) => {
      onProgress({ step: 'start', detail: `running ${commandString}` });
      if (bot && bot.chat) bot.chat(`Executing: ${commandString} (requested by ${requestedBy})`);
      await sleep(1000, signal);
      onProgress({ percent: 100 });
    };
  }

  return base;
}

bot.once("spawn", () => {
  console.log("🤖 Bot successfully spawned into the world!");
});

bot.on("chat", (username, message) => {
  if (username === bot.username) return;

  if (message === ".hello") {
    bot.chat(`Hello ${username}! I am your helper bot 🤝`);
    return;
  }

  if (message.startsWith('.queue')) {
    const rest = message.slice('.queue'.length).trim();
    if (!rest) {
      const list = queue.list();
      if (list.length === 0) {
        bot.chat(`Queue is empty`);
      } else {
        bot.chat(`Queued tasks: ${list.map(t => `${t.id}:${t.name}`).join(', ')}`);
      }
      return;
    }

    const task = createTaskFromCommand(rest, username);
    queue.enqueue(task);
    bot.chat(`Task queued: ${task.name} (id ${task.id})`);
    return;
  }

  if (message === '.run') {
    if (queue.running) {
      bot.chat('Queue is already running');
      return;
    }
    queue.run(bot).catch(err => {
      logConsole('Queue run error', err && err.message);
    });
    bot.chat('Running queued tasks');
    return;
  }

  if (message === '.stop') {
    queue.stop().then(()=> bot.chat('Stopped and cleared the queue')).catch(()=> bot.chat('Stop request failed'));
    return;
  }

  if (message === '.status') {
    const list = queue.list();
    bot.chat(`Running: ${queue.running}, queued: ${list.length}`);
    return;
  }
});

module.exports = { bot, queue };
