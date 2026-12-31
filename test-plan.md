# Automated E2E Testing Plan

## Tooling

- **Vitest + Supertest** (already installed in `devDependencies`)
- Run command: `pnpm run test:e2e`

## Auth & JWT Strategy

- **Test-time JWT signing:** In the E2E suite, grab `JwtService` from the NestJS testing module and sign a JWT for the test admin directly so protected routes can be tested without manual TOTP entry.
- **TOTP flow tests:** In `auth.e2e-spec.ts`, read the test admin's secret from the test database (or seed a known secret) and generate valid 6-digit codes with `otplib`.

## Steps

1. **Test setup (`test/setup.ts` or helper)**
   - Boot the NestJS `AppModule` with Supertest against a dedicated test database (not production data).
   - Provide a helper to mint a valid JWT using `JwtService` / `JWT_SECRET`.
2. **Auth routes (`/auth/*`)**
   - Unauthenticated access to `/auth/me` returns `401`.
   - Invalid/empty `code` on `/auth/active`, `/auth/reset`, `/auth/login` returns `400`.
   - Authenticated `/auth/me` returns admin profile fields.
3. **Owner routes (`/projects/owners/*`)**
   - Auth guard enforced on `POST`, `PATCH`, `DELETE`.
   - Full CRUD lifecycle: create -> get all -> get one -> update -> delete.
   - Validation errors (`400`) and missing IDs (`404`).
4. **Project routes (`/projects/*`)**
   - Auth guard enforced on write routes.
   - Full CRUD lifecycle using a test owner.
   - Case-insensitive `type` / `provider` enums and comma-separated, case-insensitive `tags` query filtering.
   - Specs/doc/live/code routes (including `404` when missing).
5. **Rate limiting (once merged)**
   - Send requests up to the configured limit and verify normal responses.
   - Exceed the limit and verify `429 Too Many Requests` (and check `Retry-After` / rate-limit headers if enabled).
   - Verify limits reset after the TTL window (or are isolated per route/IP if configured).
6. **Cleanup**
   - Delete created test records (or reset test DB) in `afterAll`.
