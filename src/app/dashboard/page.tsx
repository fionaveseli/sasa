"use client";

import { useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import BracketCard from "@/components/dashboard/bracket-placeholder";
import MatchCard from "@/components/dashboard/match-card";
import TeamCard from "@/components/dashboard/team-card";
import { getCurrentTeam } from "@/api/teamService";
import {
  getDashboardStats,
  getUpcomingMatches,
  getTournamentBracket,
  getCurrentTournament,
} from "@/api/tournamentService";
import type { Match, DashboardStats, BracketRound } from "@/api/tournamentService";
import type { Team } from "@/api/teamService";
import { MoonLoader } from "react-spinners";
import BannerCard from "@/components/dashboard/banner-card";
import { AppContext } from "@/context/app-context";
import StatsCard from "@/components/dashboard/stats-card";
import { PerformanceCard } from "@/components/dashboard/performance-card";

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [upcomingMatch, setUpcomingMatch] = useState<Match | null>(null);
  const [team, setTeam] = useState<Team | null>(null);
  const [bracket, setBracket] = useState<BracketRound[] | null>(null);
  const [bracketTitle, setBracketTitle] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const { user } = useContext(AppContext);
  const role = user?.role || "student";
  const formattedRole = role.replace(/_/g, " ");
  const userName = user?.fullName || "User";
  const title = `Hi ${userName} (${
    formattedRole.charAt(0).toUpperCase() + formattedRole.slice(1)
  })`;

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }

    const fetchDashboardData = async () => {
      try {
        let teamData = null;
        try {
          teamData = await getCurrentTeam();
          setTeam(teamData);
        } catch (teamError) {
          console.log("No team found for this user, continuing without team data");
        }

        let matchesData: Match[] = [];
        let bracketData: BracketRound[] = [];

        try {
          const data = await getCurrentTournament();
          const tournamentData = data?.tournaments?.[0] ?? null;
          if (tournamentData) {
            setBracketTitle(tournamentData.name);
            matchesData = await getUpcomingMatches();
            bracketData = await getTournamentBracket();
          }
        } catch (tournamentError) {
          console.log("No tournament found, continuing without tournament data");
        }

        if (matchesData.length > 0) {
          setUpcomingMatch(matchesData[0]);
        }

        setBracket(bracketData.length > 0 ? bracketData : null);

        try {
          const statsData = await getDashboardStats();
          setStats(statsData);
        } catch (statsError) {
          console.log("Could not get stats, using defaults");
          setStats({ wins: 0, totalMatches: 0, tournaments: 0 });
        }
      } catch (error: any) {
        console.error("Error fetching dashboard data:", error);

        if (error.response?.status === 401) {
          localStorage.removeItem("token");
          router.push("/login");
          return;
        }

        setError("Failed to load dashboard data. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [router]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[80vh] w-full">
        <MoonLoader size={20} color="#200936" />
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

  return (
    <div className="flex flex-col gap-5">
      <div className="grid min-h-fit grid-cols-1 gap-5 lg:grid-cols-4">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:col-span-3">
          <div className="col-span-1 sm:col-span-2 md:col-span-3">
            <BannerCard
              title={title}
              description="The tournament gates are open — are you ready?"
              button="Let's Play"
              role={role}
            />
          </div>
          <StatsCard
            title={team ? "No. of Wins" : "Matches Played"}
            value={stats?.wins.toString() || "0"}
          />
          <StatsCard
            title="Total Matches"
            value={stats?.totalMatches.toString() || "0"}
          />
          <StatsCard
            title="Tournaments"
            value={stats?.tournaments.toString() || "0"}
          />

          <div className="col-span-1 sm:col-span-2 md:col-span-3">
            {upcomingMatch ? (
              <MatchCard match={upcomingMatch} />
            ) : (
              <div className="rounded-2xl border border-dashed border-line bg-white/60 p-6 text-center text-sm text-subtle">
                No upcoming matches scheduled
              </div>
            )}
          </div>

          <div className="col-span-1 sm:col-span-2 md:col-span-3">
            {bracket ? (
              <BracketCard
                title={bracketTitle}
                rounds={bracket}
                href={
                  upcomingMatch
                    ? `/dashboard/tournaments/${upcomingMatch.tournament_id}`
                    : "/dashboard/tournaments"
                }
              />
            ) : (
              <div className="rounded-2xl border border-dashed border-line bg-white/60 p-6 text-center text-sm text-subtle">
                No bracket available
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-5 lg:col-span-1">
          <PerformanceCard
            label={team ? "Wins" : "Played"}
            stats={{
              wins: stats?.wins || 0,
              totalMatches: stats?.totalMatches || 0,
            }}
          />
          {team ? (
            <TeamCard team={team} />
          ) : (
            role === "student" && (
              <div className="rounded-2xl border border-dashed border-line bg-white/60 p-6 text-center text-sm text-subtle">
                You are not in a team yet
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
}
