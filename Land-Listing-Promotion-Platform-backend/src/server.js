// src/server.js
// Entry point: loads env vars and starts HTTP + optional WebSocket server.

require('dotenv').config();
const http = require('http');
const app = require('./app');
const logger = require('./utils/logger');

let initWebSocket = null;
try {
  ({ initWebSocket } = require('./services/websocket.service'));
} catch {
  // Optional if ws package not installed
}

const PORT = process.env.PORT || 5000;

process.on('uncaughtException', (err) => {
  logger.error(`Uncaught exception: ${err.message}`, { stack: err.stack });
});
process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled promise rejection', { reason: reason instanceof Error ? reason.stack : reason });
});

const server = http.createServer(app);
if (typeof initWebSocket === 'function') {
  initWebSocket(server);
}

server.listen(PORT, () => {
  logger.info(`GW Land backend running on http://localhost:${PORT}`);
  console.log(`✅ GW Land backend running on http://localhost:${PORT}`);
  console.log(`   Try: http://localhost:${PORT}/api/health`);
  console.log(`   Try: http://localhost:${PORT}/api/health/db`);
});
