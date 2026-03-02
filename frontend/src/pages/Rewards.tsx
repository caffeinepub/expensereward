import { useState } from 'react';
import { useGetRewardStatus, useGetAllExpenses } from '../hooks/useQueries';
import { RewardLevel } from '../backend';
import BadgeDisplay from '../components/BadgeDisplay';
import ProgressIndicator from '../components/ProgressIndicator';
import BudgetForm from '../components/BudgetForm';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Award, Star, Target, TrendingUp, Coins } from 'lucide-react';

const SAVINGS_MILESTONES = [
  { amount: 100, label: 'First $100 Saved' },
  { amount: 500, label: '$500 Milestone' },
  { amount: 1000, label: '$1,000 Saver' },
  { amount: 5000, label: '$5,000 Champion' },
  { amount: 10000, label: '$10,000 Legend' },
];

export default function Rewards() {
  const { data: rewardStatus, isLoading } = useGetRewardStatus();
  const { data: expenses = [] } = useGetAllExpenses();
  const [budgetFormOpen, setBudgetFormOpen] = useState(false);

  const budget = rewardStatus?.monthlyBudget || 0;
  const points = rewardStatus?.points ? Number(rewardStatus.points) : 0;
  const totalSaved = rewardStatus?.totalSaved || 0;
  const badges = rewardStatus?.badges || [];

  // Compute current month spending
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59).getTime();
  const monthlySpending = expenses
    .filter((e) => {
      const ms = Number(e.date) / 1_000_000;
      return ms >= startOfMonth && ms <= endOfMonth;
    })
    .reduce((sum, e) => sum + e.amount, 0);

  const savedThisMonth = Math.max(0, budget - monthlySpending);
  const savingsPct = budget > 0 ? (savedThisMonth / budget) * 100 : 0;

  // Badge earned status
  const hasBronze = badges.some((b) => b.level === RewardLevel.bronze);
  const hasSilver = badges.some((b) => b.level === RewardLevel.silver);
  const hasGold = badges.some((b) => b.level === RewardLevel.gold);

  const bronzeBadge = badges.find((b) => b.level === RewardLevel.bronze);
  const silverBadge = badges.find((b) => b.level === RewardLevel.silver);
  const goldBadge = badges.find((b) => b.level === RewardLevel.gold);

  // Next tier progress
  let nextTierLabel = 'Bronze';
  let nextTierTarget = 10;
  if (hasBronze && !hasSilver) { nextTierLabel = 'Silver'; nextTierTarget = 20; }
  else if (hasSilver && !hasGold) { nextTierLabel = 'Gold'; nextTierTarget = 30; }
  else if (hasGold) { nextTierLabel = 'Max Tier'; nextTierTarget = 30; }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-foreground">
            Rewards & Savings
          </h1>
          <p className="text-muted-foreground mt-1">Earn badges by staying under budget</p>
        </div>
        <Button onClick={() => setBudgetFormOpen(true)} variant="outline" className="gap-2 self-start sm:self-auto">
          <Target className="w-4 h-4" />
          {budget > 0 ? `Budget: $${budget.toFixed(0)}` : 'Set Budget'}
        </Button>
      </div>

      {/* Stats */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="card-premium p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-gold/10 flex items-center justify-center">
                <Coins className="w-5 h-5 text-gold" />
              </div>
              <p className="text-sm text-muted-foreground font-medium">Total Points</p>
            </div>
            <p className="font-display text-3xl font-bold text-gold">{points.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground mt-1">Lifetime earned</p>
          </div>

          <div className="card-premium p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-green-accent/10 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-green-accent" />
              </div>
              <p className="text-sm text-muted-foreground font-medium">Total Saved</p>
            </div>
            <p className="font-display text-3xl font-bold text-green-accent">
              ${totalSaved.toFixed(2)}
            </p>
            <p className="text-xs text-muted-foreground mt-1">Cumulative savings</p>
          </div>

          <div className="card-premium p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Award className="w-5 h-5 text-primary" />
              </div>
              <p className="text-sm text-muted-foreground font-medium">Badges Earned</p>
            </div>
            <p className="font-display text-3xl font-bold text-foreground">{badges.length}</p>
            <p className="text-xs text-muted-foreground mt-1">
              {[hasBronze && 'Bronze', hasSilver && 'Silver', hasGold && 'Gold'].filter(Boolean).join(', ') || 'None yet'}
            </p>
          </div>
        </div>
      )}

      {/* Progress section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Budget progress */}
        <div className="card-premium p-5 space-y-5">
          <h2 className="font-display font-semibold text-foreground">This Month's Progress</h2>
          {budget > 0 ? (
            <>
              <ProgressIndicator
                label="Budget Used"
                current={monthlySpending}
                target={budget}
                unit="$"
              />
              <ProgressIndicator
                label="Savings Rate"
                current={savingsPct}
                target={100}
                unit=""
                showPercentage={false}
              />
              <div className="p-3 rounded-lg bg-muted/50 text-sm">
                <p className="text-muted-foreground">
                  You've saved{' '}
                  <span className="font-semibold text-green-accent">${savedThisMonth.toFixed(2)}</span>
                  {' '}this month ({savingsPct.toFixed(1)}% of budget)
                </p>
              </div>
            </>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <Target className="w-10 h-10 mx-auto mb-3 opacity-40" />
              <p className="font-medium">No budget set</p>
              <p className="text-sm mt-1">Set a monthly budget to track your savings progress</p>
              <Button className="mt-4" size="sm" onClick={() => setBudgetFormOpen(true)}>
                Set Budget
              </Button>
            </div>
          )}
        </div>

        {/* Next tier progress */}
        <div className="card-premium p-5 space-y-5">
          <h2 className="font-display font-semibold text-foreground">Next Badge Tier</h2>
          {budget > 0 ? (
            <>
              <div className="text-center py-4">
                <p className="text-muted-foreground text-sm mb-2">Progress toward {nextTierLabel}</p>
                <div className="relative w-32 h-32 mx-auto">
                  <svg className="w-32 h-32 -rotate-90" viewBox="0 0 120 120">
                    <circle cx="60" cy="60" r="50" fill="none" stroke="oklch(0.22 0.04 155)" strokeWidth="10" />
                    <circle
                      cx="60" cy="60" r="50"
                      fill="none"
                      stroke="oklch(0.62 0.18 155)"
                      strokeWidth="10"
                      strokeLinecap="round"
                      strokeDasharray={`${2 * Math.PI * 50}`}
                      strokeDashoffset={`${2 * Math.PI * 50 * (1 - Math.min(savingsPct / nextTierTarget, 1))}`}
                      className="transition-all duration-700"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="font-display text-2xl font-bold text-foreground">
                      {Math.min(savingsPct, nextTierTarget).toFixed(0)}%
                    </span>
                    <span className="text-xs text-muted-foreground">of {nextTierTarget}%</span>
                  </div>
                </div>
              </div>
              <p className="text-center text-sm text-muted-foreground">
                Save {nextTierTarget}% of your budget to earn the {nextTierLabel} badge
              </p>
            </>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <Star className="w-10 h-10 mx-auto mb-3 opacity-40" />
              <p className="font-medium">Set a budget to unlock badges</p>
            </div>
          )}
        </div>
      </div>

      {/* Badges */}
      <div className="card-premium p-5">
        <h2 className="font-display font-semibold text-foreground mb-5">Badge Collection</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <BadgeDisplay badge={bronzeBadge} level={RewardLevel.bronze} locked={!hasBronze} />
          <BadgeDisplay badge={silverBadge} level={RewardLevel.silver} locked={!hasSilver} />
          <BadgeDisplay badge={goldBadge} level={RewardLevel.gold} locked={!hasGold} />
        </div>
      </div>

      {/* Savings milestones */}
      <div className="card-premium p-5">
        <h2 className="font-display font-semibold text-foreground mb-5">Savings Milestones</h2>
        <div className="space-y-3">
          {SAVINGS_MILESTONES.map((milestone) => {
            const achieved = totalSaved >= milestone.amount;
            const progress = Math.min((totalSaved / milestone.amount) * 100, 100);
            return (
              <div
                key={milestone.amount}
                className={`flex items-center gap-4 p-3 rounded-xl transition-all ${
                  achieved ? 'bg-green-accent/10 border border-green-accent/20' : 'bg-muted/30'
                }`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                  achieved ? 'bg-green-accent text-white' : 'bg-muted text-muted-foreground'
                }`}>
                  {achieved ? '✓' : '○'}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <p className={`text-sm font-medium ${achieved ? 'text-green-accent' : 'text-muted-foreground'}`}>
                      {milestone.label}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      ${Math.min(totalSaved, milestone.amount).toFixed(0)} / ${milestone.amount}
                    </p>
                  </div>
                  <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${progress}%`,
                        background: achieved
                          ? 'oklch(0.62 0.18 155)'
                          : 'linear-gradient(90deg, oklch(0.35 0.12 155), oklch(0.52 0.15 155))',
                      }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <BudgetForm
        open={budgetFormOpen}
        onClose={() => setBudgetFormOpen(false)}
        currentBudget={budget}
      />
    </div>
  );
}
