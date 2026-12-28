# Express API — conventions

This package is the **only** thing that talks to the database. Clients call these
endpoints; no client touches Firestore directly.

## Structure

- **Resource-based.** One folder per root resource under `src/routes/`. Every
  root Firestore collection is a root route (`/checks`, `/cars`, `/users`, …) —
  regardless of relations (checks/faults/incidents are root, not under `/cars`).
  Subcollections go under their parent (see Subcollections below).
- **Folders mirror the path.** Inside a resource folder, every further path
  segment is a subfolder (`/cars/options` → `cars/options/`). A path param is a
  bracketed folder (`/cars/:id` → `cars/[id]/`). Folders only ever mean a path
  segment.
- **No `index.ts`.** The router file is `<resource>.ts` (`cars/cars.ts`), mounted
  in `src/index.ts`; it wires every path under the resource, subfolders included.
- **Handler file = path segments + HTTP method**, starting at the resource:
  - `cars/cars.get.ts` → `GET /cars`; `cars/cars.post.ts` → `POST /cars`
  - `cars/options/cars.options.get.ts` → `GET /cars/options`
  - `cars/[id]/cars.id.patch.ts` → `PATCH /cars/:id`
  - The handler function is named after the file: `handleCarsGet`,
    `handleCarsOptionsGet`, `handleCarsIdPatch`.
- **Filename encodes scope:**
  - `cars.post.utils.ts` / `.model.ts` / `.const.ts` — beside its handler, used
    **only** by that handler.
  - `cars.utils.ts` / `.model.ts` / `.const.ts` — in the resource folder, shared
    **across** the resource's handlers.
- **Split logic, not single-use types or constants.** A `.utils.ts` is worth having
  even for one handler: it moves logic out so the main flow stays clear. A type or
  constant used by one file is declared in that file, so its definition is readable
  in place; a `.model.ts` or `.const.ts` is only for what 2+ files import (e.g.
  `checks.post.model.ts`, used by the handler and its utils).
- **Subcollections** go under their parent, in the URL and in the folders, and are
  owner-scoped: `/users/me/notifications`, not `/users/:id/notifications`. Files
  are named like any other path
  (`users/me/notifications/users.me.notifications.get.ts`,
  `users/me/notifications/[id]/users.me.notifications.id.patch.ts`) and the
  parent's router wires them (`users/users.ts`).
- **Shared code homes:** express-only → `src/utils`, `src/middlewares`;
  express + jobs → `shared/backend`; shared with React → `shared/globals`
  (request/response types in `shared/globals/requests`). Resource-local types →
  `<resource>.model.ts`; the global `Request`/`Response` types stay in
  `src/models.ts`.
- **Non-resource endpoints** (webhooks, health) are allowed as named top-level
  routers outside this convention (e.g. `wapp-webhook`).

## Paths & methods

| Action | Method | Path |
|---|---|---|
| list | GET | `/resource` |
| detail | GET | `/resource/:id` |
| create | POST | `/resource` |
| update | PATCH | `/resource/:id` |
| remove | DELETE | `/resource/:id` |
| current principal | GET | `/resource/me` |
| caller's own collection | GET | `/resource/mine` |

- **A query param narrows data, never permission.** `?role=mechanic` is fine
  (same callers, fewer rows). If *who may call it* differs, it is a **different
  path**, not a payload/role branch inside one handler.
- `/mine` only when a privileged all-list (`/resource`) also exists. If a
  resource is *only ever* self-scoped, its base path is self-scoped and there is
  no `/mine` (e.g. `/users/me/notifications`).
- **Literal before param:** register `/resource/me`, `/resource/mine`, and any
  other literal segment before `/resource/:id` (Express matches top-down; `:id`
  would otherwise swallow them).

## Authorization — two layers

- **Layer 1 — route (RBAC).** `authorization-middleware.ts` allow-lists by
  path + method + role. `admin` passes all; `mechanic` denied all;
  `driver`/`manager` explicit. **Add every new route here.** Unauthenticated
  routes go in `publicPaths`.
- **Layer 2 — object (ownership).** When a resource is addressed by `:id` and a
  role may only touch its own, load it in the handler and call
  `hasOwnership({ resource, user, ownerField })` (`src/utils/has-ownership.ts`);
  on `false` the handler responds 403.
  Keep it out of the middleware (it needs the resource's shape). This is also
  where future `tenant_id` scoping will live.
- **Owner identity always comes from `req.authorizedUser` (the token)** — never
  from the client body/query. `/me` and `/mine` derive the owner from the token.
- **Never grant self-access via `/resource/:id`.** A `:id` allow-list entry
  compiles to `^/resource/[^/]+$` and matches *any* id — use the literal `/me`
  or `/mine` entry instead. A `:id` entry is fine when the handler checks
  ownership (Layer 2), e.g. `GET /checks/:id`.

## Handlers

- Signature: `handleX(req: Request<Params, ResBody, ReqBody, ReqQuery>, res:
  Response<ResBody>)` from `src/models.ts`; `req.authorizedUser` is set by the
  middleware. `ReqQuery` describes a valid query; `Request` types every param as
  unvalidated, so check it before use.
- Path params are safe to use as Firestore doc IDs: `path-segments-middleware.ts`
  rejects any URL segment that decodes to contain `/` or is `.`/`..` (404), or
  can't be decoded (400), before routing. Don't re-check this in handlers.
- Validate at the top; on failure `res.status(400).json({ error, details? })`
  and return. Use `getFormValidationResult` for form-schema payloads.
- Success: `res.status(200).json(...)`. Throw for unexpected errors →
  `error-middleware.ts` returns a generic 500; set `shouldForwardToClient` on the
  error to surface its message.
- **Request/response types** live in `shared/globals/requests/requests.model.ts`
  and are mirrored in the dashboard's `api.config.ts`. The mobile app
  (`cool-cars-reports`) is a **separate repo** — keep its copies in sync by hand.
- **Data access goes through `shared/backend/firebase/utils`** (or the resource's
  own data function) — never inline raw Firestore in a handler. This keeps the
  future Postgres swap contained to the data layer.
- CORS: per-route `cors()` with a matching `.options(...)`; dashboard routes use
  `ALLOWED_ORIGIN`, driver (mobile) routes use open CORS.

## Lists

Paged lists return `{ data, nextCursor }`, where `nextCursor` is the last item's
`creationTimestamp` (opaque), echoed back as `?cursor=`; `null` when exhausted.
Describe the filters in a shared `FiltersSchema` (e.g. `checksFilters` in
`shared/globals/requests/requests.const.ts`) and map each one to Firestore in a
`QueryConfig`. A schema only Express uses, such as a mobile-only list, stays in the
handler file (see `users.me.notifications.get.ts`). Validate the query with
`getQueryValidationResult` and read the page with `getFirestoreDocsPage` (see
`checks.get.ts`). Non-paged lists return a bare array. `getFirestoreDocs` splits long
`in` filters itself to stay under Firestore's 30-disjunction limit.
