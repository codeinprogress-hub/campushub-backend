import { NextFunction, Request, Response } from 'express';

const DANGEROUS_KEY = /^\$/;
const FORBIDDEN_KEYS = new Set(['__proto__', 'prototype', 'constructor']);

/**
 * Recursively strips MongoDB operator-style keys (`$gt`, `$ne`, …) and
 * prototype-pollution vectors from JSON bodies/queries/params.
 * Lab 10 input sanitization middleware.
 */
export function sanitizeValue<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => sanitizeValue(item)) as T;
  }

  if (value !== null && typeof value === 'object') {
    const input = value as Record<string, unknown>;
    const output: Record<string, unknown> = {};
    for (const [key, nested] of Object.entries(input)) {
      if (DANGEROUS_KEY.test(key) || FORBIDDEN_KEYS.has(key)) {
        continue;
      }
      output[key] = sanitizeValue(nested);
    }
    return output as T;
  }

  return value;
}

export function sanitizeRequest(
  req: Request,
  _res: Response,
  next: NextFunction,
): void {
  if (req.body && typeof req.body === 'object') {
    req.body = sanitizeValue(req.body);
  }
  if (req.query && typeof req.query === 'object') {
    req.query = sanitizeValue(req.query) as Request['query'];
  }
  if (req.params && typeof req.params === 'object') {
    req.params = sanitizeValue(req.params) as Request['params'];
  }
  next();
}
