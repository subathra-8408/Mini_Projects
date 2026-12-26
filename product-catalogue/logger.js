// Writes each message to the console and to logs/app.log

const fs = require('fs');
const path = require('path');

const logDir = path.join(__dirname, 'logs');

fs.mkdirSync(logDir, { recursive: true });

const logFile = path.join(logDir, 'app.log');

function log(level, message) {
    const line = `${new Date().toISOString()} [${level}] ${message}`;

    console.log(line);

    fs.appendFile(logFile, line + '\n', (err) => {
        if (err) {
            console.error('Could not write log:', err.message);
        }
    });
}

module.exports = {
    info: (msg) => log('INFO', msg),
    warn: (msg) => log('WARN', msg),
    error: (msg) => log('ERROR', msg)
};