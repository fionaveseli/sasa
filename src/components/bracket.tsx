import { Trophy } from "lucide-react";
import type {
  BracketMatch,
  BracketRound,
  BracketTeam,
} from "@/api/tournamentService";
import { cn } from "@/lib/utils";

/*
 * A single-elimination bracket drawn with plain CSS: every round is a column,
 * matches sit in equal slots so each one lines up with the pair that feeds it,
 * and thin lines join them.
 */

const LINE = "bg-[#DCD3E8]";

function TeamRow({ team, decided }: { team: BracketTeam; decided: boolean }) {
  const tbd = team.name === "TBD";
  const lost = decided && !team.isWinner && !tbd;

  return (
    <div
      className={cn(
        "relative flex h-9 items-center justify-between gap-3 px-3 text-sm",
        team.isWinner && "bg-lime/25 font-semibold text-plum",
        lost && "text-subtle",
        tbd && "italic text-subtle/70",
        !team.isWinner && !lost && !tbd && "text-ink",
      )}
    >
      {team.isWinner && (
        <span
          aria-hidden="true"
          className="absolute inset-y-0 left-0 w-1 rounded-r bg-lime"
        />
      )}
      <span className="truncate">{tbd ? "To be decided" : team.name}</span>
      {team.score != null && (
        <span
          className={cn(
            "tabular-nums",
            team.isWinner ? "text-plum" : "text-subtle",
          )}
        >
          {team.score}
        </span>
      )}
    </div>
  );
}

function MatchBox({ match }: { match: BracketMatch }) {
  const decided = match.teams.some((team) => team.isWinner);
  const disputed = match.status === "disputed";

  return (
    <div
      className={cn(
        "relative w-52 overflow-hidden rounded-xl border bg-white shadow-soft",
        disputed ? "border-rose-200" : "border-line",
      )}
    >
      <TeamRow team={match.teams[0]} decided={decided} />
      <div className="h-px bg-line" />
      <TeamRow team={match.teams[1]} decided={decided} />
      {disputed && (
        <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-rose-500">
          <span className="sr-only">Disputed</span>
        </span>
      )}
    </div>
  );
}

/** One match in its slot, with the short line that leaves it on the right. */
function Slot({ match, joins }: { match: BracketMatch; joins: boolean }) {
  return (
    <div className="relative flex flex-1 items-center py-2">
      <MatchBox match={match} />
      {joins && (
        <span
          aria-hidden="true"
          className={cn("absolute left-52 top-1/2 h-px w-5", LINE)}
        />
      )}
    </div>
  );
}

export function Bracket({
  rounds,
  className,
}: {
  rounds: BracketRound[];
  className?: string;
}) {
  if (!rounds.length) return null;

  const final = rounds[rounds.length - 1].seeds[0];
  const champion = final?.teams.find((team) => team.isWinner);

  return (
    <div className={cn("overflow-x-auto pb-2", className)}>
      <div className="flex min-w-max gap-10">
        {rounds.map((round, index) => {
          const isLast = index === rounds.length - 1;
          const pairs: BracketMatch[][] = [];
          if (isLast || round.seeds.length < 2) {
            round.seeds.forEach((seed) => pairs.push([seed]));
          } else {
            for (let i = 0; i < round.seeds.length; i += 2) {
              pairs.push(round.seeds.slice(i, i + 2));
            }
          }

          return (
            <div key={round.title} className="flex flex-col">
              <p className="mb-2 text-xs font-medium uppercase tracking-wide text-subtle">
                {round.title}
              </p>
              <div className="flex flex-1 flex-col">
                {pairs.map((pair) => (
                  <div
                    key={pair.map((match) => match.id).join("-")}
                    className="relative flex flex-1 flex-col"
                  >
                    {pair.map((match) => (
                      <Slot
                        key={match.id}
                        match={match}
                        joins={!isLast && pair.length === 2}
                      />
                    ))}
                    {!isLast && pair.length === 2 && (
                      <>
                        <span
                          aria-hidden="true"
                          className={cn(
                            "absolute left-[calc(13rem+1.25rem)] top-1/4 h-1/2 w-px",
                            LINE,
                          )}
                        />
                        <span
                          aria-hidden="true"
                          className={cn(
                            "absolute left-[calc(13rem+1.25rem)] top-1/2 h-px w-5",
                            LINE,
                          )}
                        />
                      </>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })}

        <div className="flex flex-col">
          <p className="mb-2 text-xs font-medium uppercase tracking-wide text-subtle">
            Champion
          </p>
          <div className="flex flex-1 items-center">
            <div
              className={cn(
                "flex w-44 items-center gap-3 rounded-xl px-3 py-3",
                champion
                  ? "bg-plum text-white"
                  : "border border-dashed border-line text-subtle",
              )}
            >
              <span
                className={cn(
                  "flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
                  champion ? "bg-lime text-plum" : "bg-surface",
                )}
              >
                <Trophy className="h-4 w-4" />
              </span>
              <span className="truncate text-sm font-semibold">
                {champion ? champion.name : "Still to play"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Bracket;
