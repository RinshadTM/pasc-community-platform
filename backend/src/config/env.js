import dotenv from 'dotenv';

dotenv.config();

const parseOrigins = (value) =>
  (value || 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd: process.env.NODE_ENV === 'production',
  port: Number(process.env.PORT) || 5000,
  mongodbUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/pasc_club',
  jwtSecret: process.env.JWT_SECRET || 'pasc_dev_jwt_secret_change_in_production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  cookieName: process.env.COOKIE_NAME || 'pasc_access_token',
  qrTokenSecret:
    process.env.QR_TOKEN_SECRET || process.env.JWT_SECRET || 'pasc_dev_qr_secret_change_in_production',
  clientOrigins: parseOrigins(process.env.CLIENT_URL),
  publicAppUrl: (process.env.PUBLIC_APP_URL || parseOrigins(process.env.CLIENT_URL)[0] || 'http://localhost:5173').replace(
    /\/+$/,
    ''
  ),
};
