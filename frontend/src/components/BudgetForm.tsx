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
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/form';
import { useSetMonthlyBudget } from '../hooks/useQueries';
import { Loader2, Target } from 'lucide-react';
import { toast } from 'sonner';

interface BudgetFormValues {
  budget: string;
}

interface BudgetFormProps {
  open: boolean;
  onClose: () => void;
  currentBudget?: number;
}

export default function BudgetForm({ open, onClose, currentBudget }: BudgetFormProps) {
  const setMonthlyBudget = useSetMonthlyBudget();

  const form = useForm<BudgetFormValues>({
    defaultValues: {
      budget: currentBudget ? currentBudget.toString() : '',
    },
  });

  const onSubmit = async (values: BudgetFormValues) => {
    const budget = parseFloat(values.budget);
    if (isNaN(budget) || budget <= 0) {
      form.setError('budget', { message: 'Enter a valid positive budget amount' });
      return;
    }
    try {
      await setMonthlyBudget.mutateAsync(budget);
      toast.success('Monthly budget updated!');
      onClose();
    } catch {
      toast.error('Failed to update budget. Please try again.');
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-1">
            <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
              <Target className="w-5 h-5 text-primary" />
            </div>
            <DialogTitle className="font-display">Set Monthly Budget</DialogTitle>
          </div>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="budget"
              rules={{ required: 'Budget amount is required' }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Monthly Budget ($)</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="e.g. 2000"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter className="gap-2">
              <Button type="button" variant="outline" onClick={onClose} disabled={setMonthlyBudget.isPending}>
                Cancel
              </Button>
              <Button type="submit" disabled={setMonthlyBudget.isPending}>
                {setMonthlyBudget.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : 'Set Budget'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
