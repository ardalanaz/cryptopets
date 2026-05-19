import type { backendInterface, MarketplaceItem, PurchaseResult, PetView, ActionResult, EcosystemStats, TransactionLog } from "../backend";
import { Principal } from "@dfinity/principal";

const mockPet: PetView = {
  id: BigInt(1),
  name: "CryptoPet",
  level: BigInt(3),
  happiness: BigInt(75),
  hunger: BigInt(30),
  energy: BigInt(60),
  owner: Principal.fromText("2vxsx-fae"),
  lastUpdated: BigInt(Date.now() * 1_000_000),
};

const mockEcosystemStats: EcosystemStats = {
  totalPetBurned: BigInt(12450),
  totalIcpBurned: BigInt(5),
  transactionCount: BigInt(47),
};

const mockTransactionLogs: TransactionLog[] = [
  {
    id: BigInt(1),
    item: "PremiumKibble" as MarketplaceItem,
    timestamp: BigInt((Date.now() - 60000) * 1_000_000),
    buyer: Principal.fromText("2vxsx-fae"),
    taxSplit: {
      petBurnAmount: BigInt(2),
      itemCostIcp: BigInt(0),
      itemCostPet: BigInt(20),
      icpBurnAmount: BigInt(0),
      treasuryAmount: BigInt(18),
    },
  },
  {
    id: BigInt(2),
    item: "LaserPointer" as MarketplaceItem,
    timestamp: BigInt((Date.now() - 120000) * 1_000_000),
    buyer: Principal.fromText("2vxsx-fae"),
    taxSplit: {
      petBurnAmount: BigInt(1),
      itemCostIcp: BigInt(0),
      itemCostPet: BigInt(50),
      icpBurnAmount: BigInt(0),
      treasuryAmount: BigInt(47),
    },
  },
  {
    id: BigInt(3),
    item: "HealthPotion" as MarketplaceItem,
    timestamp: BigInt((Date.now() - 180000) * 1_000_000),
    buyer: Principal.fromText("2vxsx-fae"),
    taxSplit: {
      petBurnAmount: BigInt(0),
      itemCostIcp: BigInt(1),
      itemCostPet: BigInt(0),
      icpBurnAmount: BigInt(3),
      treasuryAmount: BigInt(96),
    },
  },
];

export const mockBackend: backendInterface = {
  buyItem: async (item: MarketplaceItem): Promise<PurchaseResult> => {
    const updatedPet: PetView = {
      ...mockPet,
      happiness: BigInt(Math.min(100, Number(mockPet.happiness) + 20)),
      hunger: BigInt(Math.max(0, Number(mockPet.hunger) - 30)),
    };
    return {
      __kind__: "Ok",
      Ok: {
        log: mockTransactionLogs[0],
        pet: updatedPet,
      },
    };
  },

  createPet: async (name: string): Promise<PetView> => {
    return {
      ...mockPet,
      name,
    };
  },

  feedPet: async (): Promise<ActionResult> => {
    return {
      __kind__: "Ok",
      Ok: {
        ...mockPet,
        hunger: BigInt(Math.max(0, Number(mockPet.hunger) - 40)),
      },
    };
  },

  getEcosystemStats: async (): Promise<EcosystemStats> => {
    return mockEcosystemStats;
  },

  getMyPet: async (): Promise<PetView | null> => {
    return mockPet;
  },

  getMyWallet: async (): Promise<{ petBalance: bigint; icpBalance: bigint }> => {
    return {
      petBalance: BigInt(500),
      icpBalance: BigInt(2),
    };
  },

  getTransactionLogs: async (limit: bigint): Promise<Array<TransactionLog>> => {
    return mockTransactionLogs.slice(0, Number(limit));
  },

  petSleep: async (): Promise<ActionResult> => {
    return {
      __kind__: "Ok",
      Ok: {
        ...mockPet,
        energy: BigInt(100),
      },
    };
  },

  playWithPet: async (): Promise<ActionResult> => {
    return {
      __kind__: "Ok",
      Ok: {
        ...mockPet,
        happiness: BigInt(Math.min(100, Number(mockPet.happiness) + 30)),
        energy: BigInt(Math.max(0, Number(mockPet.energy) - 20)),
      },
    };
  },

  tickSimulation: async (): Promise<void> => {
    return undefined;
  },
};
