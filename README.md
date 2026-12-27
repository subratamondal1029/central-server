# Central Server

A central backend powering multiple client-side applications with shared REST APIs and cloud object storage, keeping data and storage logic in one place instead of maintaining separate backends for each app.

## Tech Stack

- **Framework:** NestJS (TypeScript, ESM)
- **Database:** PostgreSQL + Prisma
- **Object Storage:** S3-compatible storage (`@aws-sdk/client-s3`)
- **Auth:** TOTP (`otplib`) + JWT (`@nestjs/jwt`)
- **Validation:** Zod
- **Package Manager:** pnpm

## Auth & Responses

- **Authentication:** Single-admin setup using **TOTP** (authenticator app via `otplib` + QR code) and short-lived **15m JWT** tokens.
- **Authorization:** Protected routes use a NestJS **Guard** (`AuthGuard`) that validates the `Bearer` token and attaches the admin to `request.admin`.
- **Standardized Responses:** A global **Interceptor** (`ResponseInterceptor`) wraps JSON responses and a global **Exception Filter** (`HttpExceptionFilter`) formats all errors consistently (logging stack traces server-side without exposing them).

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
pnpm start:dev

# Build (generates Prisma client & builds app)
pnpm build

# Production
pnpm start:prod

# Tests
pnpm test
pnpm test:e2e

# Lint & Format
pnpm lint
pnpm lint:fix
pnpm format
pnpm format:check
```
