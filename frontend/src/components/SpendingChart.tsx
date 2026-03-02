import { useMemo } from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { type Expense, Category } from '../backend';

const CATEGORY_COLORS: Record<Category, string> = {
  [Category.food]: '#f97316',
  [Category.transport]: '#3b82f6',
  [Category.entertainment]: '#a855f7',
  [Category.health]: '#ef4444',
  [Category.housing]: '#22c55e',
  [Category.other]: '#6b7280',
};

const CATEGORY_LABELS: Record<Category, string> = {
  [Category.food]: 'Food',
  [Category.transport]: 'Transport',
  [Category.entertainment]: 'Entertainment',
  [Category.health]: 'Health',
  [Category.housing]: 'Housing',
  [Category.other]: 'Other',
};

interface SpendingChartProps {
  expenses: Expense[];
}

export default function SpendingChart({ expenses }: SpendingChartProps) {
  const data = useMemo(() => {
    const totals: Partial<Record<Category, number>> = {};
    for (const e of expenses) {
      totals[e.category] = (totals[e.category] || 0) + e.amount;
    }
    return Object.entries(totals)
      .map(([cat, amount]) => ({
        name: CATEGORY_LABELS[cat as Category],
        value: amount as number,
        category: cat as Category,
      }))
      .filter((d) => d.value > 0)
      .sort((a, b) => b.value - a.value);
  }, [expenses]);

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-48 text-muted-foreground text-sm">
        No spending data to display
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={220}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={55}
          outerRadius={85}
          paddingAngle={3}
          dataKey="value"
        >
          {data.map((entry) => (
            <Cell
              key={entry.category}
              fill={CATEGORY_COLORS[entry.category]}
              stroke="transparent"
            />
          ))}
        </Pie>
        <Tooltip
          formatter={(value: number) => [`$${value.toFixed(2)}`, '']}
          contentStyle={{
            backgroundColor: 'oklch(0.16 0.03 155)',
            border: '1px solid oklch(1 0 0 / 10%)',
            borderRadius: '8px',
            color: 'oklch(0.95 0.01 150)',
          }}
        />
        <Legend
          formatter={(value) => (
            <span style={{ color: 'oklch(0.6 0.04 155)', fontSize: '12px' }}>{value}</span>
          )}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
