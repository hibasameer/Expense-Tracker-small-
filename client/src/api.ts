// Thin typed wrapper around fetch for our REST API. Every call goes to a
// relative /api path, which Vite proxies to the Express server in dev.
import type {
  CategorySlice,
  MonthlyPoint,
  Summary,
  Transaction,
  TransactionInput,
} from "./types";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`/api${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  if (!res.ok) {
    // Surface the server's error message when it sends one.
    let message = `Request failed (${res.status})`;
    try {
      const body = await res.json();
      if (body?.error) message = body.error;
    } catch {
      /* response had no JSON body */
    }
    throw new Error(message);
  }

  // 204 No Content (e.g. delete) has no body to parse.
  return res.status === 204 ? (undefined as T) : ((await res.json()) as T);
}

// Build a ?query string from defined, non-empty filter values.
function toQuery(params: Record<string, string | undefined>): string {
  const entries = Object.entries(params).filter(
    ([, v]) => v !== undefined && v !== "" && v !== "All"
  );
  return entries.length
    ? `?${new URLSearchParams(entries as [string, string][]).toString()}`
    : "";
}

export const api = {
  listTransactions: (params: Record<string, string | undefined> = {}) =>
    request<Transaction[]>(`/transactions${toQuery(params)}`),

  createTransaction: (input: TransactionInput) =>
    request<Transaction>("/transactions", {
      method: "POST",
      body: JSON.stringify(input),
    }),

  updateTransaction: (id: number, input: TransactionInput) =>
    request<Transaction>(`/transactions/${id}`, {
      method: "PUT",
      body: JSON.stringify(input),
    }),

  deleteTransaction: (id: number) =>
    request<void>(`/transactions/${id}`, { method: "DELETE" }),

  getSummary: () => request<Summary>("/analytics/summary"),
  getByCategory: () => request<CategorySlice[]>("/analytics/by-category"),
  getMonthly: () => request<MonthlyPoint[]>("/analytics/monthly"),
};

// Small shared formatter used across the UI.
export const formatCurrency = (value: number) =>
  value.toLocaleString("en-US", { style: "currency", currency: "USD" });
