import axiosInstance from "@/utils/axios";
import { toast } from "sonner";

// Match is the canonical type for match data across the app
export interface Match {
  id: number;
  tournament_id: number;
  team1_id: number;
  team2_id: number;
  scheduled_time: string;
  round_number: number;
  match_number: number;
  status: string;
  winner_id: number | null;
  next_match_id: number | null;
  team1: {
    id: number;
    name: string;
    universityId: number;
    status: string;
    created_by: number;
  };
  team2: {
    id: number;
    name: string;
    universityId: number;
    status: string;
    created_by: number;
  };
  winner: {
    id: number;
    name: string;
    universityId: number;
    status: string;
    created_by: number;
  } | null;
  Scores: {
    id: number;
    match_id: number;
    team_id: number;
    score_value: number;
    status: string;
  }[];
}

export interface DashboardStats {
  wins: number;
  totalMatches: number;
  tournaments: number;
}

export interface BracketTeam {
  name: string;
  score?: number | null;
  isWinner?: boolean;
}

export interface BracketMatch {
  id: number;
  status?: string;
  teams: BracketTeam[];
}

export interface BracketRound {
  title: string;
  seeds: BracketMatch[];
}

export const getTournaments = async (universityId: number) => {
  const response = await axiosInstance.get(
    `/universities/${universityId}/tournaments`,
  );
  return response.data;
};

export const getCurrentTournament = async () => {
  const response = await axiosInstance.get("/tournaments");
  return response.data;
};

export const createTournament = async (data: {
  name: string;
  type: string;
  registrationDeadline: string;
  startDate: string;
  endDate: string;
  universityId: number;
  bracketType: string;
  description: string;
  rules: string;
  timeZone: string;
}) => {
  // Transform camelCase frontend fields to snake_case for the backend
  const payload = {
    name: data.name,
    type: data.type,
    registration_deadline: data.registrationDeadline,
    start_date: data.startDate,
    end_date: data.endDate,
    universityId: data.universityId,
    bracket_type: data.bracketType,
    description: data.description,
    rules: data.rules,
    time_zone: data.timeZone,
  };

  const response = await axiosInstance.post("/tournaments", payload);
  toast.success("Tournament created successfully!");
  return response.data;
};

export const registerTeamInTournament = async (
  tournamentId: number,
  teamId: number,
) => {
  const response = await axiosInstance.post(
    `/tournaments/${tournamentId}/register`,
    { team_id: teamId },
  );
  toast.success("Team successfully registered for tournament!");
  return response.data;
};

export const updateTournamentStatus = async (
  tournamentId: number,
  status: string,
) => {
  const response = await axiosInstance.patch(
    `/tournaments/${tournamentId}/status`,
    { status },
  );
  toast.success(`Tournament status updated to: ${status}`);
  return response.data;
};

export const getTournamentMatches = async (
  tournamentId: number,
): Promise<Match[]> => {
  const response = await axiosInstance.get(
    `/tournaments/${tournamentId}/matches`,
  );
  return response.data;
};

/** The signed-in user's team id, or null for managers, admins and free agents. */
const getMyTeamId = async (): Promise<number | null> => {
  try {
    const { data } = await axiosInstance.get("/users/me");
    const { universityId, email } = data.user;
    if (!universityId) return null;

    const teams = await axiosInstance.get(`/universities/${universityId}/teams`);
    const mine = teams.data.teams?.find((team: any) =>
      team.players?.some((player: any) => player.email === email),
    );
    return mine?.id ?? null;
  } catch {
    return null;
  }
};

const getAllMatches = async (): Promise<Match[]> => {
  const data = await getCurrentTournament();
  const matches = await Promise.all(
    (data?.tournaments ?? []).map((t: { id: number }) =>
      getTournamentMatches(t.id),
    ),
  );
  return matches.flat();
};

const isPlaying = (match: Match, teamId: number) =>
  match.team1_id === teamId || match.team2_id === teamId;

/** A player's own results, or everyone's for managers and admins. */
export const getDashboardStats = async (): Promise<DashboardStats> => {
  const [data, all, teamId] = await Promise.all([
    getCurrentTournament(),
    getAllMatches(),
    getMyTeamId(),
  ]);
  const matches = all.filter((match) =>
    teamId ? isPlaying(match, teamId) : match.team1 && match.team2,
  );

  return {
    wins: matches.filter((match) =>
      teamId ? match.winner_id === teamId : match.winner_id !== null,
    ).length,
    totalMatches: matches.length,
    tournaments: teamId
      ? new Set(matches.map((match) => match.tournament_id)).size
      : (data?.tournaments?.length ?? 0),
  };
};

export const getUpcomingMatches = async (): Promise<Match[]> => {
  const [matches, teamId] = await Promise.all([getAllMatches(), getMyTeamId()]);
  return matches
    .filter(
      (match) =>
        match.status === "scheduled" &&
        match.team1 &&
        match.team2 &&
        new Date(match.scheduled_time) > new Date() &&
        (!teamId || isPlaying(match, teamId)),
    )
    .sort(
      (a, b) =>
        new Date(a.scheduled_time).getTime() -
        new Date(b.scheduled_time).getTime(),
    );
};

/** Groups a tournament's matches into the shape the bracket draws. */
export const toBracket = (matches: Match[]): BracketRound[] => {
  const last = Math.max(...matches.map((match) => match.round_number));
  const rounds: Record<number, BracketRound> = {};

  const ordered = [...matches].sort(
    (a, b) => a.round_number - b.round_number || a.match_number - b.match_number,
  );

  for (const match of ordered) {
    const fromEnd = last - match.round_number;
    rounds[match.round_number] ??= {
      title:
        ["Final", "Semifinals", "Quarterfinals"][fromEnd] ??
        `Round ${match.round_number}`,
      seeds: [],
    };
    const side = (team: Match["team1"] | null | undefined): BracketTeam => ({
      name: team?.name ?? "TBD",
      score:
        match.Scores?.find((score) => score.team_id === team?.id)
          ?.score_value ?? null,
      isWinner: match.winner_id != null && match.winner_id === team?.id,
    });
    rounds[match.round_number].seeds.push({
      id: match.id,
      status: match.status,
      teams: [side(match.team1), side(match.team2)],
    });
  }
  return Object.keys(rounds)
    .map(Number)
    .sort((a, b) => a - b)
    .map((round) => rounds[round]);
};

export const getTournamentBracket = async (): Promise<BracketRound[]> => {
  const data = await getCurrentTournament();
  const tournament = data?.tournaments?.[0] ?? null;
  if (!tournament) return [];

  const matches = await getTournamentMatches(tournament.id);

  return toBracket(matches);
};

export const submitScore = async (
  matchId: number,
  scoreValue: number,
  proofImageUrl: string,
) => {
  const response = await axiosInstance.post(`/matches/${matchId}/scores`, {
    score_value: scoreValue,
    proof_image_url: proofImageUrl,
  });
  return response.data;
};

export const updateMatchStatus = async (
  matchId: number,
  status: "in_progress" | "completed" | "disputed",
) => {
  const response = await axiosInstance.patch(`/matches/${matchId}/status`, {
    status,
  });
  return response.data;
};

export const resolveDispute = async (
  matchId: number,
  winnerTeamId: number,
) => {
  const response = await axiosInstance.patch(`/matches/${matchId}/resolve`, {
    winner_team_id: winnerTeamId,
  });
  return response.data;
};
