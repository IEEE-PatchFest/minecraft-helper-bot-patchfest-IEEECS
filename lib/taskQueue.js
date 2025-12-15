const EventEmitter = require('events');

class TaskQueue extends EventEmitter {
  constructor(options = {}) {
    super();
    this.queue = [];
    this.running = false;
    this.current = null;
    this.stopRequested = false;
    this.stopOnError = options.stopOnError || false;
  }
  enqueue(task) {
    this.queue.push(task);
    this.emit('taskEnqueued', task);
    return task;
  }
  list() {
    return this.queue.map(t => ({ id: t.id, name: t.name, description: t.description }));
  }
  async stop() {
    this.stopRequested = true;
    if (this.current && this.current.controller) {
      try { this.current.controller.abort(); } catch (e) {}
    }
    this.queue = [];
    this.emit('stopped');
    this.running = false;
  }
  clear() {
    this.queue = [];
    this.emit('cleared');
  }
  async run(bot) {
    if (this.running) return;
    this.running = true;
    this.stopRequested = false;
    this.emit('runStarted');

    while (this.queue.length > 0 && !this.stopRequested) {
      const task = this.queue.shift();
      const controller = new AbortController();
      this.current = { task, controller };
      this.emit('taskStarted', task);

      try {
        await task.execute(bot, controller.signal, progress => {
          this.emit('taskProgress', { task, progress });
        });
        this.emit('taskCompleted', task);
      } catch (err) {
        this.emit('taskFailed', { task, error: err });
        if (this.stopOnError) {
          this.stopRequested = true;
        }
      }
      this.current = null;
    }

    this.running = false;
    if (this.stopRequested) {
      this.emit('runStopped');
    } else {
      this.emit('runFinished');
    }
  }
}

module.exports = TaskQueue;
