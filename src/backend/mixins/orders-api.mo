import Types "../types/orders";
import OrdersLib "../lib/orders";
import Map "mo:core/Map";
import Time "mo:core/Time";
import Storage "mo:caffeineai-object-storage/Storage";

mixin (
  orders : Map.Map<Types.OrderId, Types.Order>,
  users : Map.Map<Types.UserId, Types.User>,
  nextOrderId : { var value : Nat },
) {

  /// Create a new print order. Returns the generated orderId.
  public shared func createOrder(
    userId : Types.UserId,
    fileBlob : Storage.ExternalBlob,
    fileName : Text,
    description : Text,
    printColor : Types.PrintColor,
    printSide : Types.PrintSide,
  ) : async Types.OrderId {
    let orderId = nextOrderId.value.toText();
    nextOrderId.value += 1;
    let args : Types.CreateOrderArgs = {
      userId;
      fileBlob;
      fileName;
      description;
      printColor;
      printSide;
    };
    OrdersLib.createOrder(orders, args, orderId, Time.now());
  };

  /// Get all orders for a given userId (customer order history).
  public shared query func getOrdersByUser(userId : Types.UserId) : async [Types.Order] {
    OrdersLib.getOrdersByUser(orders, userId);
  };

  /// Get all orders (shop dashboard).
  public shared query func getAllOrders() : async [Types.Order] {
    OrdersLib.getAllOrders(orders);
  };

  /// Advance a specific order's status one step.
  public shared func updateOrderStatus(orderId : Types.OrderId) : async () {
    OrdersLib.advanceOrderStatus(orders, orderId);
  };

  /// Register or retrieve a user on first login.
  public shared func getOrCreateUser(userId : Types.UserId) : async Types.User {
    OrdersLib.getOrCreateUser(users, userId, Time.now());
  };
};
