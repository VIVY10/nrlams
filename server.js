require("dotenv").config();

const app = require("./app");
const { createServer } = require('./security/security');
const {startWebSocketServer} = require('./ws/websocket')
const logger = require('./utils/logger')

// =======================
// Create HTTPS Server
// =======================
const server = createServer(app);

// =======================
// Start WebSocket Server
// =======================
startWebSocketServer(server);


// =======================
// Start HTTPS Server Listener
// =======================
const PORT = Number(process.env.PORT || 3000);
server.listen(PORT, () => logger.log(`info`, `Server running on port ${PORT}`));


// Graceful shutdown
const shutdown = () => {
  logger.log('info', 'Shutting down server...');

  // 1️⃣ Close WebSocket connections
  if (global.wss) { // assuming you exported your WebSocket server as global or pass reference
    global.wss.clients.forEach(client => {
      try {
        client.close(1001, 'Server shutting down'); // 1001 = Going Away
      } catch (err) {
        logger.log('error', 'Error closing WS client:', err);
      }
    });
    global.wss.close(() => logger.log('info', 'WebSocket server closed.'));
  }

  // 2️⃣ Close HTTPS server
  server.close(err => {
    if (err) {
      logger.log('error', 'Error closing HTTPS server:', err);
      process.exit(1);
    }
    logger.log('info', 'HTTPS server closed.');

    // 3️⃣ Close database connections if any
    if (global.db) {
      global.db.close()
        .then(() => logger.log('info', 'Database connection closed.'))
        .catch(e => logger.log('error', 'Error closing DB connection:', e))
        .finally(() => process.exit(0));
    } else {
      process.exit(0);
    }
  });

  // 4️⃣ Force exit after 10 seconds if something hangs
  setTimeout(() => {
    logger.log('warn', 'Force exiting process after 10s...');
    process.exit(1);
  }, 10000);
};

// Listen for termination signals
process.on('SIGINT', shutdown);   // Ctrl+C
process.on('SIGTERM', shutdown);  // Docker / Kubernetes stop signals
