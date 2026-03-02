import Map "mo:core/Map";
import Array "mo:core/Array";
import Text "mo:core/Text";
import Float "mo:core/Float";
import Time "mo:core/Time";
import Iter "mo:core/Iter";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import Migration "migration";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";

(with migration = Migration.run)
actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  //-------------------------------
  // User Profile Types & State
  //-------------------------------
  public type UserProfile = {
    name : Text;
    email : ?Text;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can get profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  //-------------------------------
  // Expense Management Types & State
  //-------------------------------
  public type Category = {
    #food;
    #transport;
    #entertainment;
    #health;
    #housing;
    #other;
  };

  public type Expense = {
    id : Nat;
    amount : Float;
    category : Category;
    date : Time.Time;
    note : ?Text;
  };

  public type RewardLevel = {
    #bronze;
    #silver;
    #gold;
  };

  public type Badge = {
    name : Text;
    level : RewardLevel;
    percentage : Float;
    timestamp : Time.Time;
  };

  public type RewardStatus = {
    monthlyBudget : Float;
    points : Nat;
    badges : [Badge];
    totalSaved : Float;
    availableBudget : Float;
  };

  var nextExpenseId : Nat = 0;

  let expenses = Map.empty<Principal, Map.Map<Nat, Expense>>();
  let monthlyBudgets = Map.empty<Principal, Float>();
  let userRewards = Map.empty<Principal, RewardStatus>();

  //-------------------------------
  // Portfolio Management Types & State
  //-------------------------------
  public type AssetType = {
    #stock;
    #crypto;
    #realEstate;
    #cash;
    #other;
  };

  public type Asset = {
    id : Nat;
    name : Text;
    ticker : ?Text;
    assetType : AssetType;
    quantity : Float;
    purchasePrice : Float;
    currentPrice : Float;
  };

  public type PortfolioSummary = {
    totalValue : Float;
    totalGainLoss : Float;
    assets : [Asset];
  };

  var nextAssetId : Nat = 0;
  let portfolios = Map.empty<Principal, Map.Map<Nat, Asset>>();

  //-------------------------------
  // Expense Management API
  //-------------------------------
  public shared ({ caller }) func addExpense(amount : Float, category : Category, date : Time.Time, note : ?Text) : async Expense {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can add expenses");
    };

    let expense = {
      id = nextExpenseId;
      amount;
      category;
      date;
      note;
    };
    nextExpenseId += 1;

    switch (expenses.get(caller)) {
      case (?userExpenses) {
        userExpenses.add(expense.id, expense);
      };
      case (null) {
        let newMap = Map.empty<Nat, Expense>();
        newMap.add(expense.id, expense);
        expenses.add(caller, newMap);
      };
    };

    expense;
  };

  public query ({ caller }) func getAllExpenses(user : Principal) : async [Expense] {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own expenses");
    };

    switch (expenses.get(user)) {
      case (?userExpenses) { userExpenses.values().toArray() };
      case (null) { [] };
    };
  };

  public shared ({ caller }) func updateExpense(id : Nat, amount : Float, category : Category, date : Time.Time, note : ?Text) : async Expense {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can update expenses");
    };

    let userExpenses = switch (expenses.get(caller)) {
      case (?map) { map };
      case (null) { Runtime.trap("No expenses found for this user") };
    };

    if (not userExpenses.containsKey(id)) {
      Runtime.trap("Expense not found");
    };

    let updatedExpense = {
      id;
      amount;
      category;
      date;
      note;
    };

    userExpenses.add(id, updatedExpense);
    updatedExpense;
  };

  public shared ({ caller }) func deleteExpense(id : Nat) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can delete expenses");
    };

    switch (expenses.get(caller)) {
      case (?userExpenses) {
        if (not userExpenses.containsKey(id)) {
          Runtime.trap("Expense not found");
        };
        userExpenses.remove(id);
      };
      case (null) {
        Runtime.trap("No expenses found for this user");
      };
    };
  };

  public shared ({ caller }) func setMonthlyBudget(budget : Float) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can set budgets");
    };
    monthlyBudgets.add(caller, budget);
  };

  public query ({ caller }) func getRewardStatus() : async RewardStatus {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view rewards");
    };

    switch (userRewards.get(caller)) {
      case (?status) { status };
      case (null) {
        let budget = switch (monthlyBudgets.get(caller)) {
          case (?b) { b };
          case (null) { 0.0 };
        };
        {
          monthlyBudget = budget;
          points = 0;
          badges = [];
          totalSaved = 0.0;
          availableBudget = budget;
        };
      };
    };
  };

  //-------------------------------
  // Portfolio Management API
  //-------------------------------
  public shared ({ caller }) func addAsset(name : Text, ticker : ?Text, assetType : AssetType, quantity : Float, purchasePrice : Float, currentPrice : Float) : async Asset {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can add assets");
    };

    let asset = {
      id = nextAssetId;
      name;
      ticker;
      assetType;
      quantity;
      purchasePrice;
      currentPrice;
    };
    nextAssetId += 1;

    switch (portfolios.get(caller)) {
      case (?userPortfolio) {
        userPortfolio.add(asset.id, asset);
      };
      case (null) {
        let newMap = Map.empty<Nat, Asset>();
        newMap.add(asset.id, asset);
        portfolios.add(caller, newMap);
      };
    };

    asset;
  };

  public shared ({ caller }) func updateAsset(id : Nat, name : Text, ticker : ?Text, assetType : AssetType, quantity : Float, purchasePrice : Float, currentPrice : Float) : async Asset {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can update assets");
    };

    let userPortfolio = switch (portfolios.get(caller)) {
      case (?map) { map };
      case (null) { Runtime.trap("No portfolio found for this user") };
    };

    if (not userPortfolio.containsKey(id)) {
      Runtime.trap("Asset not found");
    };

    let updatedAsset = {
      id;
      name;
      ticker;
      assetType;
      quantity;
      purchasePrice;
      currentPrice;
    };

    userPortfolio.add(id, updatedAsset);
    updatedAsset;
  };

  public shared ({ caller }) func removeAsset(id : Nat) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can remove assets");
    };

    switch (portfolios.get(caller)) {
      case (?userPortfolio) {
        if (not userPortfolio.containsKey(id)) {
          Runtime.trap("Asset not found");
        };
        userPortfolio.remove(id);
      };
      case (null) {
        Runtime.trap("No portfolio found for this user");
      };
    };
  };

  public query ({ caller }) func getPortfolioSummary() : async PortfolioSummary {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view portfolio summary");
    };

    let assets = switch (portfolios.get(caller)) {
      case (?userPortfolio) {
        userPortfolio.values().toArray();
      };
      case (null) { [] };
    };

    var totalValue : Float = 0.0;
    var totalPurchases : Float = 0.0;
    for (asset in assets.vals()) {
      totalValue += asset.currentPrice * asset.quantity;
      totalPurchases += asset.purchasePrice * asset.quantity;
    };

    let totalGainLoss = totalValue - totalPurchases;

    {
      totalValue;
      totalGainLoss;
      assets;
    };
  };
};
