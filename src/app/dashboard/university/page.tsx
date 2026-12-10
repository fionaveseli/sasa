"use client";

import { Trophy, Calendar, Users, Heart } from "lucide-react";
import { useEffect, useState } from "react";
import { getCurrentUser } from "@/api/userService";
import { getUniversities, getUniversityTeams } from "@/api/universityService";
import type { University } from "@/api/universityService";
import type { Team } from "@/api/teamService";
import CreateTeamModal from "@/components/modal/create-team-modal";
import { useUniversityMatches } from "@/hooks/use-university-matches";
import { MoonLoader } from "react-spinners";
import TabContentTransition from "@/components/university/university-animation";
import { Bracket } from "@/components/bracket";
import { StatTile } from "@/components/stat-tile";
import { TeamCrest } from "@/components/team-avatar";

export default function UniversityPage() {
  const [university, setUniversity] = useState<University | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { bracket, bracketTitle, nextMatch, votes } = useUniversityMatches(
    university?.id,
  );
  const [teams, setTeams] = useState<Team[]>([]);
  const [activeTab, setActiveTab] = useState("bracket");
  const [isCreateTeamModalOpen, setIsCreateTeamModalOpen] = useState(false);

  useEffect(() => {
    const fetchUniversityData = async () => {
      try {
        const userResponse = await getCurrentUser();
        const universityId = userResponse.user?.universityId;

        if (!universityId) {
          setError("You are not associated with any university");
          setLoading(false);
          return;
        }

        const { universities } = await getUniversities();
        const universityData = universities.find(
          (uni) => uni.id === universityId,
        );
        if (!universityData) {
          setError("University not found");
          setLoading(false);
          return;
        }

        setUniversity(universityData);

        const { teams: fetchedTeams } = await getUniversityTeams(universityId);
        setTeams(fetchedTeams);

        setLoading(false);
      } catch (err) {
        console.error("Error fetching university data:", err);
        setError("Failed to load university data");
        setLoading(false);
      }
    };

    fetchUniversityData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[80vh] w-full">
        <MoonLoader size={20} color="#200936" />
      </div>
    );
  }

  if (error) {
    return <div className="p-4 text-red-500">{error}</div>;
  }

  if (!university) {
    return <div className="p-4">No university data available</div>;
  }

  const ranked = [...teams].sort((a, b) => (votes[b.id] ?? 0) - (votes[a.id] ?? 0));
  const topVotes = Math.max(1, ...teams.map((team) => votes[team.id] ?? 0));
  const topTeam = [...teams].sort((a, b) => (b.wins || 0) - (a.wins || 0))[0];

  const renderTeamsTab = () => (
    <TabContentTransition>
      {teams.length === 0 ? (
        <p className="rounded-xl bg-surface p-6 text-center text-sm text-subtle">
          No teams have signed up yet.
        </p>
      ) : (
        <div className="flex flex-col gap-3">
          {topTeam && (
            <div className="flex items-center justify-between gap-3 rounded-xl bg-plum p-4 text-white">
              <div className="flex items-center gap-3">
                <TeamCrest name={topTeam.name} logo={topTeam.logo} className="h-10 w-10 rounded-xl" />
                <div>
                  <p className="text-xs uppercase tracking-wide text-white/60">Top team</p>
                  <p className="font-semibold">{topTeam.name}</p>
                </div>
              </div>
              <span className="flex items-center gap-1.5 rounded-full bg-lime px-3 py-1 text-sm font-semibold text-plum">
                <Trophy className="h-4 w-4" /> {topTeam.wins || 0} wins
              </span>
            </div>
          )}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {teams.map((team) => (
              <div
                key={team.id}
                className="flex items-center gap-3 rounded-xl border border-line bg-white p-3"
              >
                <TeamCrest name={team.name} logo={team.logo} className="h-10 w-10 rounded-xl" />
                <div className="min-w-0">
                  <p className="truncate font-medium text-ink">{team.name}</p>
                  <p className="text-xs text-subtle">
                    {team.players?.length ?? 0} members · {team.wins || 0} wins
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </TabContentTransition>
  );

  const renderBracketTab = () => (
    <TabContentTransition>
      {bracket.length > 0 ? (
        <div>
          <p className="mb-4 font-semibold text-ink">{bracketTitle || "Tournament bracket"}</p>
          <Bracket rounds={bracket} />
        </div>
      ) : (
        <p className="rounded-xl bg-surface p-6 text-center text-sm text-subtle">
          The bracket appears once a tournament starts.
        </p>
      )}
    </TabContentTransition>
  );

  const renderSupportTab = () => (
    <TabContentTransition>
      {teams.length === 0 ? (
        <p className="rounded-xl bg-surface p-6 text-center text-sm text-subtle">
          No teams signed yet.
        </p>
      ) : (
        <ol className="flex flex-col gap-2">
          {ranked.map((team, index) => (
            <li key={team.id} className="flex items-center gap-3">
              <span className="w-5 text-right text-sm tabular-nums text-subtle">{index + 1}</span>
              <TeamCrest name={team.name} logo={team.logo} className="h-8 w-8 rounded-lg" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2 text-sm">
                  <span className="truncate font-medium text-ink">{team.name}</span>
                  <span className="flex items-center gap-1 tabular-nums text-subtle">
                    <Heart className="h-3.5 w-3.5 text-rose-500" /> {votes[team.id] ?? 0}
                  </span>
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-surface">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${((votes[team.id] ?? 0) / topVotes) * 100}%` }}
                  />
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}
    </TabContentTransition>
  );

  const banner = university?.banner_color || "#4F1787";

  return (
    <div className="flex flex-col gap-6">
      <div
        className="relative overflow-hidden rounded-3xl p-6 text-white sm:p-8"
        style={{ background: `linear-gradient(135deg, ${banner} 0%, #200936 100%)` }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-lime/20 blur-3xl"
        />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
          <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-white/10 p-3 ring-1 ring-white/20 backdrop-blur">
            <img
              src={university?.logo || "/logo1.svg"}
              alt=""
              className="h-full w-full object-contain"
            />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-wide text-lime">
              Your university
            </p>
            <h1 className="text-3xl font-semibold tracking-tight">{university?.name}</h1>
            {university.bio && (
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/75">
                {university.bio}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatTile
          icon={Trophy}
          tone="lime"
          label="Tournament wins"
          value={teams.reduce((sum, team) => sum + (team.wins || 0), 0)}
        />
        <StatTile icon={Calendar} label="Next match" value={nextMatch || "–"} />
        <StatTile icon={Users} label="Teams signed" value={teams.length} />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0 rounded-2xl border border-line bg-white p-5 shadow-soft">
          <div className="mb-5 inline-flex rounded-full bg-surface p-1 ring-1 ring-inset ring-line">
            {["bracket", "teams", "support"].map((tab) => (
              <button
                key={tab}
                type="button"
                aria-pressed={activeTab === tab}
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition-all ${
                  activeTab === tab
                    ? "bg-white text-primary shadow-soft"
                    : "text-subtle hover:text-ink"
                }`}
                onClick={() => setActiveTab(tab)}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>
          {activeTab === "teams" && renderTeamsTab()}
          {activeTab === "bracket" && renderBracketTab()}
          {activeTab === "support" && renderSupportTab()}
        </div>

        <aside className="rounded-2xl border border-line bg-white p-5 shadow-soft">
          <p className="text-xs font-medium uppercase tracking-wide text-subtle">Fan favourites</p>
          <p className="mb-4 font-semibold text-ink">Most supported teams</p>
          <ol className="flex flex-col gap-3">
            {ranked.slice(0, 5).map((team, index) => (
              <li key={team.id} className="flex items-center gap-3">
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ${
                    index === 0 ? "bg-lime text-plum" : "bg-surface text-subtle"
                  }`}
                >
                  {index + 1}
                </span>
                <span className="min-w-0 flex-1 truncate text-sm text-ink">{team.name}</span>
                <span className="flex items-center gap-1 text-sm tabular-nums text-subtle">
                  <Heart className="h-3.5 w-3.5 text-rose-500" />
                  {votes[team.id] ?? 0}
                </span>
              </li>
            ))}
          </ol>
        </aside>
      </div>

      <CreateTeamModal
        isOpen={isCreateTeamModalOpen}
        onClose={() => setIsCreateTeamModalOpen(false)}
      />
    </div>
  );
}
