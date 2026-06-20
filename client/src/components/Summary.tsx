import { formatCurrency } from "../api";
import type { Summary as SummaryData } from "../types";

// The headline card: balance on top, income/expense split below.
export function Summary({ summary }: { summary: SummaryData | null }) {
  const balance = summary?.balance ?? 0;
  const income = summary?.income ?? 0;
  const expense = summary?.expense ?? 0;

  return (
    <section className="card summary">
      <div className="summary-balance">
        <span className="label">Balance</span>
        <span className={`amount ${balance < 0 ? "negative" : ""}`}>
          {formatCurrency(balance)}
        </span>
      </div>
      <div className="summary-split">
        <div className="summary-item income">
          <span className="label">Income</span>
          <span className="amount">{formatCurrency(income)}</span>
        </div>
        <div className="summary-item expense">
          <span className="label">Expense</span>
          <span className="amount">{formatCurrency(expense)}</span>
        </div>
      </div>
    </section>
  );
}
