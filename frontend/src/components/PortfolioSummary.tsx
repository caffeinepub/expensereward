import { TrendingUp, TrendingDown, DollarSign } from 'lucide-react';

interface PortfolioSummaryProps {
  totalValue: number;
  totalGainLoss: number;
  assetCount: number;
}

export default function PortfolioSummary({ totalValue, totalGainLoss, assetCount }: PortfolioSummaryProps) {
  const isGain = totalGainLoss >= 0;
  const totalCost = totalValue - totalGainLoss;
  const gainLossPct = totalCost > 0 ? (totalGainLoss / totalCost) * 100 : 0;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div className="card-premium p-5 sm:col-span-1">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-xl bg-gold/10 flex items-center justify-center">
            <DollarSign className="w-5 h-5 text-gold" />
          </div>
          <p className="text-sm text-muted-foreground font-medium">Total Value</p>
        </div>
        <p className="font-display text-3xl font-bold text-gold">
          ${totalValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </p>
        <p className="text-xs text-muted-foreground mt-1">{assetCount} asset{assetCount !== 1 ? 's' : ''}</p>
      </div>

      <div className="card-premium p-5">
        <div className="flex items-center gap-3 mb-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isGain ? 'bg-green-accent/10' : 'bg-destructive/10'}`}>
            {isGain
              ? <TrendingUp className="w-5 h-5 text-green-accent" />
              : <TrendingDown className="w-5 h-5 text-destructive" />
            }
          </div>
          <p className="text-sm text-muted-foreground font-medium">Total Gain/Loss</p>
        </div>
        <p className={`font-display text-3xl font-bold ${isGain ? 'gain' : 'loss'}`}>
          {isGain ? '+' : '-'}${Math.abs(totalGainLoss).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </p>
        <p className={`text-xs mt-1 ${isGain ? 'gain' : 'loss'}`}>
          {isGain ? '+' : ''}{gainLossPct.toFixed(2)}% overall
        </p>
      </div>

      <div className="card-premium p-5">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <DollarSign className="w-5 h-5 text-primary" />
          </div>
          <p className="text-sm text-muted-foreground font-medium">Total Invested</p>
        </div>
        <p className="font-display text-3xl font-bold text-foreground">
          ${totalCost.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </p>
        <p className="text-xs text-muted-foreground mt-1">Cost basis</p>
      </div>
    </div>
  );
}
