import { useState } from "react";
import { formatCurrency } from "../../api";
import type { CategorySlice, MonthlyPoint } from "../../types";
import { CategoryPie } from "./CategoryPie";
import { MonthlyTrend } from "./MonthlyTrend";

interface Props {
  byCategory: CategorySlice[];
  monthly: MonthlyPoint[];
}

// Analytics panel: a tabbed card holding the two charts plus a couple of
// quick at-a-glance stats derived from the same data.
export function Analytics({ byCategory, monthly }: Props) {
  const [tab, setTab] = useState<"category" | "trend">("category");

  const totalSpent = byCategory.reduce((sum, c) => sum + c.total, 0);
  const topCategory = byCategory[0];
  const avgMonthlySpend =
    monthly.length > 0
      ? monthly.reduce((sum, m) => sum + m.expense, 0) / monthly.length
      : 0;

  return (
    <section className="card analytics">
      <div className="card-head">
        <h2>Analytics</h2>
        <div className="tabs" role="tablist">
          <button
            role="tab"
            aria-selected={tab === "category"}
            className={tab === "category" ? "active" : ""}
            onClick={() => setTab("category")}
          >
            By category
          </button>
          <button
            role="tab"
            aria-selected={tab === "trend"}
            className={tab === "trend" ? "active" : ""}
            onClick={() => setTab("trend")}
          >
            Monthly trend
          </button>
        </div>
      </div>

      {tab === "category" ? (
        <CategoryPie data={byCategory} />
      ) : (
        <MonthlyTrend data={monthly} />
      )}

      <div className="stats">
        <div className="stat">
          <span className="stat-label">Total spent</span>
          <span className="stat-value">{formatCurrency(totalSpent)}</span>
        </div>
        <div className="stat">
          <span className="stat-label">Top category</span>
          <span className="stat-value">
            {topCategory ? topCategory.category : "—"}
          </span>
        </div>
        <div className="stat">
          <span className="stat-label">Avg / month</span>
          <span className="stat-value">{formatCurrency(avgMonthlySpend)}</span>
        </div>
      </div>
    </section>
  );
}
