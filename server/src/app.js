import cors from 'cors';
import express from 'express';
import { env } from './config/env.js';
import { errorHandler } from './middleware/errorHandler.js';
import healthRoutes from './routes/health.routes.js';
import academicRoutes from './routes/academic.routes.js';
import authRoutes from './routes/auth.routes.js';
import usersRoutes from './routes/users.routes.js';
import quizzesRoutes from './routes/quizzes.routes.js';
import adminRoutes from './routes/admin.routes.js';
import materialsRoutes from './routes/materials.routes.js';

const app = express();

app.use(cors({ origin: env.frontendOrigin }));
app.use(express.json());

app.use('/api', healthRoutes);
app.use('/api', academicRoutes);
app.use('/api', authRoutes);
app.use('/api', usersRoutes);
app.use('/api', quizzesRoutes);
app.use('/api', adminRoutes);
app.use('/api', materialsRoutes);

// Turn unknown paths into the same JSON error response as other API errors.
app.use((request, response, next) => {
  const error = new Error('Not found');
  error.statusCode = 404;
  next(error);
});

// Keep this after routes so route errors reach the centralized handler.
app.use(errorHandler);

export default app;
