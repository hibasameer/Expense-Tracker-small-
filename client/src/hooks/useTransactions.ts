// Central data hook: owns the transaction list, the analytics aggregates,
// and the loading/error state. Components call its actions and re-render.
import { useCallback, useEffect, useState } from "react";
import { api } from "../api";
import type {
  CategorySlice,
  Filters,
  MonthlyPoint,
  Summary,
  Transaction,
  TransactionInput,
} from "../types";

export function useTransactions(filters: Filters) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [byCategory, setByCategory] = useState<CategorySlice[]>([]);
  const [monthly, setMonthly] = useState<MonthlyPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // The list depends on the active filters.
  const loadList = useCallback(async () => {
    const list = await api.listTransactions({
      category: filters.category,
      search: filters.search,
      from: filters.from,
      to: filters.to,
    });
    setTransactions(list);
  }, [filters.category, filters.search, filters.from, filters.to]);

  // Analytics always reflect ALL transactions, so they ignore filters.
  const loadAnalytics = useCallback(async () => {
    const [s, c, m] = await Promise.all([
      api.getSummary(),
      api.getByCategory(),
      api.getMonthly(),
    ]);
    setSummary(s);
    setByCategory(c);
    setMonthly(m);
  }, []);

  // Refetch the list whenever filters change.
  useEffect(() => {
    let active = true;
    setLoading(true);
    loadList()
      .catch((e) => active && setError((e as Error).message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [loadList]);

  // Load analytics once on mount.
  useEffect(() => {
    loadAnalytics().catch((e) => setError((e as Error).message));
  }, [loadAnalytics]);

  // After any mutation, refresh both the list and the analytics together.
  const refreshAll = useCallback(async () => {
    await Promise.all([loadList(), loadAnalytics()]);
  }, [loadList, loadAnalytics]);

  const addTransaction = useCallback(
    async (input: TransactionInput) => {
      setError(null);
      await api.createTransaction(input);
      await refreshAll();
    },
    [refreshAll]
  );

  const updateTransaction = useCallback(
    async (id: number, input: TransactionInput) => {
      setError(null);
      await api.updateTransaction(id, input);
      await refreshAll();
    },
    [refreshAll]
  );

  const deleteTransaction = useCallback(
    async (id: number) => {
      setError(null);
      await api.deleteTransaction(id);
      await refreshAll();
    },
    [refreshAll]
  );

  return {
    transactions,
    summary,
    byCategory,
    monthly,
    loading,
    error,
    setError,
    addTransaction,
    updateTransaction,
    deleteTransaction,
  };
}
