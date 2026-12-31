# Central Server

A central backend powering multiple client-side applications with shared REST APIs and cloud object storage, keeping data and storage logic in one place instead of maintaining separate backends for each app.

## Tech Stack

- **Framework:** NestJS (TypeScript, ESM)
- **Database:** PostgreSQL + Prisma
- **Object Storage:** S3-compatible storage (`@aws-sdk/client-s3`)
- **Auth:** TOTP (`otplib`) + JWT (`@nestjs/jwt`)
- **Validation:** Zod
- **Rate Limiting:** `@nestjs/throttler`
- **Package Manager:** pnpm

## Auth & Responses

- **Authentication:** Single-admin setup using **TOTP** (authenticator app via `otplib` + QR code) and short-lived **15m JWT** tokens.
- **Authorization:** Protected routes use a NestJS **Guard** (`AuthGuard`) that validates the `Bearer` token and attaches the admin to `request.admin`.
- **Standardized Responses:** A global **Interceptor** (`ResponseInterceptor`) wraps JSON responses and a global **Exception Filter** (`HttpExceptionFilter`) formats all errors consistently (logging stack traces server-side without exposing them).
- **Rate Limiting:** Configured in `src/config/configuration.ts` (`RATE_LIMIT`) and registered via `src/config/throttler.config.ts` with a global `ThrottlerGuard`.
  - **Global:** `100` req / `60s`
  - **Protected & file routes:** `10` req / `60s`
  - **Auth routes (`/auth/*`):** `5` req / `60s` (`10` req / `60s` on `/auth/me`)

## DB ER Diagram

![ER Diagram](./.github/assets/DB_ER.png)

## Setup

### 1. Install dependencies

```bash
pnpm install
```

### 2. Environment variables

Create a `.env` file in the project root:

```bash
cp .env.example .env
```

```env
PORT=3000
NODE_ENV=development

DATABASE_URL=postgresql://user:password@localhost:5432/db
DATABASE_TIMEOUT=10000

STORAGE_ENDPOINT_URL=http://localhost:9000
STORAGE_REGION=us-east-1
STORAGE_ACCESS_KEY=your-access-key
STORAGE_SECRET_KEY=your-secret-key
STORAGE_BUCKET=your-bucket

JWT_SECRET=your-jwt-secret
JWT_EXPIRES_IN=15m
```

### 3. Commands

```bash
# Development (watch mode)
pnpm run start:dev

# Build (generates Prisma client & builds app)
pnpm run build

# Production
pnpm run start:prod

# Tests
pnpm run test
pnpm run test:e2e

# Lint & Format
pnpm run lint
pnpm run lint:fix
pnpm run format
pnpm run format:check
pnpm run type:check
```
