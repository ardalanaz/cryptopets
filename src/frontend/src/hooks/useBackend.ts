import { createActor } from "@/backend";
import type {
  ActionResult,
  EcosystemStats,
  MarketplaceItem,
  PetView,
  PurchaseResult,
  TransactionLog,
  WalletBalance,
} from "@/types/game";
import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useGetMyPet() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<PetView | null>({
    queryKey: ["myPet"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getMyPet();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetWallet() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<WalletBalance>({
    queryKey: ["wallet"],
    queryFn: async () => {
      if (!actor) return { petBalance: 0n, icpBalance: 0n };
      return actor.getMyWallet();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetEcosystemStats() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<EcosystemStats>({
    queryKey: ["ecosystemStats"],
    queryFn: async () => {
      if (!actor)
        return { totalPetBurned: 0n, totalIcpBurned: 0n, transactionCount: 0n };
      return actor.getEcosystemStats();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetTransactionLogs(limit = 20n) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<TransactionLog[]>({
    queryKey: ["transactionLogs", limit.toString()],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getTransactionLogs(limit);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreatePet() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (name: string) => {
      if (!actor) throw new Error("No actor");
      return actor.createPet(name);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["myPet"] });
    },
  });
}

export function useFeedPet() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation<ActionResult>({
    mutationFn: async () => {
      if (!actor) throw new Error("No actor");
      return actor.feedPet();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["myPet"] });
    },
  });
}

export function usePlayWithPet() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation<ActionResult>({
    mutationFn: async () => {
      if (!actor) throw new Error("No actor");
      return actor.playWithPet();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["myPet"] });
    },
  });
}

export function usePetSleep() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation<ActionResult>({
    mutationFn: async () => {
      if (!actor) throw new Error("No actor");
      return actor.petSleep();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["myPet"] });
    },
  });
}

export function useBuyItem() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation<PurchaseResult, Error, MarketplaceItem>({
    mutationFn: async (item: MarketplaceItem) => {
      if (!actor) throw new Error("No actor");
      return actor.buyItem(item);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["myPet"] });
      qc.invalidateQueries({ queryKey: ["wallet"] });
      qc.invalidateQueries({ queryKey: ["ecosystemStats"] });
      qc.invalidateQueries({ queryKey: ["transactionLogs"] });
    },
  });
}
