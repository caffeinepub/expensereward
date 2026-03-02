import { useState } from 'react';
import { type Asset, AssetType } from '../backend';
import { useRemoveAsset } from '../hooks/useQueries';
import { Button } from '@/components/ui/button';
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
import { Pencil, Trash2, Loader2, TrendingUp, TrendingDown } from 'lucide-react';
import { toast } from 'sonner';

const ASSET_TYPE_LABELS: Record<AssetType, string> = {
  [AssetType.stock]: 'Stock',
  [AssetType.crypto]: 'Crypto',
  [AssetType.realEstate]: 'Real Estate',
  [AssetType.cash]: 'Cash',
  [AssetType.other]: 'Other',
};

const ASSET_TYPE_COLORS: Record<AssetType, string> = {
  [AssetType.stock]: 'bg-blue-500/10 text-blue-400',
  [AssetType.crypto]: 'bg-purple-500/10 text-purple-400',
  [AssetType.realEstate]: 'bg-green-500/10 text-green-400',
  [AssetType.cash]: 'bg-yellow-500/10 text-yellow-400',
  [AssetType.other]: 'bg-muted text-muted-foreground',
};

interface AssetListProps {
  assets: Asset[];
  onEdit: (asset: Asset) => void;
}

export default function AssetList({ assets, onEdit }: AssetListProps) {
  const removeAsset = useRemoveAsset();
  const [deleteId, setDeleteId] = useState<bigint | null>(null);

  const handleDelete = async () => {
    if (deleteId === null) return;
    try {
      await removeAsset.mutateAsync(deleteId);
      toast.success('Asset removed');
    } catch {
      toast.error('Failed to remove asset');
    } finally {
      setDeleteId(null);
    }
  };

  if (assets.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <p className="text-lg font-medium">No assets yet</p>
        <p className="text-sm mt-1">Add your first asset to start tracking your portfolio</p>
      </div>
    );
  }

  return (
    <>
      {/* Desktop table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-muted-foreground">
              <th className="text-left py-3 px-2 font-medium">Asset</th>
              <th className="text-left py-3 px-2 font-medium">Type</th>
              <th className="text-right py-3 px-2 font-medium">Qty</th>
              <th className="text-right py-3 px-2 font-medium">Buy Price</th>
              <th className="text-right py-3 px-2 font-medium">Current</th>
              <th className="text-right py-3 px-2 font-medium">Value</th>
              <th className="text-right py-3 px-2 font-medium">Gain/Loss</th>
              <th className="py-3 px-2" />
            </tr>
          </thead>
          <tbody>
            {assets.map((asset) => {
              const value = asset.currentPrice * asset.quantity;
              const cost = asset.purchasePrice * asset.quantity;
              const gainLoss = value - cost;
              const gainLossPct = cost > 0 ? (gainLoss / cost) * 100 : 0;
              const isGain = gainLoss >= 0;

              return (
                <tr key={asset.id.toString()} className="border-b border-border/50 hover:bg-muted/30 transition-colors group">
                  <td className="py-3 px-2">
                    <div>
                      <p className="font-medium text-foreground">{asset.name}</p>
                      {asset.ticker && <p className="text-xs text-muted-foreground">{asset.ticker}</p>}
                    </div>
                  </td>
                  <td className="py-3 px-2">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${ASSET_TYPE_COLORS[asset.assetType]}`}>
                      {ASSET_TYPE_LABELS[asset.assetType]}
                    </span>
                  </td>
                  <td className="py-3 px-2 text-right text-foreground">{asset.quantity}</td>
                  <td className="py-3 px-2 text-right text-muted-foreground">${asset.purchasePrice.toFixed(2)}</td>
                  <td className="py-3 px-2 text-right text-foreground">${asset.currentPrice.toFixed(2)}</td>
                  <td className="py-3 px-2 text-right font-semibold text-foreground">${value.toFixed(2)}</td>
                  <td className="py-3 px-2 text-right">
                    <div className={`flex items-center justify-end gap-1 font-semibold ${isGain ? 'gain' : 'loss'}`}>
                      {isGain ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
                      <span>${Math.abs(gainLoss).toFixed(2)}</span>
                      <span className="text-xs">({gainLossPct.toFixed(1)}%)</span>
                    </div>
                  </td>
                  <td className="py-3 px-2">
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity justify-end">
                      <Button size="icon" variant="ghost" className="w-7 h-7" onClick={() => onEdit(asset)}>
                        <Pencil className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="w-7 h-7 text-destructive hover:text-destructive"
                        onClick={() => setDeleteId(asset.id)}
                        disabled={removeAsset.isPending}
                      >
                        {removeAsset.isPending && deleteId === asset.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="w-3.5 h-3.5" />
                        )}
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="md:hidden space-y-3">
        {assets.map((asset) => {
          const value = asset.currentPrice * asset.quantity;
          const cost = asset.purchasePrice * asset.quantity;
          const gainLoss = value - cost;
          const gainLossPct = cost > 0 ? (gainLoss / cost) * 100 : 0;
          const isGain = gainLoss >= 0;

          return (
            <div key={asset.id.toString()} className="p-4 rounded-xl bg-muted/40 space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-semibold text-foreground">{asset.name}</p>
                  {asset.ticker && <p className="text-xs text-muted-foreground">{asset.ticker}</p>}
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium mt-1 inline-block ${ASSET_TYPE_COLORS[asset.assetType]}`}>
                    {ASSET_TYPE_LABELS[asset.assetType]}
                  </span>
                </div>
                <div className="flex gap-1">
                  <Button size="icon" variant="ghost" className="w-7 h-7" onClick={() => onEdit(asset)}>
                    <Pencil className="w-3.5 h-3.5" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="w-7 h-7 text-destructive hover:text-destructive"
                    onClick={() => setDeleteId(asset.id)}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 text-sm">
                <div>
                  <p className="text-muted-foreground text-xs">Qty</p>
                  <p className="font-medium">{asset.quantity}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs">Value</p>
                  <p className="font-semibold">${value.toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs">Gain/Loss</p>
                  <p className={`font-semibold ${isGain ? 'gain' : 'loss'}`}>
                    {isGain ? '+' : '-'}${Math.abs(gainLoss).toFixed(2)}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <AlertDialog open={deleteId !== null} onOpenChange={(v) => !v && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Asset?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. The asset will be permanently removed from your portfolio.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
