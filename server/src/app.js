import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { corsOptions } from './config/cors.js';
import { apiRateLimiter } from './middleware/rateLimiter.js';
import { notFoundHandler } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';
import apiV1Routes from './routes/index.js';
import { sendResponse } from './utils/ApiResponse.js';

const app = express();

// Trust reverse proxy headers (Render / Nginx / Vercel proxy) for accurate rate limiting
app.set('trust proxy', 1);

// Security HTTP headers
app.use(helmet());

// CORS configured for Vercel frontend and local dev
app.use(cors(corsOptions));

// Global API rate limiting
app.use('/api', apiRateLimiter);

// Body parsers with sensible payload limits
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// Root welcome probe
app.get('/', (_req, res) => {
  sendResponse(res, 200, 'PASC – Parakkalmukku Arts & Cultural Club API Server', {
    apiBase: '/api/v1',
    healthCheck: '/api/v1/health',
  });
});

// Versioned REST API
app.use('/api/v1', apiV1Routes);

// 404 & centralized error handler
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
