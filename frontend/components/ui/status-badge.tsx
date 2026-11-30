import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export type StatusVariant = "success" | "warning" | "danger" | "info" | "neutral";

const statusStyles: Record<StatusVariant, string> = {
    success: "bg-status-success-bg text-status-success border-transparent",
    warning: "bg-status-warning-bg text-status-warning border-transparent",
    danger: "bg-status-danger-bg text-status-danger border-transparent",
    info: "bg-status-info-bg text-status-info border-transparent",
    neutral: "bg-status-neutral-bg text-status-neutral border-transparent",
};

interface StatusBadgeProps {
    status: StatusVariant;
    label: string;
    className?: string;
}

export function StatusBadge({ status, label, className }: StatusBadgeProps) {
    return (
        <Badge
            variant="outline"
            className={cn("font-medium", statusStyles[status], className)}
        >
            {label}
        </Badge>
    );
}