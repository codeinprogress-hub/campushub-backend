import type { Response } from 'express';
import {
  AuthenticatedRequest,
  requireAuth,
  requireBodyUserMatchesAuth,
  requireSelfUserParam,
  signStudentToken,
} from './auth';

function mockRes() {
  const res = {
    statusCode: 200,
    body: undefined as unknown,
    status(code: number) {
      this.statusCode = code;
      return this;
    },
    json(payload: unknown) {
      this.body = payload;
      return this;
    },
  };
  return res as unknown as Response & { statusCode: number; body: unknown };
}

describe('auth middleware', () => {
  it('accepts a valid bearer token and rejects missing auth', () => {
    const token = signStudentToken('user-456');
    const req = {
      headers: { authorization: `Bearer ${token}` },
    } as AuthenticatedRequest;
    const res = mockRes();
    let nextCalled = false;
    requireAuth(req, res, () => {
      nextCalled = true;
    });
    expect(nextCalled).toBe(true);
    expect(req.auth?.userId).toBe('user-456');

    const denied = mockRes();
    requireAuth({ headers: {} } as AuthenticatedRequest, denied, () => undefined);
    expect(denied.statusCode).toBe(401);
  });

  it('blocks IDOR on user param and mismatched body userId', () => {
    const req = {
      auth: { userId: 'user-456' },
      params: { userId: 'user-999' },
      body: { userId: 'user-999' },
    } as unknown as AuthenticatedRequest;

    const paramRes = mockRes();
    requireSelfUserParam(req, paramRes, () => undefined);
    expect(paramRes.statusCode).toBe(403);

    const bodyRes = mockRes();
    requireBodyUserMatchesAuth(req, bodyRes, () => undefined);
    expect(bodyRes.statusCode).toBe(403);
  });
});
