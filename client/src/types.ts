// Shapes returned by the REST API. Kept in one place so components and
// the API client agree on the data model.

export type Category =
  | "General"
  | "Food"
  | "Transport"
  | "Bills"
  | "Salary"
  | "Fun";

export interface Transaction {
  id: number;
  description: string;
  amount: number; // positive = income, negative = expense
  category: Category;
  date: string; // YYYY-MM-DD
  created_at: string;
}

// Payload for creating/updating — everything except the server-managed fields.
export interface TransactionInput {
  description: string;
  amount: number;
  category: Category;
  date: string;
}

export interface Summary {
  balance: number;
  income: number;
  expense: number; // negative
  count: number;
}

export interface CategorySlice {
  category: Category;
  total: number; // positive magnitude of expenses
}

export interface MonthlyPoint {
  month: string; // YYYY-MM
  income: number;
  expense: number; // positive magnitude
  net: number;
}

export interface Filters {
  category: Category | "All";
  search: string;
  from: string;
  to: string;
}
