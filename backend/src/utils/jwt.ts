import jwt from 'jsonwebtoken';

export interface AuthPayload {
  userId: string;
  role: 'USER' | 'ADMIN';
}

function getJwtSecret(): string {
  return process.env.JWT_SECRET || 'dev-fallback-secret';
}

export function signToken(payload: AuthPayload): string {
  return jwt.sign(payload, getJwtSecret(), { expiresIn: '7d' });
}

export function verifyToken(token: string): AuthPayload {
  return jwt.verify(token, getJwtSecret()) as AuthPayload;
}
