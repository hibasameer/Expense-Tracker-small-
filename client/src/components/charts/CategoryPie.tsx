import {
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { formatCurrency } from "../../api";
import type { CategorySlice } from "../../types";

// Stable color per category so the donut and the rest of the UI agree.
const COLORS: Record<string, string> = {
  General: "#94a3b8",
  Food: "#f59e0b",
  Transport: "#06b6d4",
  Bills: "#ef4444",
  Salary: "#22c55e",
  Fun: "#a855f7",
};

export function CategoryPie({ data }: { data: CategorySlice[] }) {
  if (data.length === 0) {
    return <p className="muted center">No expenses to chart yet.</p>;
  }

  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie
          data={data}
          dataKey="total"
          nameKey="category"
          innerRadius={60}
          outerRadius={95}
          paddingAngle={2}
          stroke="none"
        >
          {data.map((slice) => (
            <Cell
              key={slice.category}
              fill={COLORS[slice.category] ?? "#64748b"}
            />
          ))}
        </Pie>
        <Tooltip
          formatter={(value: number) => formatCurrency(value)}
          contentStyle={{
            background: "#1e293b",
            border: "1px solid #334155",
            borderRadius: 8,
            color: "#f1f5f9",
          }}
        />
        <Legend
          iconType="circle"
          formatter={(value) => <span style={{ color: "#cbd5e1" }}>{value}</span>}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
