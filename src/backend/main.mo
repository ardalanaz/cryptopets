import Map "mo:core/Map";
import List "mo:core/List";
import Types "types/pet-game";
import CommonTypes "types/common";
import PetGameApi "mixins/pet-game-api";

actor {
  let pets = Map.empty<Types.PetId, Types.Pet>();
  let wallets = Map.empty<CommonTypes.UserId, Types.UserWallet>();
  let txLogs = List.empty<Types.TransactionLog>();
  let state = {
    var nextPetId : Nat = 0;
    var nextTxId : Nat = 0;
    var totalPetBurned : Nat = 0;
    var totalIcpBurned : Nat = 0;
  };

  include PetGameApi(pets, wallets, txLogs, state);
};
