# AGENTS.md

pnpm workspace monorepo: `apps/api` (Hono on Cloudflare Workers, D1/SQLite + Drizzle), `apps/web` (React 19/Vite/MUI/react-query/Hono RPC), and `packages/*` (`client`, `container` DI, `result`, `zod-config`).

## Commands

- `pnpm dev` — runs API (`wrangler dev --env dev`, port 8787) and web (`vite`, port 5173, proxies `/api` to 8787).
- `pnpm typecheck` — builds API `.d.ts` declarations (`apps/api/dist`) first, then `tsc -b --noEmit`. Do not run `tsc -b apps/web` alone on a clean tree: web typechecks against `@finapp/api`'s generated declarations via `packages/client`.
- `pnpm lint`, `pnpm format:check`, `pnpm format` — type-aware ESLint (strictTypeChecked) and Prettier (double quotes, semicolons, trailing commas, printWidth 100). CI order: typecheck -> lint -> format:check -> test -> build.
- `pnpm test` — all workspace tests. Focused API test: `pnpm --dir apps/api test tests/budget/budget.routes.test.ts`. Package test: `pnpm --dir packages/result test`.
- `pnpm --dir apps/web build` — builds web (runs API declarations first).
- `pnpm --dir apps/api wrangler deploy --env prod --dry-run` — CI build check; expects `apps/web/dist` to exist.
- `pnpm --dir apps/api cf-typegen` — regenerate `worker-configuration.d.ts` after changing wrangler bindings (generated, tracked, prettier-ignored).

## Local database

- Local D1 lives in `apps/api/.wrangler/state`: `pnpm --dir apps/api db:reset:local` (deletes state + migrates), then `pnpm --dir apps/api db:seed:local seed-data.ignore.json`.
- Seed script requires a JSON path resolved from the invoking cwd (`INIT_CWD`); `seed-data.ignore.json` at repo root is gitignored.
- Local API dev requires the `DEV_USER` secret/binding (e.g. in `.dev.vars`), set to a key in `apps/api/src/dev-users.json` (`chase`, `hannah`, `test`, ...).
- Schema changes: edit `apps/api/src/db/schema.ts`, then `pnpm --dir apps/api db:generate`. Drizzle 1.0 rc writes `apps/api/drizzle/<timestamp>_<name>/migration.sql` + `snapshot.json`, which are committed (despite `apps/api/drizzle/` being prettier-ignored). Tests apply these migrations via Miniflare D1 and split on `--> statement-breakpoint`.
- Production deploys run `pnpm --dir apps/api db:migrate:prod` before `wrangler deploy --env prod`; web assets are served from `../web/dist` with `/api/*` worker-first and SPA fallback.

## Architecture and conventions

- API feature module layout: `apps/api/src/<feature>/<feature>.route(s).ts`, `.service.ts`, `.repository.ts`, `.types.ts`. Wire routes in `src/app.ts` (basePath `/api`, `authMiddleware` applies except `/health`) and register DI factories in `src/container.ts`. Inside handlers use `c.var.<service>()`; tests/DI rely on this container.
- Multi-tenant by group: domain tables include `group_id`; repositories are constructed with `groupId` and every query must scope by it.
- Expected domain failures are returned as `Result` values from `@finapp/result` (`ok`/`err`, `match`), not thrown. Routes map error variants to RFC 7807 `application/problem+json` via `problemResponse` and `PT` URNs in `src/core/problems.ts`. Use `appValidator("json" | "param", schema)` (`src/middleware/validator.ts`) for validation; shared schemas live in `src/core/schema.ts`.
- Entrypoints: `apps/api/src/index.ts` (prod, Cloudflare Access identity) and `index.dev.ts` (dev, `DevIdentityService`), both call `z.config(config)` from `@finapp/zod-config`; `app.ts` is the Hono app factory.
- API tests (`apps/api/tests`) default to a wrangler worker harness using env `prod` config with D1 migrations applied; `VITE_HARNESS_MODE=node` runs `index.ts` against Miniflare D1. Test utils provide `createAppHarness`, D1/in-memory data harnesses, and mock repositories; `setup.ts` clears D1 after each test. There are no web tests.
- Web: route/nav table in `src/routes.ts`; pages in `src/pages/<Feature>/`; API hooks and schemas in `src/lib/api/*` and `src/lib/schema/*` use Hono client types (`InferRequestType`/`InferResponseType`); forms use custom `src/lib/appForm.ts` (`useAppForm`, zodResolver + `ApiError` field mapping); grids use MUI DataGrid with server pagination (`paginationMode="server"`).
- `apps/api/dist` is gitignored declaration output consumed by web/client typechecking; never edit it. `worker-configuration.d.ts`, `*.tsbuildinfo`, lockfile, and `apps/api/drizzle/` are prettier-ignored.
