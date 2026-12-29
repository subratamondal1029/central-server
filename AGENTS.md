# AGENTS.md

## Overview

A REST API backend built with NestJS that serves as the central interface for my applications.

## Tech Stack

- **Runtime & Framework:** Node.js, NestJS
- **Language:** TypeScript (ESM)
- **Database & ORM:** PostgreSQL, Prisma
- **Storage:** AWS S3 Client
- **Validation:** Zod
- **Package Manager:** pnpm

## Commands

- **Install dependencies:** `pnpm install`
- **Run unit tests:** `pnpm test` _(not implemented yet)_
- **Lint:** `pnpm run lint`
- **Type-check:** `pnpm run type:check` _(runs TypeScript without generating JavaScript)_
- **Format check:** `pnpm run format:check`
- **DB Migration:** `pnpm run db:migration --name <MIGRATION_NAME>`
- **Generate Prisma Client:** `pnpm run db:generate`

## Conventions & Rules

- **Language:** Write all code in TypeScript.
- **Configuration:** Keep all configuration files in `src/config/`. Always verify configuration options against official documentation and follow best practices that fit this project rather than assuming defaults.
- **Architecture:** Keep controllers thin—delegate business logic and database access to services. Use the project's Zod decorators (`@ZodBody`, `@ZodParam`) for request validation.
- **Error Handling:** Map known Prisma errors (e.g., `P2025` not found, unique conflicts) to appropriate NestJS HTTP exceptions in services.
- **Generated Files:** **Never** edit files inside `src/generated/` or `prisma/migrations/`.
- **Database:** **Never** run database migrations.
- **Dependencies:** **Ask first** before adding any new third-party dependencies. Use `pnpm add` without manually specifying versions.
- **Execution:** **Do not** run commands in the background.
- **Plan:** **No Need** to plan for direct actions (eg. create a module, create these files). **Always** ask plan confirmation for code changes.

## Workflow for tasks

- When asked to create a new module:

1. Use the `nest` CLI with `--no-spec` to generate the module, controller, and service (use `./node_modules/.bin/nest` if global `nest` is not on `PATH`).
2. Create a `dto/` directory inside the module with an empty `common.dto.ts` file (unless specific DTOs are requested).
3. Inject the generated service into the controller as `private readonly`.
4. Ignore any `unused` lint errors reported immediately after scaffolding an empty module.

- When ask to inject a dependency:

1. check and `imports` require modules.
2. inject the `@Injectable`.
3. ignore `unused` lint errors reported for that injection.

- When ask to make DB migration

1. Read changes in `prisma/schema.prisma` .
2. Run Migration. (ask for permission).
3. Run Client generate command.
4. git add and commit the `prisma/` only.
5. No need to produce plan.

## Verification

- Always run `pnpm run type:check`, `pnpm run lint`, and `pnpm run format:check` after writing or modifying code.
