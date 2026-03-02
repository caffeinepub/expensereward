import { Progress } from '@/components/ui/progress';

interface ProgressIndicatorProps {
  label: string;
  current: number;
  target: number;
  unit?: string;
  colorClass?: string;
  showPercentage?: boolean;
}

export default function ProgressIndicator({
  label,
  current,
  target,
  unit = '',
  colorClass = '',
  showPercentage = true,
}: ProgressIndicatorProps) {
  const pct = target > 0 ? Math.min((current / target) * 100, 100) : 0;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground font-medium">{label}</span>
        <span className={`font-semibold ${colorClass}`}>
          {unit}{current.toFixed(0)} / {unit}{target.toFixed(0)}
          {showPercentage && <span className="text-muted-foreground ml-1">({pct.toFixed(0)}%)</span>}
        </span>
      </div>
      <div className="relative h-2.5 w-full rounded-full bg-muted overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${colorClass ? '' : 'gradient-green'}`}
          style={{
            width: `${pct}%`,
            background: colorClass ? undefined : 'linear-gradient(90deg, oklch(0.35 0.12 155), oklch(0.62 0.18 155))',
          }}
        />
      </div>
    </div>
  );
}
