// ===================================================================
// /api/transactions — full CRUD over the transactions table.
// ===================================================================
import { Router } from "express";
import { db, CATEGORIES } from "../db.js";

export const transactionsRouter = Router();

// Today's date as local YYYY-MM-DD (not UTC), used when a client omits one.
function localToday() {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

// ---- Validation ---------------------------------------------------
// Returns a cleaned record, or throws an Error with a helpful message.
function validate(body) {
  const description = String(body.description ?? "").trim();
  const amount = Number(body.amount);
  const category = String(body.category ?? "General");
  // Default the date to today (server local) when the client omits it.
  const date = String(body.date ?? localToday());

  if (!description) throw new Error("Description is required.");
  if (!Number.isFinite(amount) || amount === 0)
    throw new Error("Amount must be a non-zero number.");
  if (!CATEGORIES.includes(category))
    throw new Error(`Category must be one of: ${CATEGORIES.join(", ")}.`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date))
    throw new Error("Date must be in YYYY-MM-DD format.");

  return { description, amount, category, date };
}

// ---- List (with optional filters) ---------------------------------
// GET /api/transactions?category=&from=&to=&search=
transactionsRouter.get("/", (req, res) => {
  const { category, from, to, search } = req.query;
  const where = [];
  const params = {};

  if (category && category !== "All") {
    where.push("category = $category");
    params.category = String(category);
  }
  if (from) {
    where.push("date >= $from");
    params.from = String(from);
  }
  if (to) {
    where.push("date <= $to");
    params.to = String(to);
  }
  if (search) {
    where.push("LOWER(description) LIKE $search");
    params.search = `%${String(search).toLowerCase()}%`;
  }

  const sql =
    "SELECT * FROM transactions" +
    (where.length ? ` WHERE ${where.join(" AND ")}` : "") +
    " ORDER BY date DESC, id DESC";

  res.json(db.prepare(sql).all(params));
});

// ---- Read one -----------------------------------------------------
transactionsRouter.get("/:id", (req, res) => {
  const row = db
    .prepare("SELECT * FROM transactions WHERE id = ?")
    .get(Number(req.params.id));
  if (!row) return res.status(404).json({ error: "Transaction not found." });
  res.json(row);
});

// ---- Create -------------------------------------------------------
transactionsRouter.post("/", (req, res) => {
  let data;
  try {
    data = validate(req.body);
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
  const result = db
    .prepare(
      "INSERT INTO transactions (description, amount, category, date) VALUES (?, ?, ?, ?)"
    )
    .run(data.description, data.amount, data.category, data.date);
  const created = db
    .prepare("SELECT * FROM transactions WHERE id = ?")
    .get(result.lastInsertRowid);
  res.status(201).json(created);
});

// ---- Update -------------------------------------------------------
transactionsRouter.put("/:id", (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare("SELECT * FROM transactions WHERE id = ?").get(id);
  if (!existing) return res.status(404).json({ error: "Transaction not found." });

  let data;
  try {
    data = validate({ ...existing, ...req.body });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
  db.prepare(
    "UPDATE transactions SET description = ?, amount = ?, category = ?, date = ? WHERE id = ?"
  ).run(data.description, data.amount, data.category, data.date, id);
  res.json(db.prepare("SELECT * FROM transactions WHERE id = ?").get(id));
});

// ---- Delete -------------------------------------------------------
transactionsRouter.delete("/:id", (req, res) => {
  const result = db
    .prepare("DELETE FROM transactions WHERE id = ?")
    .run(Number(req.params.id));
  if (result.changes === 0)
    return res.status(404).json({ error: "Transaction not found." });
  res.status(204).end();
});
