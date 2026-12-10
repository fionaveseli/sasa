"use client";

import CreateTeamModal from "@/components/modal/create-team-modal";
import LeaveTeamModal from "@/components/modal/leave-team-modal";
import { Button } from "@/components/ui/button";
import { getCurrentUser } from "@/api/userService";
import { getCurrentTeam } from "@/api/teamService";
import { getCurrentTournament, getTournamentMatches } from "@/api/tournamentService";
import type { Match } from "@/api/tournamentService";
import type { Team } from "@/api/teamService";
import { Calendar, Trophy, Users } from "lucide-react";
import { StatTile } from "@/components/stat-tile";
import { PersonAvatar, TeamCrest } from "@/components/team-avatar";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function TeamPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [team, setTeam] = useState<Team | null>(null);
  const [upcomingMatches, setUpcomingMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isUniversityManager, setIsUniversityManager] = useState(false);
  const router = useRouter();

  const handleTeamLeave = () => {
    setTeam(null);
    router.push("/dashboard/teams");
  };

  useEffect(() => {
    // Check if user is logged in
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }

    const fetchTeamData = async () => {
      try {
        // First check if user is a university manager
        const userData = await getCurrentUser();
        const userRole = userData.user?.role;

        if (userRole === "university_manager") {
          setIsUniversityManager(true);
          setLoading(false);
          return;
        }

        const teamData = await getCurrentTeam();

        if (teamData) {
          setTeam(teamData);

          const data = await getCurrentTournament();
          const tournamentData = data?.tournaments?.[0] ?? null;
          if (tournamentData) {
            const matches = await getTournamentMatches(tournamentData.id);
            const teamMatches = matches.filter(
              (match: Match) =>
                (match.team1_id === teamData.id ||
                  match.team2_id === teamData.id) &&
                new Date(match.scheduled_time) > new Date() &&
                match.status === "scheduled",
            );
            teamMatches.sort(
              (a: Match, b: Match) =>
                new Date(a.scheduled_time).getTime() -
                new Date(b.scheduled_time).getTime(),
            );
            setUpcomingMatches(teamMatches);
          }
        } else {
          setTeam(null);
        }
      } catch (error: any) {
        console.error("Error fetching team data:", error);

        // If we get a 401 error, the token is invalid
        if (error.response?.status === 401) {
          localStorage.removeItem("token");
          router.push("/login");
          return;
        }

        // Don't set error for users not in a team - we'll handle this in the UI
        if (error.message === "User is not a member of any team") {
          // Just set team to null without showing an error
          setTeam(null);
          setLoading(false);
          return;
        }

        setError("Failed to load team data. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchTeamData();
  }, [router]);

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center text-subtle">
        Loading your team…
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="bg-red-50 p-4 rounded-md text-red-600">
          <p>{error}</p>
        </div>
      </div>
    );
  }

  if (isUniversityManager) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4 text-center">
        <p className="text-lg text-ink">
          As a university manager you don't play in a team.
        </p>
        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={() => router.push("/dashboard/teams")}
          >
            Manage Teams
          </Button>
        </div>
      </div>
    );
  }

  if (!team) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4 text-center">
        <p className="text-lg text-ink">You're not in a team yet.</p>
        <div className="flex gap-3">
          <Button variant="accent" onClick={() => setIsModalOpen(true)}>Create team</Button>
          <Button
            variant="outline"
            onClick={() => router.push("/dashboard/teams")}
          >
            Browse teams
          </Button>
        </div>
        <CreateTeamModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
        />
      </div>
    );
  }

  // Format dates for upcoming matches
  const formatMatchDate = (dateString: string) => {
    const date = new Date(dateString);
    return (
      date.toLocaleDateString("en-US", {
        day: "numeric",
        month: "short",
      }) +
      " " +
      date.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      })
    );
  };

  // Count wins for this team
  const getWins = () => {
    // Either use the wins property if available, or default to 0
    return team?.wins || 0;
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="relative overflow-hidden rounded-3xl bg-plum p-6 text-white sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-primary blur-3xl"
        />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <TeamCrest
              name={team.name}
              logo={team.logo}
              className="h-20 w-20 rounded-3xl ring-4 ring-white/10"
            />
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-lime">Your team</p>
              <h1 className="text-3xl font-semibold tracking-tight">{team.name}</h1>
              <p className="mt-1 max-w-xl text-sm text-white/70">
                {team.bio || `Team ${team.name}`}
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            className="border-white/20 bg-white/10 text-white hover:bg-white/20"
            onClick={() => setIsModalOpen(true)}
          >
            Leave team
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatTile icon={Trophy} tone="lime" label="Tournament wins" value={getWins()} />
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

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-line bg-white p-5 shadow-soft">
          <h2 className="mb-4 text-lg font-semibold text-ink">Members</h2>
          <ul className="flex flex-col divide-y divide-line">
            {team.players.map((player) => (
              <li key={player.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                <PersonAvatar name={player.fullName} className="h-10 w-10 ring-0" />
                <div className="min-w-0">
                  <p className="truncate font-medium text-ink">{player.fullName}</p>
                  <p className="truncate text-sm text-subtle">{player.email}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-2xl border border-line bg-white p-5 shadow-soft">
          <h2 className="mb-4 text-lg font-semibold text-ink">Upcoming matches</h2>
          {upcomingMatches.length === 0 ? (
            <p className="rounded-xl bg-surface p-6 text-center text-sm text-subtle">
              No matches scheduled right now.
            </p>
          ) : (
            <ul className="flex flex-col gap-3">
              {upcomingMatches.slice(0, 4).map((match) => {
                const opponent =
                  match.team1_id === team.id ? match.team2 : match.team1;
                return (
                  <li
                    key={match.id}
                    className="flex items-center justify-between gap-3 rounded-xl bg-surface px-4 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-ink">
                        vs {opponent?.name ?? "TBD"}
                      </p>
                      <p className="text-sm text-subtle">
                        Round {match.round_number}, match #{match.match_number}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-white px-3 py-1 text-sm font-medium text-primary ring-1 ring-inset ring-line">
                      {formatMatchDate(match.scheduled_time)}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      <LeaveTeamModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        teamName={team.name}
        teamId={team.id}
        onSuccess={handleTeamLeave}
      />
    </div>
  );
}
