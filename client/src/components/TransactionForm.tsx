import { useEffect, useState } from "react";
import type { Category, Transaction, TransactionInput } from "../types";

const CATEGORIES: Category[] = [
  "General",
  "Food",
  "Transport",
  "Bills",
  "Salary",
  "Fun",
];

// Local YYYY-MM-DD (not UTC) so the default date matches the user's day.
function today() {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

interface Props {
  // When set, the form edits this transaction instead of creating one.
  editing: Transaction | null;
  onSubmit: (input: TransactionInput) => Promise<void>;
  onCancelEdit: () => void;
}

// Add / edit form. Rather than asking the user to type negative numbers,
// it offers an income/expense toggle and stores a positive amount, then
// applies the sign on submit.
export function TransactionForm({ editing, onSubmit, onCancelEdit }: Props) {
  const [description, setDescription] = useState("");
  const [type, setType] = useState<"income" | "expense">("expense");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<Category>("General");
  const [date, setDate] = useState(today());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Populate the fields when we switch into edit mode (or reset on exit).
  useEffect(() => {
    if (editing) {
      setDescription(editing.description);
      setType(editing.amount < 0 ? "expense" : "income");
      setAmount(String(Math.abs(editing.amount)));
      setCategory(editing.category);
      setDate(editing.date);
    } else {
      setDescription("");
      setType("expense");
      setAmount("");
      setCategory("General");
      setDate(today());
    }
    setError(null);
  }, [editing]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const magnitude = Math.abs(parseFloat(amount));
    if (!description.trim() || !Number.isFinite(magnitude) || magnitude === 0) {
      setError("Enter a description and a non-zero amount.");
      return;
    }

    setBusy(true);
    setError(null);
    try {
      await onSubmit({
        description: description.trim(),
        amount: type === "expense" ? -magnitude : magnitude,
        category,
        date,
      });
      if (!editing) {
        // Reset for the next quick entry.
        setDescription("");
        setAmount("");
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="card form-card">
      <div className="card-head">
        <h2>{editing ? "Edit transaction" : "Add transaction"}</h2>
        {editing && (
          <button type="button" className="link" onClick={onCancelEdit}>
            Cancel
          </button>
        )}
      </div>

      <form className="form" onSubmit={handleSubmit}>
        <label htmlFor="description">Description</label>
        <input
          id="description"
          type="text"
          placeholder="e.g. Groceries, Paycheck"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <div className="type-toggle" role="group" aria-label="Transaction type">
          <button
            type="button"
            className={type === "expense" ? "active expense" : ""}
            onClick={() => setType("expense")}
          >
            Expense
          </button>
          <button
            type="button"
            className={type === "income" ? "active income" : ""}
            onClick={() => setType("income")}
          >
            Income
          </button>
        </div>

        <div className="form-row">
          <div className="form-col">
            <label htmlFor="amount">Amount</label>
            <input
              id="amount"
              type="number"
              min="0"
              step="0.01"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </div>
          <div className="form-col">
            <label htmlFor="date">Date</label>
            <input
              id="date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
        </div>

        <label htmlFor="category">Category</label>
        <select
          id="category"
          value={category}
          onChange={(e) => setCategory(e.target.value as Category)}
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        {error && <p className="form-error">{error}</p>}

        <button type="submit" className="primary" disabled={busy}>
          {busy ? "Saving…" : editing ? "Save changes" : "Add transaction"}
        </button>
      </form>
    </section>
  );
}
