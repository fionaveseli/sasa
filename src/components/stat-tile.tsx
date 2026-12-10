import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatTileProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  tone?: "violet" | "lime" | "plum";
  className?: string;
}

const iconTones = {
  violet: "bg-primary/10 text-primary",
  lime: "bg-lime/40 text-plum",
  plum: "bg-plum text-lime",
};

/** A number with its label and an icon, for the stat rows. */
export function StatTile({ label, value, icon: Icon, tone = "violet", className }: StatTileProps) {
  return (
    <div
      className={cn(
        "flex items-center gap-4 rounded-2xl border border-line bg-white p-4 shadow-soft",
        className,
      )}
    >
      <span
        className={cn(
          "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl",
          iconTones[tone],
        )}
      >
        <Icon className="h-5 w-5" />
      </span>
      <div className="min-w-0">
        <p className="truncate text-2xl font-semibold leading-tight tabular-nums text-ink">
          {value}
        </p>
        <p className="truncate text-sm text-subtle">{label}</p>
      </div>
    </div>
  );
}

export default StatTile;
