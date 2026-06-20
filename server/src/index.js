// ===================================================================
// Server entry point — Express REST API for the expense tracker.
// ===================================================================
import express from "express";
import cors from "cors";
import { CATEGORIES } from "./db.js";
import { transactionsRouter } from "./routes/transactions.js";
import { analyticsRouter } from "./routes/analytics.js";

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Tiny request logger so you can watch the API work during development.
app.use((req, _res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

// Health check + the category list the UI uses to build its dropdowns.
app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
app.get("/api/categories", (_req, res) => res.json(CATEGORIES));

app.use("/api/transactions", transactionsRouter);
app.use("/api/analytics", analyticsRouter);

// Fallback 404 for unknown API routes.
app.use("/api", (_req, res) => res.status(404).json({ error: "Not found." }));

// Last-resort error handler so a thrown error becomes JSON, not a crash.
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error." });
});

app.listen(PORT, () => {
  console.log(`[server] API listening on http://localhost:${PORT}`);
});
