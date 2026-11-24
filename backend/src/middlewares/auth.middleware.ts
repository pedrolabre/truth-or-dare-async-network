import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma';

type JwtPayload = {
  sub: string;
  email: string;
  name: string;
  sessionId?: string;
  iat?: number;
  exp?: number;
};

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}

type SessionCacheEntry = {
  valid: boolean;
  userId: string;
  expiresAt: number;
};

const SESSION_CACHE_TTL_MS = 30 * 1000;
const SESSION_CACHE_MAX_ENTRIES = 1000;
const sessionValidationCache = new Map<string, SessionCacheEntry>();

export function invalidateSessionCache(options?: {
  sessionId?: string;
  userId?: string;
}) {
  if (!options || (!options.sessionId && !options.userId)) {
    sessionValidationCache.clear();
    return;
  }

  if (options.sessionId) {
    sessionValidationCache.delete(options.sessionId);
  }

  if (options.userId) {
    for (const [key, entry] of sessionValidationCache.entries()) {
      if (entry.userId === options.userId) {
        sessionValidationCache.delete(key);
      }
    }
  }
}

function getCachedSessionValidation(sessionId: string): boolean | null {
  const cached = sessionValidationCache.get(sessionId);

  if (!cached) {
    return null;
  }

  if (Date.now() >= cached.expiresAt) {
    sessionValidationCache.delete(sessionId);
    return null;
  }

  // Refresh LRU order
  sessionValidationCache.delete(sessionId);
  sessionValidationCache.set(sessionId, cached);

  return cached.valid;
}

function setCachedSessionValidation(
  sessionId: string,
  userId: string,
  valid: boolean,
) {
  if (sessionValidationCache.size >= SESSION_CACHE_MAX_ENTRIES) {
    const oldestKey = sessionValidationCache.keys().next().value;
    if (oldestKey) {
      sessionValidationCache.delete(oldestKey);
    }
  }

  sessionValidationCache.set(sessionId, {
    valid,
    userId,
    expiresAt: Date.now() + SESSION_CACHE_TTL_MS,
  });
}

async function isSessionAndUserActive(decoded: JwtPayload): Promise<boolean> {
  if (decoded.sessionId) {
    const cachedValid = getCachedSessionValidation(decoded.sessionId);

    if (cachedValid !== null) {
      return cachedValid;
    }

    const session = await prisma.userSession.findUnique({
      where: {
        id: decoded.sessionId,
      },
      select: {
        id: true,
        userId: true,
        revokedAt: true,
        user: {
          select: {
            id: true,
            deletedAt: true,
          },
        },
      },
    });

    const isValid = Boolean(
      session &&
        session.userId === decoded.sub &&
        session.revokedAt === null &&
        session.user &&
        session.user.deletedAt === null,
    );

    setCachedSessionValidation(decoded.sessionId, decoded.sub, isValid);

    return isValid;
  }

  // Fallback for synthetic tokens without sessionId: reject anonymized deleted accounts
  const userCacheKey = `user:${decoded.sub}`;
  const cachedUserValid = getCachedSessionValidation(userCacheKey);

  if (cachedUserValid !== null) {
    return cachedUserValid;
  }

  const user = await prisma.user.findUnique({
    where: {
      id: decoded.sub,
    },
    select: {
      id: true,
      email: true,
      deletedAt: true,
    },
  });

  const isUserValid = !(
    user &&
    user.deletedAt !== null &&
    user.email.endsWith('@deleted.local')
  );

  setCachedSessionValidation(userCacheKey, decoded.sub, isUserValid);

  return isUserValid;
}

export async function authMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({
        error: 'Token não informado',
      });
    }

    const [scheme, token] = authHeader.split(' ');

    if (scheme !== 'Bearer' || !token) {
      return res.status(401).json({
        error: 'Token mal formatado',
      });
    }

    const jwtSecret = process.env.JWT_SECRET;

    if (!jwtSecret) {
      return res.status(500).json({
        error: 'JWT_SECRET não definida no ambiente',
      });
    }

    const decoded = jwt.verify(token, jwtSecret) as JwtPayload;

    const isActive = await isSessionAndUserActive(decoded);

    if (!isActive) {
      return res.status(401).json({
        error: 'Sessão revogada ou expirada',
        code: 'SESSION_REVOKED',
      });
    }

    req.user = decoded;

    return next();
  } catch {
    return res.status(401).json({
      error: 'Token inválido ou expirado',
    });
  }
}

export async function optionalAuthMiddleware(
  req: Request,
  _res: Response,
  next: NextFunction,
) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return next();
    }

    const [scheme, token] = authHeader.split(' ');

    if (scheme !== 'Bearer' || !token || !process.env.JWT_SECRET) {
      return next();
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET) as JwtPayload;
    const isActive = await isSessionAndUserActive(decoded);

    if (isActive) {
      req.user = decoded;
    }

    return next();
  } catch {
    return next();
  }
}
