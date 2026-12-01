# CampusHub Lab 10 — Security Audit & Threat Model

**Repository:** `codeinprogress-hub/campushub-backend`  
**Scope:** Active Express API under `src/` (in-memory reservation engine used by Lab 9 Playwright), plus dependency scanning and ESLint security rules.

## Executive summary

| Finding | Severity | Status |
| --- | --- | --- |
| No authentication on booking / “my bookings” reads (IDOR) | High | **Fixed** — JWT `requireAuth` + self-user checks |
| Anyone could cancel/alter another student’s reservation if cancel existed | High | **Fixed** — `PATCH /reservations/:id/cancel` requires owner match |
| Operator-style keys in JSON (`$gt`, `$ne`) / prototype pollution | Medium | **Fixed** — `sanitizeRequest` strips dangerous keys |
| Dependency advisories (handlebars/mongoose/undici via tooling) | High/Critical | **Cleared** — `npm audit` now reports **0** vulnerabilities |
| Demo token issuer `POST /auth/token` | Low (lab trade-off) | Documented — replace with real IdP before production |

## OWASP-oriented review

### A03: Injection (NoSQL / operator injection)

- **Runtime API (`src/services/reservation.service.ts`)** uses an in-memory store, not Mongoose queries. Inputs are still type-checked (`requireNonEmptyString`, ISO date parsing, allow-listed body fields).
- **Defense in depth:** `src/middleware/sanitize.ts` removes keys starting with `$` and `__proto__` / `prototype` / `constructor` from `body` / `query` / `params` before handlers run.
- **`lab3/`** (archived Mongoose three-tier lab) already casts public ids to strings before queries; operators are still stripped globally when that app is mounted behind the same middleware pattern.

### A01: Broken Access Control (IDOR)

Previously:

- `GET /reservations/user/:userId` returned any student’s bookings with no proof of identity.
- `POST /reservations` accepted an arbitrary `userId` in the body.

Remediation:

- `src/middleware/auth.ts` issues/verifies HS256 JWTs (`sub` = student id).
- Create + list + cancel routes require `Authorization: Bearer …`.
- List path user id must equal JWT `sub`.
- Create body `userId` must equal JWT `sub`.
- Cancel loads the reservation and rejects non-owners with `403 FORBIDDEN`.

### A04 / mass assignment

- Create still allow-lists body fields and ignores unexpected keys (existing contract validation).
- Sanitizer removes operator-shaped keys even if they appear nested.

### A05 Security Misconfiguration

- JSON body limited to `32kb`.
- ESLint runs `eslint-plugin-security` recommended rules on `src/`.
- CI should keep `npm audit --audit-level=high` failing the build when highs return.

### A07 Identification & Authentication Failures

- Lab provides `POST /api/v1/auth/token` as a **teaching stub** so UI/E2E can obtain JWTs without a full IdP.
- Production must replace this with campus SSO / OAuth and rotate `JWT_SECRET`.

## Remediation map

| Artifact | Role |
| --- | --- |
| `src/middleware/sanitize.ts` | Input sanitization |
| `src/middleware/auth.ts` | JWT auth + ownership helpers |
| `src/routes/reservation.routes.ts` | Wired protected routes + cancel |
| `docs/security-scan-results.md` | Latest `npm audit` / eslint security notes |

## Verification

```bash
npm audit          # expect: found 0 vulnerabilities
npm run lint
npm test
```
