import Link from "next/link";
import type { Team } from "@/api/teamService";
import { Button } from "@/components/ui/button";
import { AvatarStack, TeamCrest } from "@/components/team-avatar";

interface TeamCardProps {
  team: Team;
}

export default function TeamCard({ team }: TeamCardProps) {
  const members = team.players.map((player) => player.fullName);

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 shadow-soft">
      <p className="text-xs font-medium uppercase tracking-wide text-subtle">Your team</p>
      <div className="flex items-center gap-3">
        <TeamCrest name={team.name} logo={team.logo} className="h-14 w-14" />
        <div className="min-w-0">
          <p className="truncate text-lg font-semibold text-ink">{team.name}</p>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium capitalize text-emerald-700">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            {team.status}
          </span>
        </div>
      </div>
      <div className="flex items-center justify-between gap-3">
        <AvatarStack names={members} />
        <span className="text-sm text-subtle">
          {members.length} {members.length === 1 ? "member" : "members"}
        </span>
      </div>
      <Button asChild variant="outline" className="w-full">
        <Link href="/dashboard/team-page">View team page</Link>
      </Button>
    </div>
  );
}
