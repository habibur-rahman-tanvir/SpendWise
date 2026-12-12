# SpendWise

**Track your money. Understand your habits. Take control.**

SpendWise is a personal expense and income tracker built as a single Next.js application. It records transactions in a user-owned MongoDB database, organizes activity by category, tracks monthly budgets, and builds reports from actual records. It does not connect to banks, process payments, or transfer money.

## Features

- Email and password registration and login using Auth.js credentials, JWT sessions, and bcrypt password hashing.
- Private dashboard with all-time balance, month-specific totals, savings rate, category spending, trends, recent activity, and budget progress.
- Add, edit, delete, search, filter, sort, and paginate income and expense transactions.
- Personal income and expense categories, with reference checks before category deletion.
- Overall and category monthly budgets with live status thresholds.
- Monthly and date-range reports with CSV download.
- Profile, timezone, date format, currency, theme, and password settings.
- Responsive interface, light and dark themes, and mobile navigation.

## Technology

- Next.js 16 App Router, React, TypeScript (strict), Server Components, Server Actions, and Route Handlers.
- MongoDB and Mongoose.
- Auth.js Credentials Provider with JWT session strategy.
- Tailwind CSS v4 and shadcn/ui component conventions.
- React Hook Form, Zod, Recharts, date-fns, next-themes, Sonner, and Lucide.

## Requirements

- Node.js 20.19+ (Node.js 22 LTS recommended).
- pnpm 10 or newer.
- MongoDB Community Server or a MongoDB Atlas cluster.

## Install and run

```bash
pnpm install
Copy-Item .env.example .env.local
pnpm dev
```

Open <http://localhost:3000>.

On Windows, if PowerShell blocks the `pnpm.ps1` shim, use `pnpm.cmd` for the same commands (for example, `pnpm.cmd install`).

## Environment configuration

Set these values in `.env.local`. Do not commit `.env.local` or real secrets.

| Variable | Description |
| --- | --- |
| `MONGODB_URI` | MongoDB connection string for the SpendWise database. |
| `AUTH_SECRET` | Random secret used by Auth.js to protect JWT sessions. |
| `AUTH_URL` | Application origin, usually `http://localhost:3000` locally. |

Generate a secret with `node -e "console.log(require('node:crypto').randomBytes(32).toString('base64'))"`.

## MongoDB setup

### Local MongoDB

Install and start MongoDB Community Server, then use this local URI:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/spendwise
```

Using `127.0.0.1` avoids a common IPv6 `localhost` resolution mismatch. MongoDB creates the database and collections when the application first writes data.

### MongoDB Atlas

1. Create a cluster and a database user in Atlas.
2. Add your development IP address under Network Access.
3. Choose **Connect → Drivers**, copy the Node.js URI, and replace the password and database name.
4. Store the URI in `.env.local`; do not put it in client-side variables such as `NEXT_PUBLIC_*`.

## Authentication

Registration creates an account with the default category set. Passwords are hashed with bcrypt before storage. Auth.js stores the session in a protected HTTP-only cookie and uses JWT sessions. Email verification and password recovery are not implemented; the application does not claim to provide them.

## Demo seed data

Demo data is opt-in. After configuring MongoDB and the auth secret, run:

```bash
pnpm seed
```

This safely creates or reuses the demo account and adds fictional sample transactions and budgets once. Demo credentials:

- Email: `demo@spendwise.local`
- Password: `Demo1234!`

Do not use these demo credentials for a real account. The seed script only writes to this dedicated demo account; normal registration does not create sample financial records.

## Development and production commands

```bash
pnpm dev        # local development
pnpm lint       # ESLint
pnpm typecheck  # strict TypeScript check
pnpm test       # money, budget, and timezone calculation checks
pnpm build      # production build
pnpm start      # run the production build
pnpm seed       # optional demo account and sample records
```

## Application structure

```text
src/
  actions/       Authenticated Server Actions for transactions, budgets, categories, and profile
  app/           Public pages, protected dashboard routes, Auth.js, and CSV Route Handler
  components/    Shared UI, dashboard, transaction forms, reports, settings, and charts
  config/        Default categories
  lib/           Database, auth, server authorization, data access, validation, and utilities
  models/        Mongoose User, Category, Transaction, and Budget schemas
  types/         Auth.js session type extension
scripts/         Optional idempotent demo seed script
```

## Data model and financial amounts

- **User:** email, bcrypt password hash, display name, currency, timezone, date format, and theme preference.
- **Category:** user-owned income or expense category with color and icon metadata.
- **Transaction:** user-owned positive amount, type, category, date, payment method, and notes.
- **Budget:** user-owned monthly overall or category scope, with a unique scope key per month.

Transaction and budget values are stored as integer minor currency units (`1234` means `12.34`). This keeps sums, savings, and budget progress exact for the supported two-decimal currencies. MongoDB aggregation pipelines calculate summaries and reports; transaction pages use pagination rather than loading full histories.

## Security notes

- Every dashboard data read and mutation derives the user ID from the Auth.js session.
- Server Actions validate their inputs and independently verify ownership.
- A transaction category must belong to the same user and match its type.
- Category deletion is blocked while transactions reference it.
- Currency can only change before the first transaction; historical values are never converted.
- The CSV Route Handler verifies the session, scopes its query to that user, escapes CSV cells, neutralizes spreadsheet formulas, and sends no-store headers.
- Passwords and JWT internals are never passed into client components.

## Current limitations

- No bank integrations, money transfers, payment processing, email verification, or password recovery.
- Currency conversion is not performed.
- Dashboard and reporting labels are currently presented in English.
