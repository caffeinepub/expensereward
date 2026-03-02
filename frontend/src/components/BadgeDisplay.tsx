import { type Badge, RewardLevel } from '../backend';
import { Lock } from 'lucide-react';

interface BadgeDisplayProps {
  badge?: Badge;
  level: RewardLevel;
  locked?: boolean;
}

const BADGE_CONFIG: Record<RewardLevel, {
  image: string;
  name: string;
  threshold: string;
  glowColor: string;
  labelColor: string;
}> = {
  [RewardLevel.bronze]: {
    image: '/assets/generated/badge-bronze.dim_256x256.png',
    name: 'Bronze Saver',
    threshold: '10% under budget',
    glowColor: 'shadow-[0_0_20px_rgba(180,100,30,0.4)]',
    labelColor: 'text-orange-400',
  },
  [RewardLevel.silver]: {
    image: '/assets/generated/badge-silver.dim_256x256.png',
    name: 'Silver Saver',
    threshold: '20% under budget',
    glowColor: 'shadow-[0_0_20px_rgba(160,160,180,0.4)]',
    labelColor: 'text-slate-300',
  },
  [RewardLevel.gold]: {
    image: '/assets/generated/badge-gold.dim_256x256.png',
    name: 'Gold Saver',
    threshold: '30% under budget',
    glowColor: 'shadow-[0_0_20px_rgba(200,160,30,0.4)]',
    labelColor: 'text-gold',
  },
};

export default function BadgeDisplay({ badge, level, locked = false }: BadgeDisplayProps) {
  const config = BADGE_CONFIG[level];

  return (
    <div className={`flex flex-col items-center gap-3 p-5 rounded-2xl border transition-all ${
      locked
        ? 'border-border bg-muted/30 opacity-50'
        : 'border-border bg-card hover:shadow-card-hover'
    }`}>
      <div className={`relative w-20 h-20 ${!locked ? config.glowColor : ''} rounded-full`}>
        <img
          src={config.image}
          alt={config.name}
          className={`w-20 h-20 rounded-full object-cover ${locked ? 'grayscale' : ''}`}
        />
        {locked && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/60 rounded-full">
            <Lock className="w-6 h-6 text-muted-foreground" />
          </div>
        )}
      </div>

      <div className="text-center">
        <p className={`font-semibold text-sm ${locked ? 'text-muted-foreground' : config.labelColor}`}>
          {config.name}
        </p>
        <p className="text-xs text-muted-foreground mt-0.5">{config.threshold}</p>
        {badge && !locked && (
          <p className="text-xs text-muted-foreground mt-1">
            Earned {new Date(Number(badge.timestamp) / 1_000_000).toLocaleDateString()}
          </p>
        )}
      </div>
    </div>
  );
}
