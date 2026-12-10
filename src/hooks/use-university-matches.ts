"use client";

import { useEffect, useState } from "react";
import {
  getTournamentMatches,
  toBracket,
  type BracketRound,
  type Match,
} from "@/api/tournamentService";
import { getUniversityTournaments } from "@/api/universityService";
import { getTournamentVotes } from "@/api/voteService";

/** What a university page shows about the tournaments its teams play in. */
export function useUniversityMatches(universityId?: number) {
  const [bracket, setBracket] = useState<BracketRound[]>([]);
  const [bracketTitle, setBracketTitle] = useState("");
  const [nextMatch, setNextMatch] = useState("TBD");
  const [votes, setVotes] = useState<Record<number, number>>({});

  useEffect(() => {
    if (!universityId) return;

    const load = async () => {
      try {
        const { tournaments } = await getUniversityTournaments(universityId);
        const active = tournaments.filter((t: any) => t.status === "active");
        const matches: Match[][] = await Promise.all(
          active.map((t: any) => getTournamentMatches(t.id)),
        );

        const next = matches
          .flat()
          .filter(
            (m) =>
              m.status === "scheduled" &&
              [m.team1, m.team2].some((t) => t?.universityId === universityId),
          )
          .map((m) => new Date(m.scheduled_time))
          .filter((date) => date > new Date())
          .sort((a, b) => a.getTime() - b.getTime())[0];
        if (next) {
          setNextMatch(
            next.toLocaleDateString("en-US", { day: "numeric", month: "short" }),
          );
        }

        const own = active.findIndex(
          (t: any) => t.universityId === universityId,
        );
        if (own >= 0 && matches[own].length > 0) {
          setBracketTitle(active[own].name);
          setBracket(toBracket(matches[own]));
          const list = await getTournamentVotes(active[own].id);
          setVotes(Object.fromEntries(list.map((v) => [v.team_id, v.votes])));
        }
      } catch (error) {
        console.error("Error loading university matches:", error);
      }
    };

    load();
  }, [universityId]);

  return { bracket, bracketTitle, nextMatch, votes };
}
