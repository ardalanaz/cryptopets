import CommonTypes "../types/common";
import Types "../types/pet-game";
import Time "mo:core/Time";

module {
  // ---- Simulation constants ----
  public let DEPLETION_INTERVAL_NS : Int = 60_000_000_000; // 1 minute in nanoseconds
  public let HAPPINESS_DRAIN_PER_INTERVAL : Nat = 2;
  public let ENERGY_DRAIN_PER_INTERVAL : Nat = 1;
  public let HUNGER_GAIN_PER_INTERVAL : Nat = 3;

  // ---- Token constants ----
  public let INITIAL_PET_BALANCE : Nat = 500;
  public let INITIAL_ICP_BALANCE : Nat = 200_000_000; // 2 ICP in e8s

  // ---- Item prices ----
  public let KIBBLE_COST_PET : Nat = 20;
  public let LASER_COST_PET : Nat = 50;
  public let POTION_COST_ICP : Nat = 10_000_000; // 0.1 ICP in e8s

  // ---- Tax rates (basis points out of 100) ----
  public let TAX_PET_BURN_BP : Nat = 2;
  public let TAX_ICP_BURN_BP : Nat = 3;
  public let TREASURY_BP : Nat = 95;

  // ---- Pet helpers ----

  public func newPet(id : Types.PetId, name : Text, owner : CommonTypes.UserId) : Types.Pet {
    {
      id;
      name;
      var level = 1;
      var happiness = 80;
      var hunger = 20;
      var energy = 100;
      var lastUpdated = Time.now();
      owner;
    };
  };

  public func toView(pet : Types.Pet) : Types.PetView {
    {
      id = pet.id;
      name = pet.name;
      level = pet.level;
      happiness = pet.happiness;
      hunger = pet.hunger;
      energy = pet.energy;
      lastUpdated = pet.lastUpdated;
      owner = pet.owner;
    };
  };

  public func simulateTime(pet : Types.Pet) : () {
    let now = Time.now();
    let elapsed = now - pet.lastUpdated;
    if (elapsed < 1) { return };
    let intervals = elapsed / DEPLETION_INTERVAL_NS;
    if (intervals < 1) { return };
    let ticks = intervals.toNat();
    let happinessDrain = ticks * HAPPINESS_DRAIN_PER_INTERVAL;
    let energyDrain = ticks * ENERGY_DRAIN_PER_INTERVAL;
    let hungerGain = ticks * HUNGER_GAIN_PER_INTERVAL;
    pet.happiness := subClamped(pet.happiness, happinessDrain);
    pet.energy := subClamped(pet.energy, energyDrain);
    pet.hunger := clamp100(pet.hunger + hungerGain);
    pet.lastUpdated := now;
  };

  public func clamp100(n : Nat) : Nat {
    if (n > 100) 100 else n;
  };

  public func subClamped(a : Nat, b : Nat) : Nat {
    if (b >= a) 0 else a - b;
  };

  // ---- Actions ----

  public func feed(pet : Types.Pet) : () {
    pet.hunger := subClamped(pet.hunger, 40);
  };

  public func play(pet : Types.Pet) : () {
    pet.happiness := clamp100(pet.happiness + 30);
    pet.energy := subClamped(pet.energy, 20);
  };

  public func sleep(pet : Types.Pet) : () {
    pet.energy := 100;
  };

  // ---- Marketplace ----

  public func itemCost(item : Types.MarketplaceItem) : { petCost : Nat; icpCost : Nat } {
    switch (item) {
      case (#PremiumKibble) { { petCost = KIBBLE_COST_PET; icpCost = 0 } };
      case (#LaserPointer) { { petCost = LASER_COST_PET; icpCost = 0 } };
      case (#HealthPotion) { { petCost = 0; icpCost = POTION_COST_ICP } };
    };
  };

  public func computeTaxSplit(item : Types.MarketplaceItem) : Types.TaxSplit {
    let cost = itemCost(item);
    let petCost = cost.petCost;
    let icpCost = cost.icpCost;
    // 2% of petCost goes to PET burn pool
    let petBurnAmount = (petCost * TAX_PET_BURN_BP) / 100;
    // 3% of petCost (or icpCost for ICP items) goes to ICP burn pot
    let icpBurnAmount = (icpCost * TAX_ICP_BURN_BP) / 100;
    // 95% remainder to treasury
    let treasuryAmount = petCost - petBurnAmount;
    {
      petBurnAmount;
      icpBurnAmount;
      treasuryAmount;
      itemCostPet = petCost;
      itemCostIcp = icpCost;
    };
  };

  public func applyItemEffect(pet : Types.Pet, item : Types.MarketplaceItem) : () {
    switch (item) {
      case (#PremiumKibble) { pet.hunger := subClamped(pet.hunger, 40) };
      case (#LaserPointer) { pet.happiness := clamp100(pet.happiness + 30) };
      case (#HealthPotion) {
        pet.hunger := 0;
        pet.happiness := 100;
        pet.energy := 100;
      };
    };
  };

  public func buildTransactionLog(
    logId : Nat,
    buyer : CommonTypes.UserId,
    item : Types.MarketplaceItem,
    split : Types.TaxSplit,
  ) : Types.TransactionLog {
    {
      id = logId;
      buyer;
      item;
      timestamp = Time.now();
      taxSplit = split;
    };
  };
};
