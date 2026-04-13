import Common "common";
import Storage "mo:caffeineai-object-storage/Storage";

module {
  public type UserId = Common.UserId;
  public type OrderId = Common.OrderId;
  public type Timestamp = Common.Timestamp;

  public type PrintColor = Text; // "color" | "bw"
  public type PrintSide = Text;  // "single" | "double"
  public type OrderStatus = Text; // "pending" | "accepted" | "printing" | "completed"

  public type Order = {
    orderId : OrderId;
    userId : UserId;
    fileBlob : Storage.ExternalBlob;
    fileName : Text;
    description : Text;
    printColor : PrintColor;
    printSide : PrintSide;
    status : OrderStatus;
    createdAt : Timestamp;
  };

  public type User = {
    userId : UserId;
    createdAt : Timestamp;
  };

  public type CreateOrderArgs = {
    userId : UserId;
    fileBlob : Storage.ExternalBlob;
    fileName : Text;
    description : Text;
    printColor : PrintColor;
    printSide : PrintSide;
  };
};
