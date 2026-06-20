// ===================================================================
// Database layer — Node's built-in SQLite (node:sqlite).
//
// No native build step, no external driver: node:sqlite ships with
// Node 22.5+. We open one file-backed database, ensure the schema
// exists, and seed a few months of sample data the first time so the
// analytics charts have something to draw.
// ===================================================================
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { mkdirSync } from "node:fs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const dataDir = join(__dirname, "..", "data");
mkdirSync(dataDir, { recursive: true });

const dbPath = join(dataDir, "expense-tracker.db");
export const db = new DatabaseSync(dbPath);

// WAL gives better read/write concurrency for a small server like this.
db.exec("PRAGMA journal_mode = WAL;");

db.exec(`
  CREATE TABLE IF NOT EXISTS transactions (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    description TEXT    NOT NULL,
    amount      REAL    NOT NULL,             -- positive = income, negative = expense
    category    TEXT    NOT NULL DEFAULT 'General',
    date        TEXT    NOT NULL,             -- ISO date (YYYY-MM-DD) of the transaction
    created_at  TEXT    NOT NULL DEFAULT (datetime('now'))
  );
`);
db.exec("CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions(date);");
db.exec("CREATE INDEX IF NOT EXISTS idx_transactions_category ON transactions(category);");

// The fixed set of categories the UI offers, exported so routes can validate.
export const CATEGORIES = [
  "General",
  "Food",
  "Transport",
  "Bills",
  "Salary",
  "Fun",
];

// ---- Seeding ------------------------------------------------------
// Format a Date's LOCAL year/month/day as YYYY-MM-DD. Using local parts
// (not toISOString, which is UTC) keeps day-1 dates from slipping into
// the previous month in timezones ahead of UTC.
function localISO(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

// Build a YYYY-MM-DD string for `monthsAgo` months back, on `day`.
function isoDate(monthsAgo, day) {
  const now = new Date();
  return localISO(new Date(now.getFullYear(), now.getMonth() - monthsAgo, day));
}

function seedIfEmpty() {
  const { count } = db.prepare("SELECT COUNT(*) AS count FROM transactions").get();
  if (count > 0) return;

  // Recurring salary plus a spread of expenses across the last 3 months.
  const sample = [];
  for (let m = 2; m >= 0; m--) {
    sample.push(["Monthly paycheck", 3200, "Salary", isoDate(m, 1)]);
    sample.push(["Rent", -1200, "Bills", isoDate(m, 3)]);
    sample.push(["Electricity & internet", -140, "Bills", isoDate(m, 5)]);
    sample.push(["Groceries", -260 - m * 15, "Food", isoDate(m, 8)]);
    sample.push(["Restaurants & coffee", -95 - m * 10, "Food", isoDate(m, 14)]);
    sample.push(["Gas / transit pass", -120, "Transport", isoDate(m, 11)]);
    sample.push(["Streaming & games", -45, "Fun", isoDate(m, 17)]);
  }
  // A couple of one-off recent items.
  sample.push(["Concert tickets", -180, "Fun", isoDate(0, 18)]);
  sample.push(["Freelance project", 600, "Salary", isoDate(0, 19)]);

  const insert = db.prepare(
    "INSERT INTO transactions (description, amount, category, date) VALUES (?, ?, ?, ?)"
  );
  for (const row of sample) insert.run(...row);
  console.log(`[db] seeded ${sample.length} sample transactions`);
}

seedIfEmpty();
