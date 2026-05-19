import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type UserId = Principal;
export type TokenAmount = bigint;
export type Timestamp = bigint;
export type PurchaseResult = {
    __kind__: "Ok";
    Ok: {
        log: TransactionLog;
        pet: PetView;
    };
} | {
    __kind__: "Err";
    Err: string;
};
export type PetId = bigint;
export interface TransactionLog {
    id: bigint;
    item: MarketplaceItem;
    timestamp: Timestamp;
    buyer: UserId;
    taxSplit: TaxSplit;
}
export interface TaxSplit {
    petBurnAmount: TokenAmount;
    itemCostIcp: bigint;
    itemCostPet: TokenAmount;
    icpBurnAmount: bigint;
    treasuryAmount: TokenAmount;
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
export type ActionResult = {
    __kind__: "Ok";
    Ok: PetView;
} | {
    __kind__: "Err";
    Err: string;
};
export enum MarketplaceItem {
    HealthPotion = "HealthPotion",
    LaserPointer = "LaserPointer",
    PremiumKibble = "PremiumKibble"
}
export interface backendInterface {
    buyItem(item: MarketplaceItem): Promise<PurchaseResult>;
    createPet(name: string): Promise<PetView>;
    feedPet(): Promise<ActionResult>;
    getEcosystemStats(): Promise<EcosystemStats>;
    getMyPet(): Promise<PetView | null>;
    getMyWallet(): Promise<{
        petBalance: bigint;
        icpBalance: bigint;
    }>;
    getTransactionLogs(limit: bigint): Promise<Array<TransactionLog>>;
    petSleep(): Promise<ActionResult>;
    playWithPet(): Promise<ActionResult>;
    tickSimulation(): Promise<void>;
}
