import crypto from 'node:crypto';
import QRCode from 'qrcode';
import { env } from '../config/env.js';

/**
 * Generates an opaque HMAC-signed verification token containing no personal member details.
 */
export function generateMemberQrToken(memberCode) {
  const nonce = crypto.randomBytes(16).toString('hex');
  const sig = crypto
    .createHmac('sha256', env.qrTokenSecret)
    .update(`${memberCode}:${nonce}`)
    .digest('hex')
    .slice(0, 24);
  return `pasc_${nonce}_${sig}`;
}

export function buildVerificationUrl(qrToken) {
  return `${env.publicAppUrl}/verify/${encodeURIComponent(qrToken)}`;
}

export async function generateQrDataUrl(text) {
  return QRCode.toDataURL(text, {
    width: 240,
    margin: 1,
    color: {
      dark: '#064E3B',
      light: '#FFFFFF',
    },
  });
}
