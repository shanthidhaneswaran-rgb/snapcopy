import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { FileText, LogIn, Package, Printer } from "lucide-react";
import { StatusBadge } from "../components/StatusBadge";
import { useCurrentUser } from "../hooks/useCurrentUser";
import { useMyOrders } from "../hooks/useOrders";
import type { Order } from "../types";

function formatDate(createdAt: bigint): string {
  const ms = Number(createdAt) / 1_000_000;
  return new Date(ms).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function OrderRow({ order }: { order: Order }) {
  return (
    <TableRow
      data-ocid="order-row"
      className="hover:bg-muted/40 transition-colors"
    >
      <TableCell className="font-mono text-xs text-muted-foreground max-w-[140px] truncate">
        {order.orderId.slice(0, 12)}…
      </TableCell>
      <TableCell>
        <div className="flex items-center gap-2 min-w-0">
          <FileText className="h-4 w-4 shrink-0 text-muted-foreground" />
          <span className="truncate text-sm font-medium text-foreground max-w-[160px]">
            {order.fileName}
          </span>
        </div>
      </TableCell>
      <TableCell className="max-w-[200px]">
        <p className="text-sm text-foreground truncate">{order.description}</p>
      </TableCell>
      <TableCell>
        <Badge variant="outline" className="text-xs whitespace-nowrap">
          {order.printColor === "color" ? "Color" : "B&W"}
        </Badge>
      </TableCell>
      <TableCell>
        <Badge variant="outline" className="text-xs whitespace-nowrap">
          {order.printSide === "double" ? "Double" : "Single"}
        </Badge>
      </TableCell>
      <TableCell>
        <StatusBadge status={order.status} />
      </TableCell>
      <TableCell className="text-sm text-muted-foreground whitespace-nowrap">
        {formatDate(order.createdAt)}
      </TableCell>
    </TableRow>
  );
}

function OrdersSkeleton() {
  return (
    <div className="space-y-2" data-ocid="orders-loading">
      {["sk-1", "sk-2", "sk-3", "sk-4"].map((id) => (
        <Skeleton key={id} className="h-12 w-full rounded-md" />
      ))}
    </div>
  );
}

function EmptyState() {
  return (
    <div
      className="flex flex-col items-center justify-center py-20 text-center"
      data-ocid="orders-empty"
    >
      <div className="mb-4 rounded-full bg-muted p-5">
        <Package className="h-8 w-8 text-muted-foreground" />
      </div>
      <h3 className="text-lg font-semibold text-foreground">No orders yet</h3>
      <p className="mt-1 text-sm text-muted-foreground max-w-xs">
        Once you upload a document and place a print request, your orders will
        appear here.
      </p>
      <Button className="mt-6" data-ocid="new-order-cta" asChild>
        <a href="/upload">
          <Printer className="mr-2 h-4 w-4" />
          Place Your First Order
        </a>
      </Button>
    </div>
  );
}

function SignInPrompt({ onLogin }: { onLogin: () => void }) {
  return (
    <div
      className="flex flex-col items-center justify-center py-20 text-center"
      data-ocid="signin-prompt"
    >
      <div className="mb-4 rounded-full bg-muted p-5">
        <LogIn className="h-8 w-8 text-muted-foreground" />
      </div>
      <h3 className="text-lg font-semibold text-foreground">
        Sign in to view your orders
      </h3>
      <p className="mt-1 text-sm text-muted-foreground max-w-xs">
        You need to be signed in to see your print order history.
      </p>
      <Button className="mt-6" onClick={onLogin} data-ocid="signin-btn">
        <LogIn className="mr-2 h-4 w-4" />
        Sign In
      </Button>
    </div>
  );
}

export default function OrdersPage() {
  const { isAuthenticated, login } = useCurrentUser();
  const { data: orders, isLoading } = useMyOrders();

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Page header */}
      <div className="mb-6">
        <h1 className="text-2xl font-display font-semibold text-foreground">
          My Orders
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Track the status of your print requests.
        </p>
      </div>

      <Card className="card-elevated">
        <CardHeader className="border-b border-border pb-4">
          <CardTitle className="text-base font-semibold text-foreground flex items-center gap-2">
            <Package className="h-4 w-4 text-primary" />
            Order History
            {orders && orders.length > 0 && (
              <span className="ml-auto text-xs font-normal text-muted-foreground">
                {orders.length} {orders.length === 1 ? "order" : "orders"}
              </span>
            )}
          </CardTitle>
        </CardHeader>

        <CardContent className="p-0">
          {!isAuthenticated ? (
            <SignInPrompt onLogin={login} />
          ) : isLoading ? (
            <div className="p-6">
              <OrdersSkeleton />
            </div>
          ) : !orders || orders.length === 0 ? (
            <EmptyState />
          ) : (
            <div className="overflow-x-auto">
              <Table data-ocid="orders-table">
                <TableHeader>
                  <TableRow className="bg-muted/40 hover:bg-muted/40">
                    <TableHead className="text-xs font-semibold text-muted-foreground uppercase tracking-wide w-[130px]">
                      Order ID
                    </TableHead>
                    <TableHead className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                      File
                    </TableHead>
                    <TableHead className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                      Description
                    </TableHead>
                    <TableHead className="text-xs font-semibold text-muted-foreground uppercase tracking-wide w-[90px]">
                      Color
                    </TableHead>
                    <TableHead className="text-xs font-semibold text-muted-foreground uppercase tracking-wide w-[90px]">
                      Sides
                    </TableHead>
                    <TableHead className="text-xs font-semibold text-muted-foreground uppercase tracking-wide w-[120px]">
                      Status
                    </TableHead>
                    <TableHead className="text-xs font-semibold text-muted-foreground uppercase tracking-wide w-[110px]">
                      Date
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orders.map((order) => (
                    <OrderRow key={order.orderId} order={order} />
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
