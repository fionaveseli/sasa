"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join("");

/** A team's crest, or its initials on purple when there is no logo. */
export function TeamCrest({
  name,
  logo,
  className,
}: {
  name: string;
  logo?: string | null;
  className?: string;
}) {
  const [broken, setBroken] = useState(false);

  if (logo && !broken) {
    return (
      <img
        src={logo}
        alt=""
        onError={() => setBroken(true)}
        className={cn("h-12 w-12 shrink-0 rounded-2xl object-cover", className)}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-sm font-semibold text-lime",
        className,
      )}
    >
      {initials(name)}
    </span>
  );
}

const avatarTones = [
  "bg-violet-100 text-violet-700",
  "bg-lime/50 text-plum",
  "bg-sky-100 text-sky-700",
  "bg-amber-100 text-amber-700",
  "bg-rose-100 text-rose-700",
  "bg-emerald-100 text-emerald-700",
];

/** A person's initials in a small circle. */
export function PersonAvatar({ name, className }: { name: string; className?: string }) {
  const tone = avatarTones[[...name].reduce((sum, c) => sum + c.charCodeAt(0), 0) % avatarTones.length];
  return (
    <span
      title={name}
      className={cn(
        "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold ring-2 ring-white",
        tone,
        className,
      )}
    >
      {initials(name)}
    </span>
  );
}

/** Overlapping initials for a list of people. */
export function AvatarStack({ names, max = 4 }: { names: string[]; max?: number }) {
  const shown = names.slice(0, max);
  const extra = names.length - shown.length;
  return (
    <div className="flex -space-x-2">
      {shown.map((name) => (
        <PersonAvatar key={name} name={name} />
      ))}
      {extra > 0 && (
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-surface text-xs font-medium text-subtle ring-2 ring-white">
          +{extra}
        </span>
      )}
    </div>
  );
}
