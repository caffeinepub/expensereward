import { useState } from 'react';
import { useGetPortfolioSummary } from '../hooks/useQueries';
import type { Asset } from '../backend';
import { AssetType } from '../backend';
import AssetList from '../components/AssetList';
import AssetForm from '../components/AssetForm';
import PortfolioSummaryComponent from '../components/PortfolioSummary';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Plus, PieChart } from 'lucide-react';
import { PieChart as RechartsPieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const ASSET_TYPE_COLORS: Record<AssetType, string> = {
  [AssetType.stock]: '#3b82f6',
  [AssetType.crypto]: '#a855f7',
  [AssetType.realEstate]: '#22c55e',
  [AssetType.cash]: '#eab308',
  [AssetType.other]: '#6b7280',
};

const ASSET_TYPE_LABELS: Record<AssetType, string> = {
  [AssetType.stock]: 'Stocks',
  [AssetType.crypto]: 'Crypto',
  [AssetType.realEstate]: 'Real Estate',
  [AssetType.cash]: 'Cash',
  [AssetType.other]: 'Other',
};

export default function Portfolio() {
  const { data: portfolioSummary, isLoading } = useGetPortfolioSummary();
  const [assetFormOpen, setAssetFormOpen] = useState(false);
  const [editingAsset, setEditingAsset] = useState<Asset | null>(null);

  const assets = portfolioSummary?.assets || [];
  const totalValue = portfolioSummary?.totalValue || 0;
  const totalGainLoss = portfolioSummary?.totalGainLoss || 0;

  // Allocation chart data grouped by asset type
  const allocationData = Object.values(AssetType)
    .map((type) => {
      const typeAssets = assets.filter((a) => a.assetType === type);
      const value = typeAssets.reduce((sum, a) => sum + a.currentPrice * a.quantity, 0);
      return { name: ASSET_TYPE_LABELS[type], value, type };
    })
    .filter((d) => d.value > 0);

  const handleEditAsset = (asset: Asset) => {
    setEditingAsset(asset);
    setAssetFormOpen(true);
  };

  const handleCloseAssetForm = () => {
    setAssetFormOpen(false);
    setEditingAsset(null);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-foreground">
            Portfolio Tracker
          </h1>
          <p className="text-muted-foreground mt-1">Track your investments and net worth</p>
        </div>
        <Button onClick={() => setAssetFormOpen(true)} className="gap-2 self-start sm:self-auto">
          <Plus className="w-4 h-4" />
          Add Asset
        </Button>
      </div>

      {/* Summary cards */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
      ) : (
        <PortfolioSummaryComponent
          totalValue={totalValue}
          totalGainLoss={totalGainLoss}
          assetCount={assets.length}
        />
      )}

      {/* Allocation chart + Asset list */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Allocation donut chart */}
        <div className="card-premium p-5 lg:col-span-2">
          <div className="flex items-center gap-2 mb-4">
            <PieChart className="w-4 h-4 text-muted-foreground" />
            <h2 className="font-display font-semibold text-foreground">Allocation</h2>
          </div>
          {isLoading ? (
            <Skeleton className="h-52 rounded-lg" />
          ) : allocationData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <RechartsPieChart>
                <Pie
                  data={allocationData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {allocationData.map((entry) => (
                    <Cell
                      key={entry.type}
                      fill={ASSET_TYPE_COLORS[entry.type as AssetType]}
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
              </RechartsPieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex flex-col items-center justify-center h-48 text-muted-foreground text-sm gap-3">
              <PieChart className="w-10 h-10 opacity-30" />
              <p>No assets to display</p>
            </div>
          )}

          {/* Allocation breakdown list */}
          {allocationData.length > 0 && totalValue > 0 && (
            <div className="mt-4 space-y-2">
              {allocationData.map((entry) => {
                const pct = (entry.value / totalValue) * 100;
                return (
                  <div key={entry.type} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: ASSET_TYPE_COLORS[entry.type as AssetType] }}
                      />
                      <span className="text-muted-foreground">{entry.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-foreground font-medium">${entry.value.toFixed(2)}</span>
                      <span className="text-muted-foreground text-xs">({pct.toFixed(1)}%)</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Asset list */}
        <div className="card-premium p-5 lg:col-span-3">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-semibold text-foreground">
              Assets{assets.length > 0 && <span className="text-muted-foreground font-normal text-sm ml-2">({assets.length})</span>}
            </h2>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setAssetFormOpen(true)}
              className="gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              Add
            </Button>
          </div>
          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-14 rounded-xl" />
              ))}
            </div>
          ) : (
            <AssetList assets={assets} onEdit={handleEditAsset} />
          )}
        </div>
      </div>

      {/* Asset form modal */}
      <AssetForm
        open={assetFormOpen}
        onClose={handleCloseAssetForm}
        asset={editingAsset}
      />
    </div>
  );
}
