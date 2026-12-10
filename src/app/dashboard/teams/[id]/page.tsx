"use client";

import LeaveTeamModal from "@/components/modal/leave-team-modal";
import { Button } from "@/components/ui/button";
import { getCurrentUser } from "@/api/userService";
import { getUniversities, getUniversityTeams } from "@/api/universityService";
import { getCurrentTournament, getTournamentMatches } from "@/api/tournamentService";
import type { Match } from "@/api/tournamentService";
import type { Team } from "@/api/teamService";
import { Calendar, Trophy, ChevronLeft, Users } from "lucide-react";
import { StatTile } from "@/components/stat-tile";
import { PersonAvatar, TeamCrest } from "@/components/team-avatar";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { MoonLoader } from "react-spinners";
import { use } from "react";

interface TeamPageProps {
  params: Promise<{ id: string }>;
}

export default function TeamPage({ params }: TeamPageProps) {
  const { id } = use(params);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [team, setTeam] = useState<Team | null>(null);
  const [upcomingMatches, setUpcomingMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isTeamMember, setIsTeamMember] = useState(false);
  const router = useRouter();

  const handleTeamLeave = () => {
    setTeam(null);
    router.push("/dashboard/teams");
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }

    const fetchTeamData = async () => {
      try {
        if (!id) return;

        const userData = await getCurrentUser();
        const { universities } = await getUniversities();

        // Search all universities for the team with this id
        let foundTeam: Team | null = null;
        for (const university of universities) {
          const { teams } = await getUniversityTeams(university.id);
          const match = teams.find((t: Team) => t.id === Number(id));
          if (match) {
            foundTeam = match;
            break;
          }
        }

        if (!foundTeam) {
          throw new Error("Team not found");
        }

        setTeam(foundTeam);

        const isMember = foundTeam.players.some(
          (player) => player.email === userData.user.email,
        );
        setIsTeamMember(isMember);

        // Fetch upcoming matches for this team
        try {
          const data = await getCurrentTournament();
          const tournament = data?.tournaments?.[0] ?? null;
          if (tournament) {
            const matches = await getTournamentMatches(tournament.id);
            const teamMatches = matches.filter(
              (match) =>
                (match.team1_id === Number(id) ||
                  match.team2_id === Number(id)) &&
                new Date(match.scheduled_time) > new Date() &&
                match.status === "scheduled",
            );
            teamMatches.sort(
              (a, b) =>
                new Date(a.scheduled_time).getTime() -
                new Date(b.scheduled_time).getTime(),
            );
            setUpcomingMatches(teamMatches);
          }
        } catch {
          // no tournament, skip
        }
      } catch (error: any) {
        console.error("Error fetching team data:", error);
        setError("Failed to load team data.");
      } finally {
        setLoading(false);
      }
    };

    fetchTeamData();
  }, [id, router]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[80vh] w-full">
        <MoonLoader size={20} color="#200936" />
      </div>
    );
  }

  if (error || !team) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4">
        <p className="text-lg">{error || "Team not found."}</p>
        <Button
          variant="outline"
          onClick={() => router.push("/dashboard/teams")}
        >
          Back to Teams
        </Button>
      </div>
    );
  }

  const formatMatchDate = (dateString: string) => {
    const date = new Date(dateString);
    return (
      date.toLocaleDateString("en-US", { day: "numeric", month: "short" }) +
      " " +
      date.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      })
    );
  };

  return (
    <div className="flex flex-col gap-6">
      <button
        type="button"
        onClick={() => router.push("/dashboard/teams")}
        className="inline-flex w-fit items-center gap-1 text-sm font-medium text-subtle hover:text-primary"
      >
        <ChevronLeft className="h-4 w-4" /> All teams
      </button>

      <div className="relative overflow-hidden rounded-3xl bg-plum p-6 text-white sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-primary blur-3xl"
        />
        <div className="relative flex items-center gap-4">
          <TeamCrest
            name={team.name}
            logo={team.logo}
            className="h-20 w-20 rounded-3xl ring-4 ring-white/10"
          />
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-lime">Team</p>
            <h1 className="text-3xl font-semibold tracking-tight">{team.name}</h1>
            <p className="mt-1 max-w-xl text-sm text-white/70">
              {team.bio || `Team ${team.name}`}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatTile icon={Trophy} tone="lime" label="Tournament wins" value={team.wins || 0} />
        <StatTile icon={Users} label="Players" value={team.players.length} />
        <StatTile
          icon={Calendar}
          tone="plum"
          label="Next match"
          value={
            upcomingMatches.length > 0
              ? formatMatchDate(upcomingMatches[0].scheduled_time)
              : "–"
          }
        />
      </div>

      <section className="rounded-2xl border border-line bg-white p-5 shadow-soft">
        <h2 className="mb-4 text-lg font-semibold text-ink">Members</h2>
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {team.players.map((player) => (
            <li key={player.id} className="flex items-center gap-3 rounded-xl bg-surface p-3">
              <PersonAvatar name={player.fullName} className="h-10 w-10 ring-0" />
              <div className="min-w-0">
                <p className="truncate font-medium text-ink">{player.fullName}</p>
                <p className="truncate text-sm text-subtle">{player.email}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {isTeamMember && (
        <>
          <Button
            variant="outline"
            className="w-fit"
            onClick={() => setIsModalOpen(true)}
          >
            Leave team
          </Button>

          <LeaveTeamModal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            teamName={team.name}
            teamId={team.id}
            onSuccess={handleTeamLeave}
          />
        </>
      )}
    </div>
  );
}
