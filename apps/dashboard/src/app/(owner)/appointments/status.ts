import type { AppointmentStatus } from "@glamsite/shared/types";

/** Badge colours per status, shared by the list and calendar views. */
export const STATUS_STYLE: Record<AppointmentStatus, string> = {
  pending: "border-amber-200 bg-amber-50 text-amber-800",
  confirmed: "border-emerald-200 bg-emerald-50 text-emerald-800",
  completed: "border-black/10 bg-mist text-muted-foreground",
  cancelled: "border-black/10 bg-white text-muted-foreground line-through",
  no_show: "border-rose-200 bg-rose-50 text-rose-700",
  late: "border-orange-200 bg-orange-50 text-orange-700",
};

export const SHORT_STATUS: Record<AppointmentStatus, string> = {
  pending: "To confirm",
  confirmed: "Confirmed",
  completed: "Completed",
  cancelled: "Cancelled",
  no_show: "No-show",
  late: "Late",
};
