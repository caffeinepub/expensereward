import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useAddExpense, useUpdateExpense } from '../hooks/useQueries';
import { Category, type Expense } from '../backend';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';

interface ExpenseFormValues {
  amount: string;
  category: Category;
  date: string;
  note: string;
}

interface ExpenseFormProps {
  open: boolean;
  onClose: () => void;
  expense?: Expense | null;
}

const CATEGORY_LABELS: Record<Category, string> = {
  [Category.food]: 'Food & Dining',
  [Category.transport]: 'Transport',
  [Category.entertainment]: 'Entertainment',
  [Category.health]: 'Health',
  [Category.housing]: 'Housing',
  [Category.other]: 'Other',
};

export default function ExpenseForm({ open, onClose, expense }: ExpenseFormProps) {
  const addExpense = useAddExpense();
  const updateExpense = useUpdateExpense();
  const isEditing = !!expense;

  const form = useForm<ExpenseFormValues>({
    defaultValues: {
      amount: '',
      category: Category.other,
      date: new Date().toISOString().split('T')[0],
      note: '',
    },
  });

  useEffect(() => {
    if (expense) {
      form.reset({
        amount: expense.amount.toString(),
        category: expense.category,
        date: new Date(Number(expense.date) / 1_000_000).toISOString().split('T')[0],
        note: expense.note || '',
      });
    } else {
      form.reset({
        amount: '',
        category: Category.other,
        date: new Date().toISOString().split('T')[0],
        note: '',
      });
    }
  }, [expense, open]);

  const onSubmit = async (values: ExpenseFormValues) => {
    const amount = parseFloat(values.amount);
    if (isNaN(amount) || amount <= 0) {
      form.setError('amount', { message: 'Enter a valid positive amount' });
      return;
    }

    const dateMs = new Date(values.date).getTime();
    const dateNs = BigInt(dateMs) * BigInt(1_000_000);

    try {
      if (isEditing && expense) {
        await updateExpense.mutateAsync({
          id: expense.id,
          amount,
          category: values.category,
          date: dateNs,
          note: values.note.trim() || null,
        });
        toast.success('Expense updated successfully');
      } else {
        await addExpense.mutateAsync({
          amount,
          category: values.category,
          date: dateNs,
          note: values.note.trim() || null,
        });
        toast.success('Expense added successfully');
      }
      onClose();
    } catch {
      toast.error('Failed to save expense. Please try again.');
    }
  };

  const isPending = addExpense.isPending || updateExpense.isPending;

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display">
            {isEditing ? 'Edit Expense' : 'Add Expense'}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="amount"
              rules={{ required: 'Amount is required' }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Amount ($)</FormLabel>
                  <FormControl>
                    <Input type="number" step="0.01" min="0" placeholder="0.00" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Category</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
                        <SelectItem key={value} value={value}>{label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="date"
              rules={{ required: 'Date is required' }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Date</FormLabel>
                  <FormControl>
                    <Input type="date" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="note"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Note (optional)</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Add a note..." rows={2} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter className="gap-2">
              <Button type="button" variant="outline" onClick={onClose} disabled={isPending}>
                Cancel
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : isEditing ? 'Update' : 'Add Expense'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
