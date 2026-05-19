import CommonTypes "common";

module {
  public type PetId = Nat;

  public type Pet = {
    id : PetId;
    name : Text;
    var level : Nat;
    var happiness : Nat;
    var hunger : Nat;
    var energy : Nat;
    var lastUpdated : CommonTypes.Timestamp;
    owner : CommonTypes.UserId;
  };

  public type PetView = {
    id : PetId;
    name : Text;
    level : Nat;
    happiness : Nat;
    hunger : Nat;
    energy : Nat;
    lastUpdated : CommonTypes.Timestamp;
    owner : CommonTypes.UserId;
  };

  public type UserWallet = {
    var petBalance : CommonTypes.TokenAmount;
    var icpBalance : Nat; // stored in e8s (1 ICP = 100_000_000 e8s)
  };

  public type MarketplaceItem = {
    #PremiumKibble;
    #LaserPointer;
    #HealthPotion;
  };

  public type TaxSplit = {
    petBurnAmount : CommonTypes.TokenAmount;
    icpBurnAmount : Nat;
    treasuryAmount : CommonTypes.TokenAmount;
    itemCostPet : CommonTypes.TokenAmount;
    itemCostIcp : Nat;
  };

  public type TransactionLog = {
    id : Nat;
    buyer : CommonTypes.UserId;
    item : MarketplaceItem;
    timestamp : CommonTypes.Timestamp;
    taxSplit : TaxSplit;
  };

  public type EcosystemStats = {
    totalPetBurned : CommonTypes.TokenAmount;
    totalIcpBurned : Nat;
    transactionCount : Nat;
  };

  public type ActionResult = {
    #Ok : PetView;
    #Err : Text;
  };

  public type PurchaseResult = {
    #Ok : { pet : PetView; log : TransactionLog };
    #Err : Text;
  };
};
