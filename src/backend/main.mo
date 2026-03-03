import Map "mo:core/Map";
import Array "mo:core/Array";
import Text "mo:core/Text";
import Iter "mo:core/Iter";
import Principal "mo:core/Principal";
import Int "mo:core/Int";
import Time "mo:core/Time";
import Runtime "mo:core/Runtime";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  // Initialize the access control state
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  type MealType = {
    #breakfast;
    #lunch;
    #dinner;
    #snack;
  };

  type Meal = {
    id : Nat;
    name : Text;
    description : ?Text;
    mealType : MealType;
  };

  type ScheduleEntry = {
    id : Nat;
    date : Time.Time;
    mealType : MealType;
    mealId : ?Nat;
    customMealName : ?Text;
    notes : ?Text;
  };

  public type UserProfile = {
    name : Text;
  };

  type UserData = {
    var nextMealId : Nat;
    var nextScheduleEntryId : Nat;
    meals : Map.Map<Nat, Meal>;
    scheduleEntries : Map.Map<Nat, ScheduleEntry>;
  };

  let users = Map.empty<Principal, UserData>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  func getUserData(caller : Principal) : UserData {
    switch (users.get(caller)) {
      case (?userData) { userData };
      case (null) {
        let newUserData = {
          var nextMealId = 1;
          var nextScheduleEntryId = 1;
          meals = Map.empty<Nat, Meal>();
          scheduleEntries = Map.empty<Nat, ScheduleEntry>();
        };
        users.add(caller, newUserData);
        newUserData;
      };
    };
  };

  // User Profile Functions
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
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
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Meal Catalog Functions
  public shared ({ caller }) func addMeal(name : Text, description : ?Text, mealType : MealType) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add meals");
    };

    let userData = getUserData(caller);
    let mealId = userData.nextMealId;
    let meal : Meal = {
      id = mealId;
      name;
      description;
      mealType;
    };

    userData.meals.add(mealId, meal);
    userData.nextMealId += 1;
    mealId;
  };

  public query ({ caller }) func getMeals() : async [Meal] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can get meals");
    };

    getUserData(caller).meals.values().toArray();
  };

  public shared ({ caller }) func updateMeal(mealId : Nat, name : Text, description : ?Text, mealType : MealType) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update meals");
    };

    let userData = getUserData(caller);
    switch (userData.meals.get(mealId)) {
      case (?_existingMeal) {
        let updatedMeal : Meal = {
          id = mealId;
          name;
          description;
          mealType;
        };
        userData.meals.add(mealId, updatedMeal);
      };
      case (null) { Runtime.trap("Meal not found") };
    };
  };

  public shared ({ caller }) func deleteMeal(mealId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete meals");
    };

    getUserData(caller).meals.remove(mealId);
  };

  // Schedule Entry Functions
  public shared ({ caller }) func addScheduleEntry(
    date : Time.Time,
    mealType : MealType,
    mealId : ?Nat,
    customMealName : ?Text,
    notes : ?Text,
  ) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add schedule entries");
    };

    let userData = getUserData(caller);
    let entryId = userData.nextScheduleEntryId;
    let entry : ScheduleEntry = {
      id = entryId;
      date;
      mealType;
      mealId;
      customMealName;
      notes;
    };

    userData.scheduleEntries.add(entryId, entry);
    userData.nextScheduleEntryId += 1;
    entryId;
  };

  public query ({ caller }) func getScheduleEntries() : async [ScheduleEntry] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can get schedule entries");
    };

    getUserData(caller).scheduleEntries.values().toArray();
  };

  public query ({ caller }) func getScheduleEntriesByDateRange(startDate : Time.Time, endDate : Time.Time) : async [ScheduleEntry] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can get schedule entries");
    };

    let entries = getUserData(caller).scheduleEntries.values().toArray();
    entries.filter(
      func(entry) {
        entry.date >= startDate and entry.date <= endDate
      }
    );
  };

  public shared ({ caller }) func updateScheduleEntry(
    entryId : Nat,
    date : Time.Time,
    mealType : MealType,
    mealId : ?Nat,
    customMealName : ?Text,
    notes : ?Text,
  ) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update schedule entries");
    };

    let userData = getUserData(caller);
    switch (userData.scheduleEntries.get(entryId)) {
      case (?_existingEntry) {
        let updatedEntry : ScheduleEntry = {
          id = entryId;
          date;
          mealType;
          mealId;
          customMealName;
          notes;
        };
        userData.scheduleEntries.add(entryId, updatedEntry);
      };
      case (null) { Runtime.trap("Schedule entry not found") };
    };
  };

  public shared ({ caller }) func deleteScheduleEntry(entryId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete schedule entries");
    };

    getUserData(caller).scheduleEntries.remove(entryId);
  };
};
