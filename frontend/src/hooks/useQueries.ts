import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { useInternetIdentity } from './useInternetIdentity';
import type { UserProfile, Expense, Category, Asset, AssetType, RewardStatus, PortfolioSummary } from '../backend';

// ─── User Profile ────────────────────────────────────────────────────────────

export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();
  const { identity } = useInternetIdentity();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile', identity?.getPrincipal().toString()],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching && !!identity,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

// ─── Expenses ────────────────────────────────────────────────────────────────

export function useGetAllExpenses() {
  const { actor, isFetching: actorFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<Expense[]>({
    queryKey: ['expenses', identity?.getPrincipal().toString()],
    queryFn: async () => {
      if (!actor || !identity) return [];
      return actor.getAllExpenses(identity.getPrincipal());
    },
    enabled: !!actor && !actorFetching && !!identity,
  });
}

export function useAddExpense() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      amount: number;
      category: Category;
      date: bigint;
      note: string | null;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addExpense(params.amount, params.category, params.date, params.note);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['expenses'] });
      queryClient.invalidateQueries({ queryKey: ['rewardStatus'] });
    },
  });
}

export function useUpdateExpense() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      id: bigint;
      amount: number;
      category: Category;
      date: bigint;
      note: string | null;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateExpense(params.id, params.amount, params.category, params.date, params.note);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['expenses'] });
      queryClient.invalidateQueries({ queryKey: ['rewardStatus'] });
    },
  });
}

export function useDeleteExpense() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deleteExpense(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['expenses'] });
      queryClient.invalidateQueries({ queryKey: ['rewardStatus'] });
    },
  });
}

// ─── Rewards ─────────────────────────────────────────────────────────────────

export function useGetRewardStatus() {
  const { actor, isFetching: actorFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<RewardStatus>({
    queryKey: ['rewardStatus', identity?.getPrincipal().toString()],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getRewardStatus();
    },
    enabled: !!actor && !actorFetching && !!identity,
  });
}

export function useSetMonthlyBudget() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (budget: number) => {
      if (!actor) throw new Error('Actor not available');
      return actor.setMonthlyBudget(budget);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rewardStatus'] });
    },
  });
}

// ─── Portfolio ────────────────────────────────────────────────────────────────

export function useGetPortfolioSummary() {
  const { actor, isFetching: actorFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<PortfolioSummary>({
    queryKey: ['portfolioSummary', identity?.getPrincipal().toString()],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getPortfolioSummary();
    },
    enabled: !!actor && !actorFetching && !!identity,
  });
}

export function useAddAsset() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      name: string;
      ticker: string | null;
      assetType: AssetType;
      quantity: number;
      purchasePrice: number;
      currentPrice: number;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addAsset(
        params.name,
        params.ticker,
        params.assetType,
        params.quantity,
        params.purchasePrice,
        params.currentPrice
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['portfolioSummary'] });
    },
  });
}

export function useUpdateAsset() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      id: bigint;
      name: string;
      ticker: string | null;
      assetType: AssetType;
      quantity: number;
      purchasePrice: number;
      currentPrice: number;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateAsset(
        params.id,
        params.name,
        params.ticker,
        params.assetType,
        params.quantity,
        params.purchasePrice,
        params.currentPrice
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['portfolioSummary'] });
    },
  });
}

export function useRemoveAsset() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error('Actor not available');
      return actor.removeAsset(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['portfolioSummary'] });
    },
  });
}
