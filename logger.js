function log(message) {
    const now = new Date();
    // Formats time as 14:30:05 (24-hour format)
    const time = now.toLocaleTimeString('en-GB', { hour12: false });
    console.log(`[${time}] ${message}`);
}

module.exports = log;