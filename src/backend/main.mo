import Types "types/orders";
import OrdersApi "mixins/orders-api";
import MixinObjectStorage "mo:caffeineai-object-storage/Mixin";
import Map "mo:core/Map";

actor {
  let orders = Map.empty<Types.OrderId, Types.Order>();
  let users  = Map.empty<Types.UserId, Types.User>();
  var nextOrderId = { var value : Nat = 0 };

  include MixinObjectStorage();
  include OrdersApi(orders, users, nextOrderId);
};
