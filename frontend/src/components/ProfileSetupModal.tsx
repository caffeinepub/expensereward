import { useState } from 'react';
import { useForm } from 'react-hook-form';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/form';
import { useSaveCallerUserProfile } from '../hooks/useQueries';
import { Loader2, Sparkles } from 'lucide-react';
import { toast } from 'sonner';

interface ProfileFormValues {
  name: string;
  email: string;
}

export default function ProfileSetupModal() {
  const [open, setOpen] = useState(true);
  const saveProfile = useSaveCallerUserProfile();

  const form = useForm<ProfileFormValues>({
    defaultValues: { name: '', email: '' },
  });

  const onSubmit = async (values: ProfileFormValues) => {
    try {
      await saveProfile.mutateAsync({
        name: values.name.trim(),
        email: values.email.trim() || undefined,
      });
      toast.success('Profile saved! Welcome to WealthWise 🎉');
      setOpen(false);
    } catch {
      toast.error('Failed to save profile. Please try again.');
    }
  };

  return (
    <Dialog open={open} onOpenChange={() => {}}>
      <DialogContent className="sm:max-w-md" onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl gradient-green flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <DialogTitle className="font-display text-xl">Welcome to WealthWise!</DialogTitle>
          </div>
          <DialogDescription>
            Let's set up your profile to get started. This only takes a moment.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-2">
            <FormField
              control={form.control}
              name="name"
              rules={{ required: 'Name is required', minLength: { value: 2, message: 'Name must be at least 2 characters' } }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Your Name *</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. Alex Johnson" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email (optional)</FormLabel>
                  <FormControl>
                    <Input type="email" placeholder="alex@example.com" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button
              type="submit"
              className="w-full"
              disabled={saveProfile.isPending}
            >
              {saveProfile.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                'Get Started'
              )}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
