import { Clock, Hash } from "lucide-react";
import Link from "next/link";
import type { Match } from "@/api/tournamentService";
import { Button } from "@/components/ui/button";
import { TeamCrest } from "@/components/team-avatar";

interface MatchCardProps {
  match: Match;
}

export default function MatchCard({ match }: MatchCardProps) {
  const date = new Date(match.scheduled_time);
  const weekday = date.toLocaleDateString("en-GB", { weekday: "short" });
  const day = date.getDate();
  const month = date.toLocaleDateString("en-GB", { month: "short" });
  const time = date.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className="flex flex-col gap-5 rounded-2xl border border-line bg-white p-5 shadow-soft md:flex-row md:items-center">
      <div className="flex items-center gap-4 md:border-r md:border-line md:pr-6">
        <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-2xl bg-plum text-white">
          <span className="text-[11px] uppercase tracking-wide text-white/60">{weekday}</span>
          <span className="text-2xl font-semibold leading-none">{day}</span>
          <span className="text-[11px] uppercase tracking-wide text-lime">{month}</span>
        </div>
        <div className="text-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-subtle">Next match</p>
          <p className="flex items-center gap-1.5 text-ink">
            <Clock className="h-3.5 w-3.5 text-subtle" /> {time}
          </p>
          <p className="flex items-center gap-1.5 text-ink">
            <Hash className="h-3.5 w-3.5 text-subtle" /> Match #{match.match_number}, round {match.round_number}
          </p>
        </div>
      </div>

      <div className="flex min-w-0 flex-1 items-center justify-center gap-3">
        <div className="flex min-w-0 flex-1 items-center justify-end gap-2.5">
          <span className="truncate text-right font-semibold text-ink">{match.team1?.name ?? "TBD"}</span>
          <TeamCrest name={match.team1?.name ?? "TBD"} className="h-10 w-10 rounded-xl" />
        </div>
        <span className="shrink-0 rounded-full bg-surface px-2.5 py-1 text-xs font-semibold text-subtle">
          VS
        </span>
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <TeamCrest name={match.team2?.name ?? "TBD"} className="h-10 w-10 rounded-xl" />
          <span className="truncate font-semibold text-ink">{match.team2?.name ?? "TBD"}</span>
        </div>
      </div>

      <Button asChild variant="accent" className="md:w-auto">
        <Link href={`/dashboard/tournaments/${match.tournament_id}`}>
          View tournament
        </Link>
      </Button>
    </div>
  );
}
