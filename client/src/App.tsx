import { useState } from "react";
import { useTransactions } from "./hooks/useTransactions";
import { Summary } from "./components/Summary";
import { TransactionForm } from "./components/TransactionForm";
import { TransactionList } from "./components/TransactionList";
import { Filters } from "./components/Filters";
import { Analytics } from "./components/charts/Analytics";
import type { Filters as FiltersState, Transaction, TransactionInput } from "./types";

const NO_FILTERS: FiltersState = {
  category: "All",
  search: "",
  from: "",
  to: "",
};

export default function App() {
  const [filters, setFilters] = useState<FiltersState>(NO_FILTERS);
  const [editing, setEditing] = useState<Transaction | null>(null);

  const {
    transactions,
    summary,
    byCategory,
    monthly,
    loading,
    error,
    addTransaction,
    updateTransaction,
    deleteTransaction,
  } = useTransactions(filters);

  async function handleSubmit(input: TransactionInput) {
    if (editing) {
      await updateTransaction(editing.id, input);
      setEditing(null);
    } else {
      await addTransaction(input);
    }
  }

  return (
    <div className="page">
      <header className="page-head">
        <h1>💰 Expense Tracker</h1>
        <p className="subtitle">Full-stack · Express + SQLite · React + Recharts</p>
      </header>

      {error && <div className="banner error">{error}</div>}

      <div className="layout">
        {/* Left column: numbers, charts, history */}
        <main className="col-main">
          <Summary summary={summary} />
          <Analytics byCategory={byCategory} monthly={monthly} />

          <section className="card history">
            <div className="card-head">
              <h2>History</h2>
              <span className="muted small">
                {transactions.length} shown
              </span>
            </div>
            <Filters filters={filters} onChange={setFilters} />
            <TransactionList
              transactions={transactions}
              loading={loading}
              onEdit={(t) => {
                setEditing(t);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              onDelete={deleteTransaction}
            />
          </section>
        </main>

        {/* Right column: the add/edit form (sticky on wide screens) */}
        <aside className="col-side">
          <TransactionForm
            editing={editing}
            onSubmit={handleSubmit}
            onCancelEdit={() => setEditing(null)}
          />
        </aside>
      </div>
    </div>
  );
}
