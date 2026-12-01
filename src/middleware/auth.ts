import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { HttpError } from '../errors/http-error';
import { ErrorResponse } from '../types/reservation';

export interface AuthenticatedRequest extends Request {
  auth?: {
    userId: string;
  };
}

interface StudentTokenPayload {
  sub: string;
}

const DEFAULT_DEV_SECRET = 'campushub-lab10-dev-secret-change-me';

function jwtSecret(): string {
  const secret = process.env.JWT_SECRET?.trim();
  if (secret) {
    return secret;
  }
  // Demo/lab fallback so local + E2E can run without extra env files.
  return DEFAULT_DEV_SECRET;
}

export function signStudentToken(userId: string): string {
  return jwt.sign({ sub: userId }, jwtSecret(), {
    algorithm: 'HS256',
    expiresIn: '12h',
  });
}

function sendAuthFailure(res: Response, error: HttpError): void {
  const body: ErrorResponse = error.toResponse();
  res.status(error.status).json(body);
}

/**
 * Requires `Authorization: Bearer <jwt>` whose `sub` is the student user id.
 */
export function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): void {
  try {
    const header = req.headers.authorization;
    if (typeof header !== 'string' || !header.startsWith('Bearer ')) {
      throw new HttpError(
        401,
        'UNAUTHORIZED',
        'Missing or invalid Authorization bearer token.',
      );
    }

    const token = header.slice('Bearer '.length).trim();
    if (!token) {
      throw new HttpError(401, 'UNAUTHORIZED', 'Missing bearer token.');
    }

    let payload: StudentTokenPayload;
    try {
      payload = jwt.verify(token, jwtSecret()) as StudentTokenPayload;
    } catch {
      throw new HttpError(401, 'UNAUTHORIZED', 'Invalid or expired token.');
    }

    if (typeof payload.sub !== 'string' || payload.sub.trim().length === 0) {
      throw new HttpError(401, 'UNAUTHORIZED', 'Token subject is missing.');
    }

    req.auth = { userId: payload.sub.trim() };
    next();
  } catch (error) {
    if (error instanceof HttpError) {
      sendAuthFailure(res, error);
      return;
    }
    next(error);
  }
}

/** Blocks IDOR on `/reservations/user/:userId` — path user must match JWT. */
export function requireSelfUserParam(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): void {
  try {
    const authUserId = req.auth?.userId;
    if (!authUserId) {
      throw new HttpError(401, 'UNAUTHORIZED', 'Authentication required.');
    }
    if (req.params.userId !== authUserId) {
      throw new HttpError(
        403,
        'FORBIDDEN',
        'You may only access your own reservations.',
      );
    }
    next();
  } catch (error) {
    if (error instanceof HttpError) {
      sendAuthFailure(res, error);
      return;
    }
    next(error);
  }
}

/**
 * Ensures POST /reservations body.userId matches the authenticated student
 * (prevents booking on behalf of another user).
 */
export function requireBodyUserMatchesAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): void {
  try {
    const authUserId = req.auth?.userId;
    if (!authUserId) {
      throw new HttpError(401, 'UNAUTHORIZED', 'Authentication required.');
    }
    const body = req.body as { userId?: unknown };
    if (typeof body?.userId !== 'string' || body.userId.trim() !== authUserId) {
      throw new HttpError(
        403,
        'FORBIDDEN',
        'userId in the body must match the authenticated student.',
      );
    }
    next();
  } catch (error) {
    if (error instanceof HttpError) {
      sendAuthFailure(res, error);
      return;
    }
    next(error);
  }
}
