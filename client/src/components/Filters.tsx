import type { Category, Filters as FiltersState } from "../types";

const CATEGORIES: (Category | "All")[] = [
  "All",
  "General",
  "Food",
  "Transport",
  "Bills",
  "Salary",
  "Fun",
];

interface Props {
  filters: FiltersState;
  onChange: (next: FiltersState) => void;
}

// Search box + category + date-range controls for the history list.
export function Filters({ filters, onChange }: Props) {
  const set = (patch: Partial<FiltersState>) =>
    onChange({ ...filters, ...patch });

  const hasActiveFilters =
    filters.category !== "All" ||
    filters.search !== "" ||
    filters.from !== "" ||
    filters.to !== "";

  return (
    <div className="filters">
      <input
        type="search"
        placeholder="Search description…"
        value={filters.search}
        onChange={(e) => set({ search: e.target.value })}
      />
      <select
        value={filters.category}
        onChange={(e) => set({ category: e.target.value as Category | "All" })}
        aria-label="Filter by category"
      >
        {CATEGORIES.map((c) => (
          <option key={c} value={c}>
            {c === "All" ? "All categories" : c}
          </option>
        ))}
      </select>
      <div className="filters-dates">
        <input
          type="date"
          value={filters.from}
          onChange={(e) => set({ from: e.target.value })}
          aria-label="From date"
        />
        <span className="dash">–</span>
        <input
          type="date"
          value={filters.to}
          onChange={(e) => set({ to: e.target.value })}
          aria-label="To date"
        />
      </div>
      {hasActiveFilters && (
        <button
          type="button"
          className="link"
          onClick={() =>
            onChange({ category: "All", search: "", from: "", to: "" })
          }
        >
          Clear
        </button>
      )}
    </div>
  );
}
