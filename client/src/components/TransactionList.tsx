import { formatCurrency } from "../api";
import type { Transaction } from "../types";

interface Props {
  transactions: Transaction[];
  loading: boolean;
  onEdit: (t: Transaction) => void;
  onDelete: (id: number) => void;
}

// Friendly short date like "Jun 18".
function shortDate(iso: string) {
  const d = new Date(`${iso}T00:00:00`);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function TransactionList({
  transactions,
  loading,
  onEdit,
  onDelete,
}: Props) {
  if (loading && transactions.length === 0) {
    return <p className="muted center">Loading…</p>;
  }

  if (transactions.length === 0) {
    return <p className="muted center">No transactions match. Add one above! 👆</p>;
  }

  return (
    <ul className="list">
      {transactions.map((t) => {
        const isIncome = t.amount > 0;
        return (
          <li key={t.id} className={`item ${isIncome ? "income" : "expense"}`}>
            <div className="item-info">
              <span className="item-desc">{t.description}</span>
              <span className="item-meta">
                {t.category} · {shortDate(t.date)}
              </span>
            </div>
            <div className="item-right">
              <span className="item-amount">{formatCurrency(t.amount)}</span>
              <div className="item-actions">
                <button
                  className="icon-btn"
                  aria-label="Edit"
                  title="Edit"
                  onClick={() => onEdit(t)}
                >
                  ✎
                </button>
                <button
                  className="icon-btn delete"
                  aria-label="Delete"
                  title="Delete"
                  onClick={() => onDelete(t.id)}
                >
                  ×
                </button>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
