import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

// Resolve server/.env relative to this file, regardless of the shell's cwd.
dotenv.config({ path: fileURLToPath(new URL('../../.env', import.meta.url)) });

export const env = {
  port: Number(process.env.PORT) || 3000,
  frontendOrigin: process.env.FRONTEND_ORIGIN || 'http://localhost:5173',
  nodeEnv: process.env.NODE_ENV || 'development',
  jwtSecret: process.env.JWT_SECRET || '',
  materialStorageDir: path.resolve(process.env.MATERIAL_STORAGE_DIR || fileURLToPath(new URL('../../private-storage/materials', import.meta.url))),
};
