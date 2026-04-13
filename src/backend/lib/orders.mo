import Types "../types/orders";
import Map "mo:core/Map";
import Iter "mo:core/Iter";
import Runtime "mo:core/Runtime";

module {
  public type Order = Types.Order;
  public type User = Types.User;
  public type CreateOrderArgs = Types.CreateOrderArgs;

  /// Create a new order and store it. Returns the generated orderId.
  public func createOrder(
    orders : Map.Map<Types.OrderId, Order>,
    args : CreateOrderArgs,
    orderId : Types.OrderId,
    createdAt : Types.Timestamp,
  ) : Types.OrderId {
    let order : Order = {
      orderId;
      userId = args.userId;
      fileBlob = args.fileBlob;
      fileName = args.fileName;
      description = args.description;
      printColor = args.printColor;
      printSide = args.printSide;
      status = "pending";
      createdAt;
    };
    orders.add(orderId, order);
    orderId;
  };

  /// Return all orders belonging to a given userId.
  public func getOrdersByUser(
    orders : Map.Map<Types.OrderId, Order>,
    userId : Types.UserId,
  ) : [Order] {
    orders.values().filter(func(o : Order) : Bool { o.userId == userId }).toArray(
      
    );
  };

  /// Return every order in the store (for shop dashboard).
  public func getAllOrders(orders : Map.Map<Types.OrderId, Order>) : [Order] {
    orders.values().toArray();
  };

  /// Advance order status one step: pending→accepted→printing→completed.
  /// Traps if orderId not found or already completed.
  public func advanceOrderStatus(
    orders : Map.Map<Types.OrderId, Order>,
    orderId : Types.OrderId,
  ) : () {
    let order = switch (orders.get(orderId)) {
      case (?o) o;
      case null Runtime.trap("Order not found: " # orderId);
    };
    let updated : Order = { order with status = nextStatus(order.status) };
    orders.add(orderId, updated);
  };

  /// Return next status in the sequence, or trap on invalid/completed.
  public func nextStatus(current : Types.OrderStatus) : Types.OrderStatus {
    switch (current) {
      case "pending"  "accepted";
      case "accepted" "printing";
      case "printing" "completed";
      case "completed" Runtime.trap("Order is already completed");
      case _ Runtime.trap("Unknown status: " # current);
    };
  };

  /// Create or retrieve a user record. Returns the user.
  public func getOrCreateUser(
    users : Map.Map<Types.UserId, User>,
    userId : Types.UserId,
    createdAt : Types.Timestamp,
  ) : User {
    switch (users.get(userId)) {
      case (?u) u;
      case null {
        let user : User = { userId; createdAt };
        users.add(userId, user);
        user;
      };
    };
  };
};
