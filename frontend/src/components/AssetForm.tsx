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
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useAddAsset, useUpdateAsset } from '../hooks/useQueries';
import { AssetType, type Asset } from '../backend';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';

interface AssetFormValues {
  name: string;
  ticker: string;
  assetType: AssetType;
  quantity: string;
  purchasePrice: string;
  currentPrice: string;
}

interface AssetFormProps {
  open: boolean;
  onClose: () => void;
  asset?: Asset | null;
}

const ASSET_TYPE_LABELS: Record<AssetType, string> = {
  [AssetType.stock]: 'Stock',
  [AssetType.crypto]: 'Cryptocurrency',
  [AssetType.realEstate]: 'Real Estate',
  [AssetType.cash]: 'Cash / Savings',
  [AssetType.other]: 'Other',
};

export default function AssetForm({ open, onClose, asset }: AssetFormProps) {
  const addAsset = useAddAsset();
  const updateAsset = useUpdateAsset();
  const isEditing = !!asset;

  const form = useForm<AssetFormValues>({
    defaultValues: {
      name: '',
      ticker: '',
      assetType: AssetType.stock,
      quantity: '',
      purchasePrice: '',
      currentPrice: '',
    },
  });

  useEffect(() => {
    if (asset) {
      form.reset({
        name: asset.name,
        ticker: asset.ticker || '',
        assetType: asset.assetType,
        quantity: asset.quantity.toString(),
        purchasePrice: asset.purchasePrice.toString(),
        currentPrice: asset.currentPrice.toString(),
      });
    } else {
      form.reset({
        name: '',
        ticker: '',
        assetType: AssetType.stock,
        quantity: '',
        purchasePrice: '',
        currentPrice: '',
      });
    }
  }, [asset, open]);

  const onSubmit = async (values: AssetFormValues) => {
    const quantity = parseFloat(values.quantity);
    const purchasePrice = parseFloat(values.purchasePrice);
    const currentPrice = parseFloat(values.currentPrice);

    if (isNaN(quantity) || quantity <= 0) {
      form.setError('quantity', { message: 'Enter a valid quantity' });
      return;
    }
    if (isNaN(purchasePrice) || purchasePrice < 0) {
      form.setError('purchasePrice', { message: 'Enter a valid purchase price' });
      return;
    }
    if (isNaN(currentPrice) || currentPrice < 0) {
      form.setError('currentPrice', { message: 'Enter a valid current price' });
      return;
    }

    try {
      if (isEditing && asset) {
        await updateAsset.mutateAsync({
          id: asset.id,
          name: values.name.trim(),
          ticker: values.ticker.trim() || null,
          assetType: values.assetType,
          quantity,
          purchasePrice,
          currentPrice,
        });
        toast.success('Asset updated successfully');
      } else {
        await addAsset.mutateAsync({
          name: values.name.trim(),
          ticker: values.ticker.trim() || null,
          assetType: values.assetType,
          quantity,
          purchasePrice,
          currentPrice,
        });
        toast.success('Asset added successfully');
      }
      onClose();
    } catch {
      toast.error('Failed to save asset. Please try again.');
    }
  };

  const isPending = addAsset.isPending || updateAsset.isPending;

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display">
            {isEditing ? 'Edit Asset' : 'Add Asset'}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="name"
                rules={{ required: 'Asset name is required' }}
                render={({ field }) => (
                  <FormItem className="col-span-2 sm:col-span-1">
                    <FormLabel>Asset Name *</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Apple Inc." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="ticker"
                render={({ field }) => (
                  <FormItem className="col-span-2 sm:col-span-1">
                    <FormLabel>Ticker / Symbol</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. AAPL" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="assetType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Asset Type</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {Object.entries(ASSET_TYPE_LABELS).map(([value, label]) => (
                        <SelectItem key={value} value={value}>{label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-3 gap-3">
              <FormField
                control={form.control}
                name="quantity"
                rules={{ required: 'Required' }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Quantity</FormLabel>
                    <FormControl>
                      <Input type="number" step="any" min="0" placeholder="0" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="purchasePrice"
                rules={{ required: 'Required' }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Buy Price ($)</FormLabel>
                    <FormControl>
                      <Input type="number" step="any" min="0" placeholder="0.00" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="currentPrice"
                rules={{ required: 'Required' }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Current ($)</FormLabel>
                    <FormControl>
                      <Input type="number" step="any" min="0" placeholder="0.00" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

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
                ) : isEditing ? 'Update Asset' : 'Add Asset'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
