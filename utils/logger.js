function log(message) {
    const now = new Date();
    const time = now.toLocaleTimeString('en-GB', { hour12: false });
    console.log(`[${time}] ${message}`);
}

module.exports = log;