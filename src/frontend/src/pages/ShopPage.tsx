import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ExternalLink, Loader2, Package, Printer } from "lucide-react";
import { useState } from "react";
import { StatusBadge } from "../components/StatusBadge";
import { useAllOrders, useUpdateOrderStatus } from "../hooks/useOrders";
import type { Order } from "../types";
import { nextStatus } from "../types";

function OrderRow({ order }: { order: Order }) {
  const updateStatus = useUpdateOrderStatus();
  const next = nextStatus(
    order.status as "pending" | "accepted" | "printing" | "completed",
  );

  const fileUrl = order.fileBlob.getDirectURL();
  const createdDate = new Date(
    Number(order.createdAt) / 1_000_000,
  ).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const truncatedUserId =
    order.userId.length > 12
      ? `${order.userId.slice(0, 6)}…${order.userId.slice(-6)}`
      : order.userId;

  return (
    <tr
      className="border-b border-border hover:bg-muted/30 transition-colors duration-150"
      data-ocid="shop-order-row"
    >
      <td className="px-4 py-3">
        <span className="font-mono text-xs text-muted-foreground bg-muted px-1.5 py-0.5 rounded">
          {order.orderId.slice(0, 8)}
        </span>
      </td>
      <td className="px-4 py-3 text-xs text-muted-foreground">{createdDate}</td>
      <td className="px-4 py-3">
        <span
          className="text-xs font-mono text-foreground/70 bg-muted/60 px-1.5 py-0.5 rounded"
          title={order.userId}
        >
          {truncatedUserId}
        </span>
      </td>
      <td className="px-4 py-3">
        <a
          href={fileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-sm text-primary hover:underline font-medium max-w-[160px] truncate"
          title={order.fileName}
          data-ocid="order-file-link"
        >
          <ExternalLink className="w-3 h-3 shrink-0" />
          <span className="truncate">{order.fileName}</span>
        </a>
      </td>
      <td className="px-4 py-3 max-w-[200px]">
        <p
          className="text-sm text-foreground truncate"
          title={order.description}
        >
          {order.description}
        </p>
      </td>
      <td className="px-4 py-3">
        <span className="inline-flex items-center gap-1 text-xs">
          <span
            className={`w-2 h-2 rounded-full ${order.printColor === "color" ? "bg-primary" : "bg-muted-foreground"}`}
          />
          {order.printColor === "color" ? "Color" : "B&W"}
        </span>
      </td>
      <td className="px-4 py-3 text-xs text-foreground/70">
        {order.printSide === "single" ? "Single" : "Double"}
      </td>
      <td className="px-4 py-3">
        <StatusBadge status={order.status} />
      </td>
      <td className="px-4 py-3">
        {next ? (
          <Button
            size="sm"
            variant="outline"
            className="text-xs h-7 px-2.5 border-primary/40 text-primary hover:bg-primary hover:text-primary-foreground transition-smooth"
            onClick={() => updateStatus.mutate(order.orderId)}
            disabled={updateStatus.isPending}
            data-ocid="advance-status-btn"
          >
            {updateStatus.isPending &&
            updateStatus.variables === order.orderId ? (
              <Loader2 className="w-3 h-3 animate-spin" />
            ) : (
              `→ ${next.charAt(0).toUpperCase() + next.slice(1)}`
            )}
          </Button>
        ) : (
          <span className="text-xs text-muted-foreground italic">Done</span>
        )}
      </td>
    </tr>
  );
}

function SkeletonRow() {
  return (
    <tr className="border-b border-border">
      {Array.from({ length: 9 }).map((_, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton
        <td key={i} className="px-4 py-3">
          <Skeleton className="h-4 w-full" />
        </td>
      ))}
    </tr>
  );
}

export default function ShopPage() {
  const { data: orders, isLoading, isError } = useAllOrders();
  const [search, setSearch] = useState("");

  const sorted = [...(orders ?? [])].sort(
    (a, b) => Number(b.createdAt) - Number(a.createdAt),
  );

  const filtered = search.trim()
    ? sorted.filter(
        (o) =>
          o.fileName.toLowerCase().includes(search.toLowerCase()) ||
          o.description.toLowerCase().includes(search.toLowerCase()) ||
          o.orderId.toLowerCase().includes(search.toLowerCase()) ||
          o.userId.toLowerCase().includes(search.toLowerCase()),
      )
    : sorted;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-1">
          <Printer className="w-5 h-5 text-primary" />
          <h1 className="text-2xl font-display font-semibold text-foreground">
            Shop Dashboard
          </h1>
        </div>
        <p className="text-sm text-muted-foreground">
          View and manage all incoming print orders
        </p>
      </div>

      {/* Search */}
      <div className="mb-4">
        <input
          type="search"
          placeholder="Search by file, description, or order ID…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full max-w-sm h-9 rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          data-ocid="shop-search-input"
        />
      </div>

      {/* Table card */}
      <div className="card-elevated rounded-lg overflow-hidden">
        <div className="px-5 py-3 bg-muted/40 border-b border-border flex items-center justify-between">
          <span className="text-sm font-medium text-foreground">
            {isLoading
              ? "Loading orders…"
              : `${filtered.length} order${filtered.length !== 1 ? "s" : ""}`}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/20">
                {[
                  "Order ID",
                  "Date",
                  "Customer",
                  "File",
                  "Description",
                  "Color",
                  "Side",
                  "Status",
                  "Action",
                ].map((col) => (
                  <th
                    key={col}
                    className="px-4 py-2.5 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide whitespace-nowrap"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading &&
                Array.from({ length: 5 }).map((_, i) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton rows
                  <SkeletonRow key={i} />
                ))}

              {!isLoading && isError && (
                <tr>
                  <td
                    colSpan={9}
                    className="px-4 py-10 text-center text-destructive text-sm"
                  >
                    Failed to load orders. Please refresh the page.
                  </td>
                </tr>
              )}

              {!isLoading && !isError && filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={9}
                    className="px-4 py-16 text-center"
                    data-ocid="shop-empty-state"
                  >
                    <div className="flex flex-col items-center gap-3">
                      <Package className="w-10 h-10 text-muted-foreground/50" />
                      <p className="font-medium text-foreground">
                        No orders yet
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {search
                          ? "No orders match your search."
                          : "Orders will appear here once customers submit print requests."}
                      </p>
                    </div>
                  </td>
                </tr>
              )}

              {!isLoading &&
                !isError &&
                filtered.map((order: Order) => (
                  <OrderRow key={order.orderId} order={order} />
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
