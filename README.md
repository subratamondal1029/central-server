# Central Server

A central backend powering multiple client-side applications with shared REST APIs and cloud object storage, keeping data and storage logic in one place instead of maintaining separate backends for each app.

## Tech Stack

- **Framework:** NestJS (TypeScript, ESM)
- **Database:** PostgreSQL + Prisma
- **Object Storage:** S3-compatible storage (`@aws-sdk/client-s3`)
- **Validation:** Zod
- **Package Manager:** pnpm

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
