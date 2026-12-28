# Cool Cars Garage

Fleet management for councils: a dashboard (React), an API (Express) and scheduled
jobs, on Firebase Auth + Firestore. The driver mobile app (`cool-cars-reports`) is a
separate repo.

## Structure

npm workspaces monorepo. The root `package-lock.json` is the only lockfile.

- `packages/react`: dashboard (Vite). Imports shared code via `@/globals/*`.
- `packages/express`: API. Imports `@/backend/*` and `@/globals/*`.
- `packages/jobs`: scheduled scripts in `src/scripts`. Imports `@/backend/*` and `@/globals/*`.
- `packages/shared`: code used by two or more packages.
  - `globals/`: React + backend. Grouped by domain: `firestore/`, `forms/`,
    `requests/` (request/response types), `dataLists/`, `utils/`.
  - `backend/`: Express + Jobs only (Firebase Admin setup and data helpers,
    DVLA/MOT/WhatsApp clients). React never imports from it.
  - `styles/theme.css`: React app + Express PDF export.

### Where code lives

- Type, constant or util used by 2+ packages → `packages/shared`:
  React + a backend package → `shared/globals`; Express + Jobs only → `shared/backend`.
- Used by one package → stays in that package. Used by one file → stays in that file.
- When a second package needs something that lives in one package, move it to
  `packages/shared` in that same change and update every import. Never copy it or
  import it from another package. Don't move it in advance.
- Before adding anything, look for an existing mechanism (in every package and in
  `shared`) and extend it instead of building a parallel one.

## Coding rules

- A function with 2+ parameters takes one object parameter.
- A function's parameter type is a named type declared directly above the
  function, with one blank line between:

      type GetUserDocDataProps = { ... }

      export const getUserDocData = async ({ ... }: GetUserDocDataProps) => { ... }

- No useless comments. Add one ONLY when the code can't explain itself.
- Prefer flat `if` blocks and early returns over nesting.
- No nested ternaries, in values or in conditional types. Split them into named
  helper types, a keyed lookup, or early returns.
- Keep types as tight as possible, especially in shared flows (form schemas,
  request/response types, generic helpers used across packages): derive types
  from their source (schema, collection, response) instead of widening to
  `string`, `unknown` or loosely typed callbacks. A change must never loosen
  existing typing; if a refactor would, raise it before coding.
- No casts on guessed shapes; verify against docs or existing working usage.
  Contracts we own (shared request/response types) are trusted on both sides:
  no runtime validation of our own API responses.
- Plain `try/catch`, not `.catch(callback)`.
- No helper for a one-off (reading one env var, catching one throw).
- No wrapper that only composes a few existing functions, even when two places repeat
  the same calls. Those functions already hide their own logic, so call them directly
  in the main flow (`getTimestampDayTimeRange` + `getFirestoreDocs`, not a
  `getCheckSubmittedToday` around them).
- Value → config mapping: a keyed lookup object (`Record<Union, Config>`), not a
  function with branches.
- Validate client payloads with the shared form schemas (strict equality), then
  trust them; don't re-derive values server-side.
- Shape errors where they happen so the client gets a meaningful message; don't
  make them generic in middleware.
- Pull repeated indexed lookups (`arr[i]`) into a const; destructure callback params.
- Export only what another file imports. Don't add `export` in advance: a type used
  only in its own file (e.g. `CarOption`, used only by `GetCarsOptionsResponse`)
  stays unexported.
- Imports go from most external to most internal, one blank line between groups:
  1. third-party packages (`react`, `express`, `firebase/*`)
  2. shared packages (`@/globals/*`, `@/backend/*`)
  3. the package's own shared code (`@/utils`, `@/models`, `@/components`, …)
  4. adjacent files (`./`, `../`)

## Workflow

- Explain the problem and the proposed change before coding; wait for approval.
- One verified batch at a time.
- Never commit or push; suggest a commit message instead.
- Before reporting done, run for each touched package:
  - express: `npx tsc --noEmit` and `npx eslint <files>`
  - react: `npx tsc -b` and `npx eslint <files>`
  - all: `npx prettier --check --end-of-line auto <files>` (files are CRLF)

## Package rules

@packages/express/CLAUDE.md
