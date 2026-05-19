import CommonTypes "../types/common";
import Types "../types/pet-game";
import PetGameLib "../lib/pet-game";
import Map "mo:core/Map";
import List "mo:core/List";
import Principal "mo:core/Principal";

mixin (
  pets : Map.Map<Types.PetId, Types.Pet>,
  wallets : Map.Map<CommonTypes.UserId, Types.UserWallet>,
  txLogs : List.List<Types.TransactionLog>,
  state : {
    var nextPetId : Nat;
    var nextTxId : Nat;
    var totalPetBurned : Nat;
    var totalIcpBurned : Nat;
  },
) {

  // ---- Simulation tick (advance time for all pets) ----

  public func tickSimulation() : async () {
    for ((_, pet) in pets.entries()) {
      PetGameLib.simulateTime(pet);
    };
  };

  // ---- Pet management ----

  public shared ({ caller }) func createPet(name : Text) : async Types.PetView {
    // Ensure wallet exists for new user
    switch (wallets.get(caller)) {
      case null {
        wallets.add(
          caller,
          {
            var petBalance = PetGameLib.INITIAL_PET_BALANCE;
            var icpBalance = PetGameLib.INITIAL_ICP_BALANCE;
          },
        );
      };
      case (?_) {};
    };
    // If pet already exists, return it
    let existing = pets.entries().filter(func(entry) { Principal.equal(entry.1.owner, caller) })
      .map(func(entry) { entry.1 })
      .toArray();
    if (existing.size() > 0) {
      return PetGameLib.toView(existing[0]);
    };
    let petId = state.nextPetId;
    state.nextPetId += 1;
    let pet = PetGameLib.newPet(petId, name, caller);
    pets.add(petId, pet);
    PetGameLib.toView(pet);
  };

  public shared ({ caller }) func getMyPet() : async ?Types.PetView {
    let found = pets.entries().filter(func(entry) { Principal.equal(entry.1.owner, caller) })
      .map(func(entry) { entry.1 })
      .toArray();
    if (found.size() == 0) return null;
    let pet = found[0];
    PetGameLib.simulateTime(pet);
    ?PetGameLib.toView(pet);
  };

  // ---- Pet actions ----

  public shared ({ caller }) func feedPet() : async Types.ActionResult {
    let wallet = switch (wallets.get(caller)) {
      case null { return #Err("No wallet found. Create a pet first.") };
      case (?w) { w };
    };
    if (wallet.petBalance < 20) {
      return #Err("Insufficient $PET balance. Need 20 $PET.");
    };
    let found = pets.entries().filter(func(entry) { Principal.equal(entry.1.owner, caller) })
      .map(func(entry) { entry.1 })
      .toArray();
    if (found.size() == 0) return #Err("No pet found. Create one first.");
    let pet = found[0];
    PetGameLib.simulateTime(pet);
    wallet.petBalance -= 20;
    PetGameLib.feed(pet);
    #Ok(PetGameLib.toView(pet));
  };

  public shared ({ caller }) func playWithPet() : async Types.ActionResult {
    let wallet = switch (wallets.get(caller)) {
      case null { return #Err("No wallet found. Create a pet first.") };
      case (?w) { w };
    };
    if (wallet.petBalance < 50) {
      return #Err("Insufficient $PET balance. Need 50 $PET.");
    };
    let found = pets.entries().filter(func(entry) { Principal.equal(entry.1.owner, caller) })
      .map(func(entry) { entry.1 })
      .toArray();
    if (found.size() == 0) return #Err("No pet found. Create one first.");
    let pet = found[0];
    PetGameLib.simulateTime(pet);
    if (pet.energy < 20) {
      return #Err("Pet is too tired to play. Let it sleep first.");
    };
    wallet.petBalance -= 50;
    PetGameLib.play(pet);
    #Ok(PetGameLib.toView(pet));
  };

  public shared ({ caller }) func petSleep() : async Types.ActionResult {
    let found = pets.entries().filter(func(entry) { Principal.equal(entry.1.owner, caller) })
      .map(func(entry) { entry.1 })
      .toArray();
    if (found.size() == 0) return #Err("No pet found. Create one first.");
    let pet = found[0];
    PetGameLib.simulateTime(pet);
    PetGameLib.sleep(pet);
    #Ok(PetGameLib.toView(pet));
  };

  // ---- Wallet ----

  public shared ({ caller }) func getMyWallet() : async { petBalance : Nat; icpBalance : Nat } {
    switch (wallets.get(caller)) {
      case null { { petBalance = 0; icpBalance = 0 } };
      case (?w) { { petBalance = w.petBalance; icpBalance = w.icpBalance } };
    };
  };

  // ---- Marketplace ----

  public shared ({ caller }) func buyItem(item : Types.MarketplaceItem) : async Types.PurchaseResult {
    let wallet = switch (wallets.get(caller)) {
      case null { return #Err("No wallet found. Create a pet first.") };
      case (?w) { w };
    };
    let cost = PetGameLib.itemCost(item);
    // Check balances
    if (cost.petCost > 0 and wallet.petBalance < cost.petCost) {
      return #Err("Insufficient $PET balance.");
    };
    if (cost.icpCost > 0 and wallet.icpBalance < cost.icpCost) {
      return #Err("Insufficient ICP balance.");
    };
    // Find caller's pet
    let found = pets.entries().filter(func(entry) { Principal.equal(entry.1.owner, caller) })
      .map(func(entry) { entry.1 })
      .toArray();
    if (found.size() == 0) return #Err("No pet found. Create one first.");
    let pet = found[0];
    PetGameLib.simulateTime(pet);
    // Compute and apply tax split
    let split = PetGameLib.computeTaxSplit(item);
    // Deduct balances
    if (cost.petCost > 0) {
      wallet.petBalance -= cost.petCost;
    };
    if (cost.icpCost > 0) {
      wallet.icpBalance -= cost.icpCost;
    };
    // Apply global burns
    state.totalPetBurned += split.petBurnAmount;
    state.totalIcpBurned += split.icpBurnAmount;
    // Apply item effect to pet
    PetGameLib.applyItemEffect(pet, item);
    // Build and record transaction log
    let logId = state.nextTxId;
    state.nextTxId += 1;
    let txLog = PetGameLib.buildTransactionLog(logId, caller, item, split);
    txLogs.add(txLog);
    #Ok({ pet = PetGameLib.toView(pet); log = txLog });
  };

  // ---- Ecosystem / deflation dashboard ----

  public query func getEcosystemStats() : async Types.EcosystemStats {
    {
      totalPetBurned = state.totalPetBurned;
      totalIcpBurned = state.totalIcpBurned;
      transactionCount = state.nextTxId;
    };
  };

  public query func getTransactionLogs(limit : Nat) : async [Types.TransactionLog] {
    let total = txLogs.size();
    let takeCount = if (limit > total) total else limit;
    let startIdx = if (total > takeCount) total - takeCount else 0;
    txLogs.sliceToArray(startIdx, total);
  };
};
