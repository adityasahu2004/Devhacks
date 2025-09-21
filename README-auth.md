Auth sample (SQLite + Prisma)

Files added:
- prisma/schema.prisma
- .env.example
- lib/prisma.ts
- app/api/auth/register/route.ts
- app/api/auth/login/route.ts
- app/register/page.tsx
- app/login/page.tsx

Quick start (local)

1. Install dependencies:

```bash
pnpm add -D prisma
pnpm add @prisma/client bcryptjs
```

2. Copy `.env.example` to `.env` and (optionally) change the DATABASE_URL.

3. Run Prisma migrate to create SQLite DB and generate client:

```bash
npx prisma migrate dev --name init
npx prisma generate
```

4. Start dev server:

```bash
npm run dev
```

Notes / caveats
- This sample returns the user object on login/register for demonstration only. Do NOT expose passwords or return raw user objects in production.
- For production, add proper session handling (NextAuth, JWTs, or server sessions) and use salted+pepper secrets.
- You may prefer `bcrypt` native bindings; `bcryptjs` is pure JS and cross-platform.
