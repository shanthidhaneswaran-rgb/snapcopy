import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export type UserId = string;
export type Timestamp = bigint;
export type PrintColor = string;
export type OrderStatus = string;
export type PrintSide = string;
export interface User {
    userId: UserId;
    createdAt: Timestamp;
}
export interface Order {
    status: OrderStatus;
    userId: UserId;
    createdAt: Timestamp;
    fileBlob: ExternalBlob;
    description: string;
    fileName: string;
    orderId: OrderId;
    printColor: PrintColor;
    printSide: PrintSide;
}
export type OrderId = string;
export interface backendInterface {
    createOrder(userId: UserId, fileBlob: ExternalBlob, fileName: string, description: string, printColor: PrintColor, printSide: PrintSide): Promise<OrderId>;
    getAllOrders(): Promise<Array<Order>>;
    getOrCreateUser(userId: UserId): Promise<User>;
    getOrdersByUser(userId: UserId): Promise<Array<Order>>;
    updateOrderStatus(orderId: OrderId): Promise<void>;
}
