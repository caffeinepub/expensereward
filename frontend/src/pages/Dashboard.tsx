import { useState, useMemo } from 'react';
import { useGetAllExpenses, useGetRewardStatus } from '../hooks/useQueries';
import type { Expense } from '../backend';
import ExpenseList from '../components/ExpenseList';
import ExpenseForm from '../components/ExpenseForm';
import SpendingChart from '../components/SpendingChart';
import BudgetForm from '../components/BudgetForm';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Plus, Target, TrendingDown, Wallet } from 'lucide-react';

function getCurrentMonthExpenses(expenses: Expense[]): Expense[] {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59).getTime();
  return expenses.filter((e) => {
    const ms = Number(e.date) / 1_000_000;
    return ms >= startOfMonth && ms <= endOfMonth;
  });
}

export default function Dashboard() {
  const { data: expenses = [], isLoading: expensesLoading } = useGetAllExpenses();
  const { data: rewardStatus, isLoading: rewardLoading } = useGetRewardStatus();

  const [expenseFormOpen, setExpenseFormOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [budgetFormOpen, setBudgetFormOpen] = useState(false);

  const monthlyExpenses = useMemo(() => getCurrentMonthExpenses(expenses), [expenses]);
  const totalMonthlySpending = useMemo(
    () => monthlyExpenses.reduce((sum, e) => sum + e.amount, 0),
    [monthlyExpenses]
  );

  const budget = rewardStatus?.monthlyBudget || 0;
  const budgetPct = budget > 0 ? Math.min((totalMonthlySpending / budget) * 100, 100) : 0;
  const remaining = budget - totalMonthlySpending;
  const isOverBudget = remaining < 0;

  const handleEditExpense = (expense: Expense) => {
    setEditingExpense(expense);
    setExpenseFormOpen(true);
  };

  const handleCloseExpenseForm = () => {
    setExpenseFormOpen(false);
    setEditingExpense(null);
  };

  const isLoading = expensesLoading || rewardLoading;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Hero section */}
      <div
        className="relative rounded-2xl overflow-hidden"
        style={{
          backgroundImage: 'url(/assets/generated/dashboard-hero-bg.dim_1200x400.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div className="absolute inset-0 bg-background/75 backdrop-blur-[2px]" />
        <div className="relative p-6 md:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="font-display text-2xl md:text-3xl font-bold text-foreground">
                Expense Dashboard
              </h1>
              <p className="text-muted-foreground mt-1">
                {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
              </p>
            </div>
            <div className="flex gap-2 flex-wrap">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setBudgetFormOpen(true)}
                className="gap-2"
              >
                <Target className="w-4 h-4" />
                {budget > 0 ? `Budget: $${budget.toFixed(0)}` : 'Set Budget'}
              </Button>
              <Button size="sm" onClick={() => setExpenseFormOpen(true)} className="gap-2">
                <Plus className="w-4 h-4" />
                Add Expense
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))
        ) : (
          <>
            <div className="card-premium p-5">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-destructive/10 flex items-center justify-center">
                  <TrendingDown className="w-5 h-5 text-destructive" />
                </div>
                <p className="text-sm text-muted-foreground font-medium">Monthly Spending</p>
              </div>
              <p className="font-display text-2xl font-bold text-foreground">
                ${totalMonthlySpending.toFixed(2)}
              </p>
              <p className="text-xs text-muted-foreground mt-1">{monthlyExpenses.length} transactions</p>
            </div>

            <div className="card-premium p-5">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Target className="w-5 h-5 text-primary" />
                </div>
                <p className="text-sm text-muted-foreground font-medium">Monthly Budget</p>
              </div>
              <p className="font-display text-2xl font-bold text-foreground">
                {budget > 0 ? `$${budget.toFixed(2)}` : '—'}
              </p>
              {budget > 0 && (
                <div className="mt-2">
                  <div className="flex justify-between text-xs text-muted-foreground mb-1">
                    <span>{budgetPct.toFixed(0)}% used</span>
                    <span>{isOverBudget ? 'Over budget!' : `$${remaining.toFixed(0)} left`}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${budgetPct}%`,
                        background: isOverBudget
                          ? 'oklch(0.65 0.22 25)'
                          : 'linear-gradient(90deg, oklch(0.35 0.12 155), oklch(0.62 0.18 155))',
                      }}
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="card-premium p-5">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-gold/10 flex items-center justify-center">
                  <Wallet className="w-5 h-5 text-gold" />
                </div>
                <p className="text-sm text-muted-foreground font-medium">Remaining Budget</p>
              </div>
              <p className={`font-display text-2xl font-bold ${isOverBudget ? 'loss' : 'gain'}`}>
                {budget > 0 ? `${isOverBudget ? '-' : '+'}$${Math.abs(remaining).toFixed(2)}` : '—'}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {rewardStatus?.points !== undefined ? `${rewardStatus.points.toString()} reward points` : 'Set a budget to track'}
              </p>
            </div>
          </>
        )}
      </div>

      {/* Chart + Expenses */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Spending chart */}
        <div className="card-premium p-5 lg:col-span-2">
          <h2 className="font-display font-semibold text-foreground mb-4">Spending by Category</h2>
          {isLoading ? (
            <Skeleton className="h-52 rounded-lg" />
          ) : (
            <SpendingChart expenses={monthlyExpenses} />
          )}
        </div>

        {/* Recent expenses */}
        <div className="card-premium p-5 lg:col-span-3">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-semibold text-foreground">Recent Expenses</h2>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setExpenseFormOpen(true)}
              className="gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              Add
            </Button>
          </div>
          {isLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-14 rounded-xl" />
              ))}
            </div>
          ) : (
            <ExpenseList expenses={expenses.slice(0, 20)} onEdit={handleEditExpense} />
          )}
        </div>
      </div>

      {/* Modals */}
      <ExpenseForm
        open={expenseFormOpen}
        onClose={handleCloseExpenseForm}
        expense={editingExpense}
      />
      <BudgetForm
        open={budgetFormOpen}
        onClose={() => setBudgetFormOpen(false)}
        currentBudget={budget}
      />
    </div>
  );
}
