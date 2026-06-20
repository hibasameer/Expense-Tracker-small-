# 💰 Expense Tracker (Full-Stack)

A full-stack personal expense tracker with a REST API, a SQLite database, and a
React + TypeScript front end featuring **charts & analytics**.

> Upgraded from the original single-file vanilla-JS app (preserved in
> [`legacy/`](legacy/)) into a proper client/server project.

## Stack

| Layer    | Tech                                                              |
| -------- | ---------------------------------------------------------------- |
| Backend  | Node.js + **Express**, **`node:sqlite`** (built-in, no native build) |
| Frontend | **Vite** + **React** + **TypeScript**                            |
| Charts   | **Recharts** (category donut + monthly income/expense trend)     |
| Data     | SQLite file at `server/data/expense-tracker.db` (auto-seeded)    |

## Prerequisites

- **Node.js 22.5+** (uses the built-in `node:sqlite` module — verified on Node 24).

## Quick start

```bash
# 1. Install everything (root tooling, server, client)
npm install
npm run install:all

# 2. Run the API + the web app together
npm run dev
```

Then open **http://localhost:5173**. The API runs on **http://localhost:3001**
and Vite proxies `/api` to it, so there's no CORS setup to worry about.

On first run the database is created and seeded with ~3 months of sample
transactions so the charts have something to show. Delete
`server/data/expense-tracker.db*` to start from an empty slate.

### Run the halves separately

```bash
npm run dev:server   # API only, on :3001
npm run dev:client   # web app only, on :5173
```

### Production build

```bash
npm run build        # type-checks and builds the client into client/dist
npm start            # runs the API server
```

## Features

- **Add / edit / delete** transactions with an income/expense toggle, category, and date.
- **Live summary** — balance, total income, total expense.
- **Analytics (charts):**
  - **By category** — donut chart of where the money goes.
  - **Monthly trend** — grouped bar chart of income vs. expense per month.
  - Quick stats: total spent, top category, average spend per month.
- **History** with search, category filter, and a date range.
- **Persistent storage** in SQLite — survives restarts, unlike the old `localStorage` version.

## Project structure

```
expense-tracker/
├── package.json            # root scripts (concurrently runs both halves)
├── server/                 # Express + node:sqlite REST API
│   ├── src/
│   │   ├── index.js        # app entry, middleware, route mounting
│   │   ├── db.js           # SQLite connection, schema, seeding
│   │   └── routes/
│   │       ├── transactions.js   # CRUD + filtering
│   │       └── analytics.js      # summary / by-category / monthly
│   └── data/               # SQLite file lives here (gitignored)
├── client/                 # Vite + React + TS front end
│   └── src/
│       ├── api.ts          # typed fetch wrapper
│       ├── types.ts        # shared data model
│       ├── hooks/useTransactions.ts
│       └── components/     # Summary, TransactionForm, TransactionList,
│           └── charts/     # Filters, Analytics, CategoryPie, MonthlyTrend
└── legacy/                 # the original single-file app, kept for reference
```

## API reference

Base URL: `http://localhost:3001`

| Method   | Endpoint                       | Description                                   |
| -------- | ------------------------------ | --------------------------------------------- |
| `GET`    | `/api/health`                  | Health check.                                 |
| `GET`    | `/api/categories`              | List of valid categories.                     |
| `GET`    | `/api/transactions`            | List transactions. Filters: `category`, `from`, `to`, `search`. |
| `GET`    | `/api/transactions/:id`        | Get one transaction.                          |
| `POST`   | `/api/transactions`            | Create. Body: `{ description, amount, category, date }`. |
| `PUT`    | `/api/transactions/:id`        | Update (partial body allowed).                |
| `DELETE` | `/api/transactions/:id`        | Delete.                                       |
| `GET`    | `/api/analytics/summary`       | `{ balance, income, expense, count }`.        |
| `GET`    | `/api/analytics/by-category`   | Expense totals per category.                  |
| `GET`    | `/api/analytics/monthly`       | Income/expense/net per month.                 |

**Amount convention:** positive = income, negative = expense.
