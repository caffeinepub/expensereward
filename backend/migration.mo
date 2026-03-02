import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Principal "mo:core/Principal";
import Time "mo:core/Time";

module {
  type OldExpense = {
    id : Nat;
    amount : Float;
    category : {
      #food;
      #transport;
      #entertainment;
      #health;
      #housing;
      #other;
    };
    date : Time.Time;
    note : ?Text;
  };

  type OldActor = {
    nextExpenseId : Nat;
    expenses : Map.Map<Principal, Map.Map<Nat, OldExpense>>;
  };

  public func run(old : OldActor) : { nextExpenseId : Nat; expenses : Map.Map<Principal, Map.Map<Nat, OldExpense>> } = old;
};
