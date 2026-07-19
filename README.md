# Wardrobe API

Clothing items CRUD application. NestJS + TypeScript, with data stored in memory.

## Running it

Needs Node >= 24.

```bash
npm ci
npm run start:dev
```

API runs on http://localhost:3000 (or `PORT` if set).

```bash
npm test          # unit tests
npm run test:e2e  # endpoint tests
npm run check     # typecheck + lint + format
```

## Endpoints

| Method | Path       | Success                       | Errors                  |
| ------ | ---------- | ----------------------------- | ----------------------- |
| POST   | /items     | 201, created item + Location  | 400 validation          |
| GET    | /items     | 200, `{ data, count }`        |                         |
| GET    | /items/:id | 200, item                     | 400 bad uuid, 404       |
| PATCH  | /items/:id | 200, updated item             | 400, 404                |
| DELETE | /items/:id | 204                           | 400, 404                |


## Structure

Controller handles HTTP (routes, status codes, shapes), service holds the rules (404s, merge semantics), storage sits behind an abstract `ItemsRepository` with an in-memory Map implementation. Swapping in a real database is a new repository class plus the provider binding, adjusting for async operations.

## Decisions & Assumptions

### Input validation

- **Unknown body fields are a 400, not silently stripped:**
  Whitelist-and-strip is more common, but I went with loud over lenient.
- **`null` in a PATCH is rejected, not treated as "clear this field":**
  If the product needed clearable fields I'd allow `null` on a per-field basis
- **Required strings are trimmed before validation:**
  Whitespace-only values are rejected, stored values are normalised
- **`image_url` is validated as a URL:**
  http/https only, no embedded creds
- **`purchase_date` accepts `YYYY-MM-DD` or RFC3339 timestamps with an explicit timezone:**
  Rejects numbers (`0` would become 1970), ambiguous formats (`01/02/2024`), impossible dates (`2024-02-30`, which JS silently rolls into March) and timezone-less timestamps (server-timezone-dependent results). No future-date prevention added
- **`purchase_price` is any non-negative number:**
  Decimals allowed (`89.99` per the sample), currency implicit. With a database I'd store integer pence rather than floats

### Reading the brief

- **`user_id` is a trusted, opaque string from the request body:**
  Following the brief's sample
- **"List all items" is taken literally:**
  No pagination, filtering, or sorting; insertion order
- **Routes are unversioned:**
  The brief names `POST /items` etc, so I didn't prefix them. Starting a real API I'd version with Nest's `enableVersioning`
- **Every field is patchable, including `user_id`:**
  The brief doesn't restrict PATCH. With auth in place `user_id` would become immutable, otherwise it's an ownership nightmare :)

### Deliberately out of scope

- **Duplicate items are allowed, retries aren't handled:**
  Two identical items are legitimately two items (no natural key). Retry-duplication is a risk that could be solved with the standard `Idempotency-Key` header (same key replays the original response, keys cached in Redis with a TTL)
- **General-purpose REST API, not mobile focused:**
  If it were explicitly mobile-first there'd be more focus on features like `created_at`/`updated_at` + ETags (client caching and sync), pagination, idempotency keys on POST, and image URL variants/presigned upload rather than a single `image_url`

### Tooling

- **Strict TypeScript:**
  The app is written in strict mode with the `strict` tsconfig flag
- **Zod & class-validator:**
  Using class-validator for DTOs because it's what NestJS 11 integrates natively. The config `validate` hook is library-agnostic so Zod over Joi because NestJS 12 adds Standard Schema support in route decorators, making Zod first-class for DTOs in the future
