# CampusHub — Final Capstone Handoff

CampusHub is a full-stack campus resource reservation system built across CS 5500 Labs 1–12 with an agent-driven SDLC. Students browse bookable resources (rooms, equipment, labs), create time-slotted reservations, see conflict errors on double-booking, and manage their active bookings. The active runtime API in `src/` uses an in-memory store for fast local/E2E demos; `lab3/` preserves the MongoDB three-tier architecture exercise.

**Production repository:** https://github.com/codeinprogress-hub/campushub-backend  
**Release tag (create after push):** `v1.0.0`

### Live links (fill before Canvas submit)

| Surface | URL |
| --- | --- |
| Frontend (Vercel / Render / Railway) | https://campushub-frontend-five.vercel.app/ |
| API health / root | https://campushub-backend-tc0e.onrender.com |
| Screencast (5 min, public) | https://youtu.be/VbDy0xUF1Ys |

### Lab 12 audit artifacts

- Prompt trajectory report: [`docs/prompt-trajectory-report.md`](docs/prompt-trajectory-report.md)
- Security audit: [`docs/security-audit.md`](docs/security-audit.md)
- Security scan log: [`docs/security-scan-results.md`](docs/security-scan-results.md)
- Agent rules: [`AGENT.md`](AGENT.md)

---

## Architecture overview

```mermaid
flowchart LR
  subgraph client [React client :5173]
    UI[Booking desk]
    APIJS[api.ts + JWT]
  end
  subgraph api [Express API :3000]
    MW[sanitize + auth]
    RT[routes]
    SVC[reservation.service]
    MEM[memory-store]
  end
  UI --> APIJS --> MW --> RT --> SVC --> MEM
  E2E[Playwright] --> UI
  E2E --> RT
  CI[GitHub Actions] --> Jest[Jest]
  CI --> Audit[npm audit]
```

**Separation of concerns**

| Layer | Location | Responsibility |
| --- | --- | --- |
| UI | `client/` | Resource filter, booking form, My Bookings |
| HTTP | `src/routes/` | Auth token, resources, reservations, cancel |
| Domain | `src/services/` | Validation, overlap/`409`, ownership cancel |
| Data | `src/data/memory-store.ts` | Seeded catalog + reservation rows |
| Contract | `docs/openapi.yaml` | Field names, enums, status codes |
| Three-tier Mongo lab | `lab3/` | Routes → controllers → services → Mongoose |

---

## Quick start (Node)

**Prerequisites:** Node.js 20+ (24 OK), npm 10+

```bash
git clone https://github.com/codeinprogress-hub/campushub-backend.git
cd campushub-backend
npm install
```

Terminal A — API:

```bash
npm run dev
# http://localhost:3000
```

Terminal B — React desk:

```bash
npm run dev:client
# http://localhost:5173  (proxies /api → :3000)
```

### Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `PORT` | No (default `3000`) | API listen port |
| `JWT_SECRET` | Recommended in deploy | HS256 secret for student JWTs |
| `CORS_ORIGIN` | Recommended in deploy | Frontend origin(s), comma-separated (e.g. `https://xxx.vercel.app`) |
| `E2E` | Test only | Set `1` to enable `POST /api/v1/test/reset` |
| `VITE_API_BASE_URL` | Frontend deploy only | API origin for the React build (e.g. `https://xxx.onrender.com`) |

Copy pattern for deploy dashboards:

```bash
PORT=3000
JWT_SECRET=replace-with-long-random-string
```

Issue a demo token (Lab 10):

```bash
curl -s -X POST http://localhost:3000/api/v1/auth/token \
  -H 'Content-Type: application/json' \
  -d '{"userId":"user-456"}'
```

Then call protected routes with `Authorization: Bearer <token>`.

---

## Docker

Build and run the API container:

```bash
docker compose up --build
# API: http://localhost:3000
```

The Compose file externalizes `JWT_SECRET` and exposes a health check against `/`.  
Run the Vite client with Node (`npm run dev:client`) against that API, or point your hosted frontend at the container URL.

---

## Tests & CI

```bash
npm test                 # healer checks + Jest
npm run test:e2e         # Playwright (boots API + client)
npm run lint             # tsc + eslint-plugin-security
npm run audit:security   # npm audit --audit-level=high
```

GitHub Actions (`.github/workflows/ci.yml`): install → **security audit** → lint → Jest; optional auto-heal job on Jest failure.

Gherkin acceptance criteria: `e2e/scenarios/reservation.feature`  
Playwright implementation: `e2e/reservation.spec.ts`

---

## API map (runtime)

| Method | Path | Notes |
| --- | --- | --- |
| `POST` | `/api/v1/auth/token` | Demo JWT for a `userId` |
| `GET` | `/api/v1/resources` | Public catalog; optional `type` |
| `POST` | `/api/v1/reservations` | JWT; body `userId` must match token |
| `GET` | `/api/v1/reservations/user/:userId` | JWT; self only |
| `PATCH` | `/api/v1/reservations/:id/cancel` | JWT; owner only |

Seeded resources: `res-101` Study Room 302, `res-102` 3D Printer A, `res-103` Chemistry Teaching Lab.

---

## Screencast checklist (5 minutes, unedited)

1. **Live app (2 min):** open production frontend → book a room → force a double-booking conflict → show My Bookings.  
2. **Agent steering (2 min):** open `AGENT.md` / trajectory report → narrate one Lab 4 or Lab 9 correction loop.  
3. **CI & tests (1 min):** show green GitHub Actions + run `npm test` locally.

Link the public video in the table at the top of this README before submitting Canvas.

---

## Repository map

- `src/` — production Express API (memory store + JWT/sanitize middleware)
- `client/` — React booking desk
- `e2e/` — Gherkin + Playwright
- `lab3/` — MongoDB three-tier lab snapshot
- `docs/` — OpenAPI, security audit, prompt trajectory
- `.github/workflows/ci.yml` — lint, audit, Jest, auto-heal
- `Dockerfile` / `docker-compose.yml` — API container handoff
- `scripts/auto-heal.mjs` — CI repair assistant for overlap regressions

## Tagging the final release

```bash
git tag -a v1.0.0 -m "CampusHub capstone release"
git push origin v1.0.0
```
