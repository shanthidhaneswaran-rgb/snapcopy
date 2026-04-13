import type { OrderStatus } from "../types";

interface StatusBadgeProps {
  status: OrderStatus | string;
  className?: string;
}

const STATUS_CONFIG: Record<string, { label: string; className: string }> = {
  pending: { label: "Pending", className: "status-badge status-pending" },
  accepted: { label: "Accepted", className: "status-badge status-accepted" },
  printing: { label: "Printing", className: "status-badge status-printing" },
  completed: { label: "Completed", className: "status-badge status-completed" },
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status] ?? {
    label: status,
    className: "status-badge bg-muted text-muted-foreground",
  };

  return (
    <span
      className={`${config.className} ${className ?? ""}`}
      data-ocid={`status-badge-${status}`}
    >
      {config.label}
    </span>
  );
}
