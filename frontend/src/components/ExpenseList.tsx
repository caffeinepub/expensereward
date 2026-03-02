import { useState } from 'react';
import { type Expense } from '../backend';
import { Category } from '../backend';
import { useDeleteExpense } from '../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Pencil, Trash2, Loader2, UtensilsCrossed, Car, Gamepad2, Heart, Home, MoreHorizontal } from 'lucide-react';
import { toast } from 'sonner';

const CATEGORY_CONFIG: Record<Category, { label: string; icon: React.ReactNode; color: string }> = {
  [Category.food]: { label: 'Food', icon: <UtensilsCrossed className="w-3.5 h-3.5" />, color: 'bg-orange-500/10 text-orange-500' },
  [Category.transport]: { label: 'Transport', icon: <Car className="w-3.5 h-3.5" />, color: 'bg-blue-500/10 text-blue-500' },
  [Category.entertainment]: { label: 'Entertainment', icon: <Gamepad2 className="w-3.5 h-3.5" />, color: 'bg-purple-500/10 text-purple-500' },
  [Category.health]: { label: 'Health', icon: <Heart className="w-3.5 h-3.5" />, color: 'bg-red-500/10 text-red-500' },
  [Category.housing]: { label: 'Housing', icon: <Home className="w-3.5 h-3.5" />, color: 'bg-green-500/10 text-green-500' },
  [Category.other]: { label: 'Other', icon: <MoreHorizontal className="w-3.5 h-3.5" />, color: 'bg-muted text-muted-foreground' },
};

interface ExpenseListProps {
  expenses: Expense[];
  onEdit: (expense: Expense) => void;
}

export default function ExpenseList({ expenses, onEdit }: ExpenseListProps) {
  const deleteExpense = useDeleteExpense();
  const [deleteId, setDeleteId] = useState<bigint | null>(null);

  const handleDelete = async () => {
    if (deleteId === null) return;
    try {
      await deleteExpense.mutateAsync(deleteId);
      toast.success('Expense deleted');
    } catch {
      toast.error('Failed to delete expense');
    } finally {
      setDeleteId(null);
    }
  };

  const sorted = [...expenses].sort((a, b) => Number(b.date) - Number(a.date));

  if (sorted.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <p className="text-lg font-medium">No expenses yet</p>
        <p className="text-sm mt-1">Add your first expense to get started</p>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-2">
        {sorted.map((expense) => {
          const config = CATEGORY_CONFIG[expense.category];
          const date = new Date(Number(expense.date) / 1_000_000);
          return (
            <div
              key={expense.id.toString()}
              className="flex items-center gap-3 p-3 rounded-xl bg-muted/40 hover:bg-muted/70 transition-colors group"
            >
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${config.color}`}>
                {config.icon}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-foreground truncate">
                    {config.label}
                  </span>
                  {expense.note && (
                    <span className="text-xs text-muted-foreground truncate hidden sm:block">
                      · {expense.note}
                    </span>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">
                  {date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="font-semibold text-foreground">
                  ${expense.amount.toFixed(2)}
                </span>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button
                    size="icon"
                    variant="ghost"
                    className="w-7 h-7"
                    onClick={() => onEdit(expense)}
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="w-7 h-7 text-destructive hover:text-destructive"
                    onClick={() => setDeleteId(expense.id)}
                    disabled={deleteExpense.isPending}
                  >
                    {deleteExpense.isPending && deleteId === expense.id ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="w-3.5 h-3.5" />
                    )}
                  </Button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <AlertDialog open={deleteId !== null} onOpenChange={(v) => !v && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Expense?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. The expense will be permanently removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
