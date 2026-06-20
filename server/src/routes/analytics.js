// ===================================================================
// /api/analytics — aggregations the front-end charts consume.
//
// All aggregation happens in SQL so the client just renders numbers.
// ===================================================================
import { Router } from "express";
import { db } from "../db.js";

export const analyticsRouter = Router();

// ---- Headline totals ----------------------------------------------
// GET /api/analytics/summary -> { balance, income, expense, count }
analyticsRouter.get("/summary", (_req, res) => {
  const row = db
    .prepare(
      `SELECT
         COALESCE(SUM(amount), 0)                              AS balance,
         COALESCE(SUM(CASE WHEN amount > 0 THEN amount END), 0) AS income,
         COALESCE(SUM(CASE WHEN amount < 0 THEN amount END), 0) AS expense,
         COUNT(*)                                              AS count
       FROM transactions`
    )
    .get();
  res.json(row);
});

// ---- Spending by category (for the breakdown chart) ---------------
// Expenses only, returned as positive magnitudes, biggest first.
// GET /api/analytics/by-category -> [{ category, total }]
analyticsRouter.get("/by-category", (_req, res) => {
  const rows = db
    .prepare(
      `SELECT category, ABS(SUM(amount)) AS total
       FROM transactions
       WHERE amount < 0
       GROUP BY category
       ORDER BY total DESC`
    )
    .all();
  res.json(rows);
});

// ---- Income vs expense per month (for the trend chart) ------------
// GET /api/analytics/monthly -> [{ month, income, expense, net }]
// `month` is "YYYY-MM"; expense is returned as a positive magnitude.
analyticsRouter.get("/monthly", (_req, res) => {
  const rows = db
    .prepare(
      `SELECT
         substr(date, 1, 7)                                       AS month,
         COALESCE(SUM(CASE WHEN amount > 0 THEN amount END), 0)    AS income,
         COALESCE(ABS(SUM(CASE WHEN amount < 0 THEN amount END)), 0) AS expense,
         COALESCE(SUM(amount), 0)                                  AS net
       FROM transactions
       GROUP BY month
       ORDER BY month ASC`
    )
    .all();
  res.json(rows);
});
