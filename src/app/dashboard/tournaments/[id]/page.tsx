"use client";

import { StatusBadge } from "@/components/status-badge";
import { use, useContext, useEffect, useState } from "react";
import {
  getCurrentTournament,
  getTournamentMatches,
  toBracket,
  updateMatchStatus,
} from "@/api/tournamentService";
import { AppContext } from "@/context/app-context";
import Table from "@/components/table";
import { Button } from "@/components/ui/button";
import TabsModel from "@/components/tabs-model";
import SubmitScoreModal from "@/components/modal/submit-score-modal";
import ScoreDisputeModal from "@/components/modal/score-dispute-modal";
import type { TabsType } from "@/types/dto/TabsType";
import { Bracket } from "@/components/bracket";
import { MoonLoader } from "react-spinners";
import { toast } from "sonner";
import { PageHeader } from "@/components/page-header";
import { CalendarDays, Users } from "lucide-react";

interface TournamentPageProps {
  params: Promise<{ id: string }>;
}

export default function TournamentDetails({ params }: TournamentPageProps) {
  const unwrappedParams = use(params);
  const { id } = unwrappedParams;

  const { user } = useContext(AppContext);
  const userTeamId = Number(localStorage.getItem("teamId"));

  const [tournament, setTournament] = useState<any | null>(null);
  const [matches, setMatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitModalOpen, setSubmitModalOpen] = useState(false);
  const [selectedMatchId, setSelectedMatchId] = useState<number | null>(null);
  const [disputeModalOpen, setDisputeModalOpen] = useState(false);
  const [disputeMatch, setDisputeMatch] = useState<any | null>(null);

  const openSubmitScoreModal = (matchId: number) => {
    setSelectedMatchId(matchId);
    setSubmitModalOpen(true);
  };

  const startMatch = async (matchId: number) => {
    try {
      await updateMatchStatus(matchId, "in_progress");
      toast.success("Match started successfully!");
      await fetchMatches();
    } catch (err) {
      console.error("Error starting match:", err);
      toast.error("Could not start the match.");
    }
  };

  const fetchMatches = async () => {
    try {
      setLoading(true);
      const matches = await getTournamentMatches(Number(id));
      setMatches(matches ?? []);
      const { tournaments } = await getCurrentTournament();
      setTournament(tournaments.find((t: any) => t.id === Number(id)) ?? null);
    } catch (error) {
      console.error("Error fetching matches:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMatches();
  }, [id]);

  const formatMatches = (data: any[]) => {
    return data.map((match, index) => ({
      id: match.id || index + 1,
      round_number: match.round_number,
      match_number: match.match_number,
      team1_id: match.team1_id,
      team2_id: match.team2_id,
      team1_name: match.team1?.name || "TBD",
      team2_name: match.team2?.name || "TBD",
      status: match.status,
      winner_id: match.winner_id,
      winner_name: match.winner?.name || "-",
      scheduled_time: match.scheduled_time,
      scores: match.Scores || match.scores || [],
    }));
  };

  const getStatusBadge = (status: string) => <StatusBadge status={status} />;

  const columns = [
    {
      accessorKey: "round_number",
      header: "Match",
      cell: ({ row }: { row: { original: any } }) => (
        <span className="whitespace-nowrap text-subtle">
          Round {row.original.round_number} · #{row.original.match_number}
        </span>
      ),
    },
    {
      accessorKey: "team1_name",
      header: "Teams",
      cell: ({ row }: { row: { original: any } }) => {
        const match = row.original;
        const scoreOf = (teamId: number) =>
          match.scores?.find((score: any) => score.team_id === teamId)
            ?.score_value;
        const side = (name: string, teamId: number) => {
          const won = match.winner_id != null && match.winner_id === teamId;
          const score = scoreOf(teamId);
          return (
            <span
              className={`flex items-center justify-between gap-4 ${
                won
                  ? "font-semibold text-ink"
                  : match.winner_id != null
                    ? "text-subtle"
                    : "text-ink"
              }`}
            >
              <span className="flex items-center gap-2">
                {won && <span className="h-1.5 w-1.5 rounded-full bg-lime ring-2 ring-lime/30" />}
                {name}
              </span>
              {score != null && <span className="tabular-nums">{score}</span>}
            </span>
          );
        };
        return (
          <div className="flex min-w-[180px] max-w-xs flex-col gap-1">
            {side(match.team1_name, match.team1_id)}
            {side(match.team2_name, match.team2_id)}
          </div>
        );
      },
    },
    {
      accessorKey: "scheduled_time",
      header: "When",
      cell: ({ row }: { row: { original: any } }) =>
        row.original.scheduled_time ? (
          <span className="whitespace-nowrap text-subtle">
            {new Date(row.original.scheduled_time).toLocaleDateString("en-GB", {
              day: "numeric",
              month: "short",
            })}
            ,{" "}
            {new Date(row.original.scheduled_time).toLocaleTimeString("en-GB", {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </span>
        ) : (
          <span className="text-subtle">–</span>
        ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }: { row: { original: any } }) =>
        getStatusBadge(row.original.status),
    },
    {
      accessorKey: "details",
      header: () => <span className="sr-only">Actions</span>,
      cell: ({ row }: { row: { original: any } }) => {
        const match = row.original;
        const isTeamInMatch =
          match.team1_id === userTeamId || match.team2_id === userTeamId;

        const isManager = user?.role === "university_manager";
        const canStart =
          ["pending", "scheduled"].includes(match.status) &&
          match.team1_id &&
          match.team2_id;
        const isInProgress = match.status === "in_progress";

        const conflicting =
          match.status === "disputed" &&
          match.scores?.length === 2 &&
          match.scores[0].score_value === match.scores[1].score_value;

        return (
          <div className="flex items-center gap-2">
            {isTeamInMatch && isInProgress && !isManager && (
              <Button
                size="sm"
                variant="default"
                onClick={() => openSubmitScoreModal(match.id)}
              >
                Submit Score
              </Button>
            )}

            {isManager && canStart && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => startMatch(match.id)}
              >
                Start Match
              </Button>
            )}

            {isManager && conflicting && (
              <Button
                size="sm"
                variant="destructive"
                onClick={() => {
                  setDisputeMatch(match);
                  setDisputeModalOpen(true);
                }}
              >
                Resolve Dispute
              </Button>
            )}
          </div>
        );
      },
    },
  ];

  const tabs: TabsType[] = [
    {
      key: "Bracket",
      value: "Bracket",
      label: "Bracket",
      component: (
        <div className="w-full rounded-2xl border border-line bg-white p-5 shadow-soft">
          {matches.length > 0 ? (
            <Bracket rounds={toBracket(matches)} />
          ) : (
            <p className="p-4 text-center text-sm text-subtle">
              The bracket is drawn once the tournament starts.
            </p>
          )}
        </div>
      ),
    },
    {
      key: "Matches",
      value: "Matches",
      label: "Matches",
      component: (
        <div className="w-full">
          <Table
            columns={columns}
            rows={formatMatches(matches)}
            loading={loading}
            size={1000}
            page={0}
            totalRows={matches.length}
          />
        </div>
      ),
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[80vh] w-full">
        <MoonLoader size={20} color="#200936" />
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col gap-6">
      {tournament && (
        <div className="flex flex-col gap-3">
          <PageHeader
            eyebrow="Tournament"
            title={tournament.name}
            description={tournament.description}
          />
          <div className="flex flex-wrap items-center gap-2 text-sm text-subtle">
            <StatusBadge status={tournament.status} />
            {tournament.start_date && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 ring-1 ring-inset ring-line">
                <CalendarDays className="h-3.5 w-3.5" />
                {new Date(tournament.start_date).toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "short",
                })}{" "}
                –{" "}
                {new Date(tournament.end_date).toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 ring-1 ring-inset ring-line">
              <Users className="h-3.5 w-3.5" />
              {tournament.teams?.length ?? 0} teams
            </span>
          </div>
        </div>
      )}
      <TabsModel
        tabs={tabs}
        defaultTab="Bracket"
        viewPermissions={["Bracket", "Matches"]}
      />

      <SubmitScoreModal
        open={submitModalOpen}
        setOpen={setSubmitModalOpen}
        matchId={selectedMatchId}
        refreshMatches={fetchMatches}
      />

      {disputeModalOpen && disputeMatch && (
        <ScoreDisputeModal
          open={disputeModalOpen}
          setOpen={setDisputeModalOpen}
          matchId={disputeMatch.id}
          team1Name={disputeMatch.team1_name}
          team2Name={disputeMatch.team2_name}
          team1Id={disputeMatch.team1_id}
          team2Id={disputeMatch.team2_id}
          refreshMatches={fetchMatches}
        />
      )}
    </div>
  );
}
