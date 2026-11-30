// server/src/server.js
import app from './app.js';
import { connectDB } from './config/db.js';
import { config } from './config/env.js';
import { logger } from './utils/logger.js';

async function bootstrap() {
  // Initialize Database Connection
  await connectDB();

  // Start HTTP Server
  const server = app.listen(config.PORT, () => {
    logger.info(`=======================================================`);
    logger.info(`  CitizenAid AI Backend API Server`);
    logger.info(`  Port: http://localhost:${config.PORT}`);
    logger.info(`  Environment: ${config.NODE_ENV}`);
    logger.info(`  Health Check: http://localhost:${config.PORT}/api/health`);
    logger.info(`  Applications API: http://localhost:${config.PORT}/api/v1/applications`);
    logger.info(`=======================================================`);
  });

  // Graceful Shutdown Handlers
  const handleShutdown = (signal) => {
    logger.info(`${signal} received. Closing HTTP server gracefully...`);
    server.close(() => {
      logger.info('HTTP server closed.');
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => handleShutdown('SIGTERM'));
  process.on('SIGINT', () => handleShutdown('SIGINT'));
}

bootstrap().catch((err) => {
  logger.error('Fatal error during server bootstrap:', err);
  process.exit(1);
});
