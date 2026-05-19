import type { Principal } from "@icp-sdk/core/principal";

export type UserId = Principal;
export type TokenAmount = bigint;
export type Timestamp = bigint;
export type PetId = bigint;

export interface TaxSplit {
  petBurnAmount: TokenAmount;
  itemCostIcp: bigint;
  itemCostPet: TokenAmount;
  icpBurnAmount: bigint;
  treasuryAmount: TokenAmount;
}

export interface TransactionLog {
  id: bigint;
  item: MarketplaceItem;
  timestamp: Timestamp;
  buyer: UserId;
  taxSplit: TaxSplit;
}

export interface EcosystemStats {
  totalPetBurned: TokenAmount;
  totalIcpBurned: bigint;
  transactionCount: bigint;
}

export interface PetView {
  id: PetId;
  happiness: bigint;
  owner: UserId;
  hunger: bigint;
  name: string;
  lastUpdated: Timestamp;
  level: bigint;
  energy: bigint;
}

export type ActionResult =
  | { __kind__: "Ok"; Ok: PetView }
  | { __kind__: "Err"; Err: string };

export type PurchaseResult =
  | { __kind__: "Ok"; Ok: { log: TransactionLog; pet: PetView } }
  | { __kind__: "Err"; Err: string };

export enum MarketplaceItem {
  HealthPotion = "HealthPotion",
  LaserPointer = "LaserPointer",
  PremiumKibble = "PremiumKibble",
}

export interface WalletBalance {
  petBalance: bigint;
  icpBalance: bigint;
}

export interface Pet {
  id: PetId;
  name: string;
  level: bigint;
  happiness: bigint;
  hunger: bigint;
  energy: bigint;
  owner: UserId;
  lastUpdated: Timestamp;
}
