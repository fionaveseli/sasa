import { cn } from "@/lib/utils";

type Tone = "violet" | "blue" | "amber" | "green" | "red" | "grey";

const tones: Record<Tone, string> = {
  violet: "bg-violet-50 text-violet-700 ring-violet-200",
  blue: "bg-sky-50 text-sky-700 ring-sky-200",
  amber: "bg-amber-50 text-amber-700 ring-amber-200",
  green: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  red: "bg-rose-50 text-rose-700 ring-rose-200",
  grey: "bg-surface text-subtle ring-line",
};

const dots: Record<Tone, string> = {
  violet: "bg-violet-500",
  blue: "bg-sky-500",
  amber: "bg-amber-500",
  green: "bg-emerald-500",
  red: "bg-rose-500",
  grey: "bg-subtle/60",
};

const statuses: Record<string, { label: string; tone: Tone }> = {
  draft: { label: "Draft", tone: "grey" },
  registering: { label: "Registering", tone: "violet" },
  upcoming: { label: "Upcoming", tone: "violet" },
  active: { label: "In progress", tone: "blue" },
  in_progress: { label: "In progress", tone: "blue" },
  scheduled: { label: "Scheduled", tone: "amber" },
  pending: { label: "Pending", tone: "grey" },
  completed: { label: "Completed", tone: "green" },
  finished: { label: "Finished", tone: "green" },
  disputed: { label: "Disputed", tone: "red" },
  cancelled: { label: "Cancelled", tone: "red" },
};

/** One look for every tournament and match status in the app. */
export function StatusBadge({
  status,
  className,
}: {
  status: string;
  className?: string;
}) {
  const key = status?.toLowerCase().replace(/\s+/g, "_") ?? "";
  const { label, tone } = statuses[key] ?? {
    label: status ? status.charAt(0).toUpperCase() + status.slice(1).replace(/_/g, " ") : "Unknown",
    tone: "grey" as Tone,
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset",
        tones[tone],
        className,
      )}
    >
      <span aria-hidden="true" className={cn("h-1.5 w-1.5 rounded-full", dots[tone])} />
      {label}
    </span>
  );
}

export default StatusBadge;
