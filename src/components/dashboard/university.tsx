"use client";

import { StatusBadge } from "@/components/status-badge";
import { getCurrentTournament, getTournaments, updateTournamentStatus, registerTeamInTournament } from "@/api/tournamentService";
import { getSearchParams } from "@/utils/paginationUtils";
import { useSearchParams } from "next/navigation";
import { useContext, useEffect, useState } from "react";
import Table from "../table";
import { Button } from "../ui/button";
import { Check, ChevronRight } from "lucide-react";
import { AppContext } from "@/context/app-context";
import CreateTournamentModal from "../modal/create-tournament-modal";
import { toast } from "sonner";
import SearchInput from "../search-input";

const formatDate = (value: string) =>
  new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

interface TournamentProps {
  type: "university" | "international";
}

export default function Tournament({ type }: TournamentProps) {
  const searchParams = useSearchParams();
  const [page, setPage] = useState<number>(0);
  const [size, setSize] = useState<number>(10);
  const [search, setSearch] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);
  const [tournaments, setTournaments] = useState<any[]>([]);
  const [filteredTournaments, setFilteredTournaments] = useState<any[]>([]);
  const { user } = useContext(AppContext);
  const userRole = user?.role;

  const handleActivateTournament = async (tournamentId: number) => {
    try {
      await updateTournamentStatus(tournamentId, "active");
      fetchTournaments();
    } catch (error) {
      console.error("Error activating tournament:", error);
    }
  };

  const columns = [
    {
      accessorKey: "name",
      header: "Tournament",
      cell: ({ row }: { row: { original: any } }) => (
        <div className="min-w-[160px]">
          <p className="font-medium text-ink">{row.original.name}</p>
          {row.original.university?.name && (
            <p className="text-xs text-subtle">{row.original.university.name}</p>
          )}
        </div>
      ),
    },
    {
      accessorKey: "start_date",
      header: "Dates",
      cell: ({ row }: { row: { original: any } }) => (
        <span className="whitespace-nowrap text-subtle">
          {row.original.start_date} – {row.original.end_date}
        </span>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }: { row: { original: any } }) =>
        getStatusBadge(row.original.status),
    },
    {
      accessorKey: "teams_count",
      header: "Teams",
      cell: ({ row }: { row: { original: any } }) => (
        <span className="tabular-nums text-ink">{row.original.teams_count}</span>
      ),
    },
    ...(userRole === "student"
      ? [
          {
            accessorKey: "join",
            header: "Join",
            cell: ({ row }: { row: { original: any } }) => {
              const tournament = row.original;
              const isSameUniversity =
                user?.universityId === tournament.university?.id;

              const teamIdString =
                typeof window !== "undefined"
                  ? localStorage.getItem("teamId")
                  : null;
              const teamId = teamIdString ? parseInt(teamIdString, 10) : null;
              const alreadyJoined = tournament.teams?.some(
                (team: any) => team.id === teamId,
              );
              const isOpen = tournament.status === "registering";

              if (alreadyJoined) {
                return (
                  <span className="inline-flex items-center gap-1 text-sm font-medium text-emerald-700">
                    <Check className="h-4 w-4" /> Joined
                  </span>
                );
              }
              if (isSameUniversity && isOpen) {
                return (
                  <Button
                    variant="accent"
                    size="sm"
                    onClick={() => handleJoinTournament(tournament.id)}
                  >
                    Join
                  </Button>
                );
              }
              return (
                <span className="text-sm text-subtle">
                  {!isSameUniversity ? "Other university" : "Closed"}
                </span>
              );
            },
          },
        ]
      : []),
    ...(userRole === "university_manager"
      ? [
          {
            accessorKey: "activate",
            header: "Manage",
            cell: ({ row }: { row: { original: any } }) => {
              const tournament = row.original;
              if (tournament.status !== "registering") {
                return <span className="text-sm text-subtle">–</span>;
              }
              return (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleActivateTournament(tournament.id)}
                >
                  Start
                </Button>
              );
            },
          },
        ]
      : []),
    {
      accessorKey: "details",
      header: () => <span className="sr-only">Details</span>,
      cell: ({ row }: { row: { original: any } }) => (
        <div className="flex justify-end">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleViewTournament(row.original.id)}
            aria-label={`View ${row.original.name}`}
          >
            View <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ];

  const getStatusBadge = (status: string) => <StatusBadge status={status} />;

  const formatTournaments = (data: any[]) => {
    return data.map((tournament: any, index: number) => ({
      id: tournament.id || index + 1,
      name: tournament.name,
      start_date: formatDate(tournament.start_date),
      end_date: formatDate(tournament.end_date),
      status: tournament.status,
      teams_count: tournament.teams?.length || 0,
      teams: tournament.teams || [],
      university: tournament.University,
    }));
  };

  const fetchTournaments = async () => {
    try {
      setLoading(true);
      const universityId = user?.universityId;
      // Admins have no university of their own, so they see all of them
      const response = universityId
        ? await getTournaments(universityId)
        : await getCurrentTournament();
      const formattedTournaments = formatTournaments(
        response.tournaments.filter(
          (tournament: any) => tournament.type === type,
        ),
      );
      setTournaments(formattedTournaments);
      setFilteredTournaments(formattedTournaments);
    } catch (error) {
      console.error("Error fetching tournaments:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleJoinTournament = async (tournamentId: number) => {
    try {
      const teamIdString = localStorage.getItem("teamId");

      if (!teamIdString) {
        console.error("No teamId found in localStorage.");
        toast.error(
          "You need to be part of a team before joining a tournament.",
        );
        return;
      }

      const teamId = parseInt(teamIdString, 10);

      if (isNaN(teamId)) {
        console.error("Invalid teamId stored in localStorage.");
        toast.error("Invalid team data. Please try again later.");
        return;
      }

      await registerTeamInTournament(tournamentId, teamId);

      toast.success("You have successfully joined the tournament!");

      setTimeout(() => {
        fetchTournaments();
      }, 1000);
    } catch (error) {
      console.error("Error joining tournament:", error);
      toast.error("Failed to join the tournament.");
    }
  };

  const handleViewTournament = (tournamentId: number) => {
    window.location.href = `/dashboard/tournaments/${tournamentId}`;
  };

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
  };

  useEffect(() => {
    const allParams = getSearchParams(searchParams);
    setPage(Number(allParams.page) || 0);
    setSize(Number(allParams.size) || 10);
    setSearch(allParams.search || "");
  }, [searchParams]);

  useEffect(() => {
    fetchTournaments();
  }, []);

  return (
    <div className="w-full h-full flex flex-col gap-4 overflow-auto">
      <div className="w-full">
        <div className="flex flex-col gap-4 overflow-x-auto">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <SearchInput
              handleSearch={(search: string) => {
                const searchTerm = search.toLowerCase().trim();
                if (searchTerm === "") {
                  setFilteredTournaments(tournaments);
                  return;
                }

                // Only show tournaments that contain the exact search term
                const filtered = tournaments.filter((tournament) => {
                  const tournamentName = tournament.name.toLowerCase();
                  // Split the tournament name into words and check if any word matches exactly
                  const tournamentWords = tournamentName.split(/\s+/);
                  const searchWords = searchTerm.split(/\s+/);

                  // Check if all search words are found in the tournament name
                  return searchWords.every((searchWord: string) =>
                    tournamentWords.some((word: string) =>
                      word.includes(searchWord),
                    ),
                  );
                });

                setFilteredTournaments(filtered);
                setPage(0);
              }}
              placeholder="Search tournaments by name..."
            />
            <CreateTournamentModal onCreated={fetchTournaments} />
          </div>

          <Table
            columns={columns}
            rows={filteredTournaments}
            loading={loading}
            size={size}
            page={page}
            totalRows={filteredTournaments.length}
            onPageChange={handlePageChange}
            disablePaginations={filteredTournaments.length <= 10}
          />
        </div>
      </div>
    </div>
  );
}
