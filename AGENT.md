# Agent boundaries — CampusHub (final)

Prefer small, modular edits. Do not load ignored paths from `.gitignore` / lockfiles into context when avoidable.

## Backend (`src/`)

- Routes map HTTP to handlers; keep validation/conflict logic in `src/services/`.
- Protect mutating and student-private routes with `src/middleware/auth.ts` (JWT `sub`).
- Run `src/middleware/sanitize.ts` on all requests; strip `$` operators and prototype keys.
- Preserve `docs/openapi.yaml` field names and public ids (`res-101`, `rsv-1001`).
- Conflict rule: active intervals overlap iff each starts before the other ends; touching endpoints do not conflict. Normalize timestamps before compare.
- Do not hardcode secrets; use `JWT_SECRET` / `PORT` from the environment.

## Frontend (`client/`)

- Functional React components; typed props.
- All HTTP through `client/src/api.ts` (including `fetchAuthToken`).
- Surface 409 conflicts with the desk copy: “Resource unavailable for selected time”.

## Verification

- `npm test` (healer unit checks + Jest) must stay green.
- `npm run test:e2e` covers Gherkin journeys in `e2e/`.
- `npm run audit:security` must report no high+ vulnerabilities.
