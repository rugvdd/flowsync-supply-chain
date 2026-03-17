type Status = "Available" | "Shortage" | "Coming Soon" | "Delayed" | "Not Available";

const statusClasses: Record<string, string> = {
  Available: "status-available",
  Shortage: "status-shortage",
  "Coming Soon": "status-coming-soon",
  Delayed: "status-delayed",
  "Not Available": "status-shortage",
};

export function StatusBadge({ status }: { status: Status | string }) {
  return (
    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium ${statusClasses[status] || "status-coming-soon"}`}>
      {status}
    </span>
  );
}
