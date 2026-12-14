# CampusHub Prompt Trajectory Report (Lab 12)

**Course:** CS 5500  
**Repository:** https://github.com/codeinprogress-hub/campushub-backend  
**Author:** Miranda  
**Scope:** Semester agent-driven SDLC — from Lab 1 context rules through Lab 10 security hardening and Lab 9 E2E.

---

## 1. Context Rules Evolution

### Lab 1 starting point (early rules)

Early context files focused on **bootstrapping**: Node/TypeScript backend, functional structure, and “follow the OpenAPI contract.” Typical early rules were short and optimistic, for example:

- Prefer TypeScript; avoid `any`
- Keep files organized under `src/`
- Match `docs/openapi.yaml` field names and status codes

Those rules were enough to generate a first server, but not enough to stop agents from:

- Mixing business logic into route handlers
- Hardcoding ports or inventing response shapes
- Writing happy-path-only tests
- Ignoring access control until a later security lab

An early Lab 3-era snapshot that still lives in this repo (`lab3/AGENT.md`) already shows the first hardening wave — strict three-tier isolation:

- Routes: path → controller only  
- Controllers: HTTP in/out only  
- Services: validation + conflicts + persistence  
- Config: only place for `PORT` / `MONGODB_URI`  
- Preserve public string ids (`res-101`, `rsv-1001`)

### Final / mature rules (what the agent must obey now)

By Labs 6–10 the governing constraints expanded into a **full-stack operating policy**:

| Addition | Why it was needed |
| --- | --- |
| Central error middleware / no per-controller `try/catch` sprawl | Agents duplicated error JSON and swallowed unexpected failures |
| Frontend hooks + no API calls inside JSX | UI components ballooned with fetch/loading/error copies |
| Shared contract types / allow-listed bodies | Agents redeclared DTOs and drifted from OpenAPI |
| `.cursorignore` for `node_modules`, `dist`, lockfiles | Context windows filled with noise; steering quality dropped |
| Playwright locator policy (`getByRole` / `getByLabel`) | Brittle CSS selectors caused flaky E2E loops |
| Security middleware (`sanitize` + JWT ownership) | Agents shipped working booking flows without IDOR defenses |
| Explicit 409 conflict copy for UI | Agents treated conflicts as generic 500/network errors |

**Key lesson:** Context files must encode *failure modes you have already seen*, not only the ideal architecture. Each lab’s painful agent mistake became a permanent MUST/NEVER rule.

---

## 2. Steering Efficiency Analysis

### Case A — Reservation conflict logic (Lab 4 / overlap engine)

**Goal:** Half-open interval overlap with correct `409 DOUBLE_BOOKING`, while touching endpoints (end == next start) remain allowed; ISO forms with/without `.000Z` must compare as the same instant.

**Initial prompts (what worked partially):**

- “Implement overlap using start &lt; otherEnd AND otherStart &lt; end.”
- “Return 409 with code DOUBLE_BOOKING when active reservations conflict.”

**Hallucinations / failure loops encountered:**

- Lexicographic string compares on raw ISO strings treated `…11:00:00Z` and `…11:00:00.000Z` as different, flipping touching slots into false conflicts.
- Agents “fixed” tests by weakening the predicate instead of normalizing timestamps.
- Some patches inverted the boolean (De Morgan mistakes), which later inspired the auto-heal CI path in this repository.

**How behavior was corrected without hand-writing the whole feature:**

1. Wrote a **narrow remediation prompt**: change only the conflict check; convert both sides to a canonical UTC instant; keep touching windows as non-conflicts.  
2. Forced verification with existing Jest cases (`npm test`) rather than accepting the agent’s narrative.  
3. When agents still drifted, CI auto-heal + unit tests became the guardrail — the agent could propose diffs, but green tests were the acceptance gate.

**Steering efficiency takeaway:** Specific counter-examples in the prompt (“touching windows must be 201”) beat abstract “handle edge cases.” Tests were the real specification amplifier.

### Case B — Playwright E2E from Gherkin (Lab 9)

**Goal:** `e2e/scenarios/reservation.feature` → resilient `e2e/reservation.spec.ts` with accessibility locators; Playwright boots API + Vite client.

**Initial prompts (what worked partially):**

- “Generate Playwright from the feature file using getByRole/getByLabel.”
- “Configure webServer for API :3000 and client :5173.”

**Hallucinations / failure loops encountered:**

- Specs assumed CSS class hooks that the React desk never exposed.  
- Double-booking scenario forgot to seed the first reservation through the API (or seeded without auth after Lab 10 JWT).  
- Timezone confusion (local vs UTC) caused “tomorrow 2:00 PM” mismatches.

**How behavior was corrected without rewriting the UI by hand:**

1. Anchored the prompt on **user-visible strings already in the UI** (“Reservation Confirmed”, “Resource unavailable for selected time”).  
2. Required `POST /api/v1/test/reset` under `E2E=1` so each run started clean — an environment rule, not a code dump.  
3. After JWT hardening, steered a **minimal** follow-up: obtain `POST /auth/token` then attach `Authorization` on API seeds; keep page flows unchanged.  
4. Used Playwright’s failure traces / headed runs to point the agent at the exact step, not “fix the flaky test.”

**Steering efficiency takeaway:** Gherkin + accessibility locators + a reset hook reduced selector thrash. Auth changes were absorbed by updating the *trajectory* (token step), not abandoning E2E.

---

## 3. Agentic SDLC Reflection (~300 words)

At the start of CS 5500 I still measured progress by how many lines I typed. Lab 1 reframed that metric: the durable artifact was not a route handler, but a context file that could keep an agent inside CampusHub’s contract. My first prompts were vague—“build a reservation API”—and the agent produced plausible code that quietly violated layering, invented status codes, or skipped failure paths. Each lab forced a sharper definition of “done”: OpenAPI parity, three-tier isolation, conflict correctness, UI error banners, Playwright journeys, then JWT ownership checks.

My daily work shifted from syntax production to three senior habits. First, **architecture as policy**: rules in `AGENT.md` / lab agents files became enforceable boundaries (no Mongoose in controllers, no Express in services, no API calls in JSX). Second, **verification as the conversation partner**: Jest, coverage gates, Playwright, `npm audit`, and CI auto-heal mattered more than the agent’s confidence. When overlap logic hallucinated, I did not rewrite the algorithm myself first—I constrained the prompt with failing examples and made tests the merge gate. Third, **security and handoff as product work**: Lab 10 showed that a demo-ready booking desk can still be an IDOR farm; remediation lived in middleware and docs, not in a one-off patch.

By the final weeks I spent more time auditing git history, prompt trajectories, and production readiness than chasing TypeScript errors. That is the agent-driven SDLC role the course aimed at: architect who designs constraints, context manager who keeps the model focused, and verification auditor who refuses greenwashed happy paths. CampusHub’s value is not that an AI wrote it quickly; it is that a human can explain why each layer exists, how agents were steered when they failed, and how the system can be handed to the next engineer with tests, security notes, and a clear README.

---

## 4. Evidence index (repo pointers)

| Topic | Location |
| --- | --- |
| Early three-tier agent rules | `lab3/AGENT.md` |
| OpenAPI contract | `docs/openapi.yaml` |
| Conflict + reservation service | `src/services/reservation.service.ts` |
| Jest suite | `src/services/reservation.service.test.ts` |
| Gherkin + Playwright | `e2e/scenarios/reservation.feature`, `e2e/reservation.spec.ts` |
| CI + auto-heal | `.github/workflows/ci.yml`, `scripts/auto-heal.mjs` |
| Security audit | `docs/security-audit.md`, `src/middleware/*` |
