import { NextFunction, Request, Response } from 'express';
import { verifyAccessToken } from '../jwt';

export interface AuthRequest extends Request {
  user?: {
    id: number;
  };
}

export function authenticate(req: AuthRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Missing or invalid Authorization header' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const payload = verifyAccessToken(token);
    req.user = { id: payload.userId };
    next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired access token' });
  }
}

