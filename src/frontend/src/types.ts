import type { ExternalBlob } from "./backend";

export type OrderStatus = "pending" | "accepted" | "printing" | "completed";

export interface Order {
  orderId: string;
  userId: string;
  fileBlob: ExternalBlob;
  fileName: string;
  description: string;
  printColor: string;
  printSide: string;
  status: OrderStatus;
  createdAt: bigint;
}

export interface User {
  userId: string;
  createdAt: bigint;
}

export const STATUS_FLOW: OrderStatus[] = [
  "pending",
  "accepted",
  "printing",
  "completed",
];

export function nextStatus(current: OrderStatus): OrderStatus | null {
  const idx = STATUS_FLOW.indexOf(current);
  if (idx === -1 || idx === STATUS_FLOW.length - 1) return null;
  return STATUS_FLOW[idx + 1];
}
