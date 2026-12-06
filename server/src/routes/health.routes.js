import { Router } from 'express';
import { env } from '../config/env.js';
import { getSafeDatabaseErrorDetails, testDatabaseConnection } from '../config/database.js';

export function createHealthRouter(checkDatabase = testDatabaseConnection) {
  const router = Router();

  // A small availability check for local development and deployment monitoring.
  router.get('/health', (request, response) => {
    response.status(200).json({ status: 'ok' });
  });

  router.get('/health/db', async (request, response) => {
    try {
      await checkDatabase();
      return response.status(200).json({ status: 'ok', database: 'connected' });
    } catch (error) {
      // Detailed driver diagnostics are development-only and redact login secrets.
      if (env.nodeEnv === 'development') {
        const details = getSafeDatabaseErrorDetails(error);
        console.error(`[db-health] ${details.code}: ${details.message}`);
      } else {
        console.error('SQL Server health check failed.');
      }
      return response.status(503).json({ status: 'error', database: 'unavailable' });
    }
  });

  return router;
}

export default createHealthRouter();
