import { Router, Response } from 'express';
import { HttpError } from '../errors/http-error';
import {
  AuthenticatedRequest,
  requireAuth,
  requireBodyUserMatchesAuth,
  requireSelfUserParam,
  signStudentToken,
} from '../middleware/auth';
import { ErrorResponse } from '../types/reservation';
import {
  cancelReservation,
  createReservation,
  listActiveReservationsForUser,
  listResources,
} from '../services/reservation.service';

const reservationRouter = Router();

function sendFailure(res: Response, error: unknown): void {
  if (error instanceof HttpError) {
    const body: ErrorResponse = error.toResponse();
    res.status(error.status).json(body);
    return;
  }

  const body: ErrorResponse = {
    code: 'INTERNAL_ERROR',
    message: 'An unexpected error occurred.',
  };
  res.status(500).json(body);
}

/**
 * POST /auth/token
 * Lab demo issuer: returns a JWT for the given student userId.
 * Production systems should replace this with real IdP login.
 */
reservationRouter.post('/auth/token', (req, res) => {
  try {
    const userId = (req.body as { userId?: unknown })?.userId;
    if (typeof userId !== 'string' || userId.trim().length === 0) {
      throw new HttpError(400, 'VALIDATION_ERROR', 'userId must be a non-empty string.');
    }
    const token = signStudentToken(userId.trim());
    res.status(200).json({ token, tokenType: 'Bearer', userId: userId.trim() });
  } catch (error) {
    sendFailure(res, error);
  }
});

/**
 * GET /resources
 * Lists resources. `type` is optional; an empty value is 400.
 * Public catalog — no auth required.
 */
reservationRouter.get('/resources', (req, res) => {
  try {
    const typeWasProvided = Object.prototype.hasOwnProperty.call(req.query, 'type');
    const resources = listResources(req.query.type, typeWasProvided);
    res.status(200).json(resources);
  } catch (error) {
    sendFailure(res, error);
  }
});

/**
 * POST /reservations
 * Requires JWT; body.userId must match token subject (broken-access prevention).
 */
reservationRouter.post(
  '/reservations',
  requireAuth,
  requireBodyUserMatchesAuth,
  (req: AuthenticatedRequest, res: Response) => {
    try {
      const reservation = createReservation(req.body);
      res.status(201).json(reservation);
    } catch (error) {
      sendFailure(res, error);
    }
  },
);

/**
 * GET /reservations/user/:userId
 * Requires JWT and self-access (blocks IDOR on other students' bookings).
 */
reservationRouter.get(
  '/reservations/user/:userId',
  requireAuth,
  requireSelfUserParam,
  (req: AuthenticatedRequest, res: Response) => {
    try {
      const reservations = listActiveReservationsForUser(req.params.userId);
      res.status(200).json(reservations);
    } catch (error) {
      sendFailure(res, error);
    }
  },
);

/**
 * PATCH /reservations/:id/cancel
 * Requires JWT; service enforces ownership before status change.
 */
reservationRouter.patch(
  '/reservations/:id/cancel',
  requireAuth,
  (req: AuthenticatedRequest, res: Response) => {
    try {
      const reservation = cancelReservation(req.params.id, req.auth!.userId);
      res.status(200).json(reservation);
    } catch (error) {
      sendFailure(res, error);
    }
  },
);

export default reservationRouter;
