import { crest, type Glyph } from "./crest";

export interface DemoUser {
  id: number;
  fullName: string;
  email: string;
  role: string;
  graduationYear: number;
  timeZone: string;
  universityId?: number;
  createdAt: string;
  updatedAt: string;
}

export interface DemoTeam {
  id: number;
  name: string;
  bio: string;
  logo: string;
  universityId: number;
  status: string;
  created_by: number;
  wins: number;
  playerIds: number[];
  deleted?: boolean;
}

export interface DemoUniversity {
  id: number;
  name: string;
  email_domain: string;
  location: string;
  contact_info: string;
  logo: string;
  banner_color: string;
  bio: string;
  manager_id: number;
  createdAt: string;
  updatedAt: string;
}

export interface DemoTournament {
  id: number;
  name: string;
  type: string;
  status: string;
  registration_deadline: string;
  start_date: string;
  end_date: string;
  universityId: number;
  bracket_type: string;
  description: string;
  rules: string;
  time_zone: string;
  teamIds: number[];
}

export interface DemoScore {
  id: number;
  match_id: number;
  team_id: number;
  score_value: number;
  status: string;
}

export interface DemoMatch {
  id: number;
  tournament_id: number;
  team1_id: number | null;
  team2_id: number | null;
  scheduled_time: string;
  round_number: number;
  match_number: number;
  status: string;
  winner_id: number | null;
  next_match_id: number | null;
  scores: DemoScore[];
}

export interface DemoDb {
  seededAt: number;
  nextId: number;
  users: DemoUser[];
  universities: DemoUniversity[];
  teams: DemoTeam[];
  tournaments: DemoTournament[];
  matches: DemoMatch[];
}

const DAY = 24 * 60 * 60 * 1000;

/** All names, universities and results below are invented. */
export function createSeed(): DemoDb {
  const now = Date.now();

  const at = (days: number, hour = 12, minute = 0) => {
    const date = new Date(now + days * DAY);
    date.setHours(hour, minute, 0, 0);
    return date.toISOString();
  };

  const users: DemoUser[] = [];
  const addUser = (
    fullName: string,
    email: string,
    role: string,
    universityId?: number,
    graduationYear = 2028,
  ) => {
    const user: DemoUser = {
      id: users.length + 1,
      fullName,
      email,
      role,
      graduationYear,
      timeZone: "Europe/Belgrade",
      universityId,
      createdAt: at(-120),
      updatedAt: at(-5),
    };
    users.push(user);
    return user.id;
  };

  // The three accounts visitors can sign in with
  addUser("Era Krasniqi", "era@northgate.example", "student", 1, 2027);
  const manager = addUser("Arben Hoxha", "arben@northgate.example", "university_manager", 1, 2022);
  addUser("Lina Berisha", "lina@sasa.example", "admin", undefined, 2020);
  const lakesideManager = addUser("Marta Novak", "marta@lakeside.example", "university_manager", 2, 2021);
  const ashfordManager = addUser("Tomas Lind", "tomas@ashford.example", "university_manager", 3, 2023);

  const domains: Record<number, string> = {
    1: "northgate.example",
    2: "lakeside.example",
    3: "ashford.example",
  };

  const universities: DemoUniversity[] = [
    {
      id: 1,
      name: "Northgate University",
      location: "Prishtinë",
      color: "#4F1787",
      glyph: "shield" as Glyph,
      manager_id: manager,
      bio: "Home of the Northgate Cup. What began as a Thursday night games table in the library is now one of the busiest board game communities on the circuit, with new players joining every semester.",
    },
    {
      id: 2,
      name: "Lakeside Institute of Technology",
      location: "Ohrid",
      color: "#0F766E",
      glyph: "hex" as Glyph,
      manager_id: lakesideManager,
      bio: "Engineers who take resource management a little too seriously. Lakeside teams are known for patient openings and very long games.",
    },
    {
      id: 3,
      name: "Ashford College",
      location: "Tirana",
      color: "#B45309",
      glyph: "rook" as Glyph,
      manager_id: ashfordManager,
      bio: "A small college with a big chess tradition, now branching out into strategy, card and party games.",
    },
  ].map(({ color, glyph, ...university }) => ({
    ...university,
    email_domain: domains[university.id],
    contact_info: `games@${domains[university.id]}`,
    logo: crest(glyph, color),
    banner_color: color,
    createdAt: at(-300),
    updatedAt: at(-10),
  }));

  const teams: DemoTeam[] = [];
  const addTeam = (
    universityId: number,
    name: string,
    glyph: Glyph,
    color: string,
    players: string[],
    bio: string,
    wins = 0,
  ) => {
    const playerIds = players.map((player, i) => {
      const existing = users.find((u) => u.fullName === player);
      if (existing) return existing.id;
      const email = `${player.split(" ")[0].toLowerCase()}@${domains[universityId]}`;
      return addUser(player, email, "student", universityId, 2026 + ((teams.length + i) % 4));
    });
    teams.push({
      id: teams.length + 1,
      name,
      bio,
      logo: crest(glyph, color),
      universityId,
      status: "active",
      created_by: playerIds[0],
      wins,
      playerIds,
    });
  };

  addTeam(1, "Dice Dynasty", "die", "#BE185D", ["Era Krasniqi", "Luan Gashi"], "Reigning Northgate Open champions. We plan for everything except bad rolls.", 1);
  addTeam(1, "Checkmates", "pawn", "#1D4ED8", ["Dea Morina", "Noah Keller"], "Two friends, one opening, no regrets.");
  addTeam(1, "Road Builders", "hex", "#B45309", ["Blerta Shala", "Ivan Petrov"], "Will trade wood for sheep. Always.");
  addTeam(1, "Wild Cards", "card", "#15803D", ["Sara Lluka", "Omar Haddad"], "We read the rulebook once. That was enough.");
  addTeam(1, "Rook and Roll", "rook", "#0F766E", ["Dion Bytyqi", "Emma Rossi"], "Loud at the table, quiet on the board.");
  addTeam(1, "Token Effort", "token", "#7C3AED", ["Rina Zeka", "Leo Fischer"], "Here for the snacks, staying for the semifinals.");
  addTeam(1, "Silent Knights", "bolt", "#334155", ["Art Kelmendi", "Yuki Tanaka"], "You will not hear us coming.");
  addTeam(1, "Lucky Sevens", "star", "#CA8A04", ["Vesa Rama", "Pablo Ortiz"], "Statistically, it has to be our year.", 2);
  addTeam(1, "Fresh Rolls", "die", "#EA580C", ["Jon Deda"], "Brand new team with one seat open. Beginners welcome!");

  addTeam(2, "Lake Monsters", "bolt", "#0F766E", ["Ana Kovac", "Filip Horvat"], "Something is always moving under the surface.", 1);
  addTeam(2, "Resource Hogs", "hex", "#1D4ED8", ["Mila Stojan", "Ben Carter"], "Nobody needs that much brick. We do.");
  addTeam(2, "Second Edition", "card", "#BE185D", ["Nora Dimi", "Sam Okoro"], "Now with fewer misprints.");
  addTeam(3, "Ashford Rooks", "rook", "#B45309", ["Klea Prifti", "Max Weber"], "Straight lines only.", 1);
  addTeam(3, "Pawn Promotion", "pawn", "#15803D", ["Enis Duka", "Zoe Martin"], "Small steps, big finishes.");

  addUser("Fis Maloku", "fis@northgate.example", "student", 1, 2029);
  addUser("Alma Sopi", "alma@northgate.example", "student", 1, 2028);

  const tournament = (
    id: number,
    name: string,
    type: string,
    status: string,
    dates: [number, number, number],
    teamIds: number[],
    description: string,
    universityId = 1,
  ): DemoTournament => ({
    id,
    name,
    type,
    status,
    registration_deadline: at(dates[0]),
    start_date: at(dates[1]),
    end_date: at(dates[2]),
    universityId,
    bracket_type: "single_elimination",
    description,
    rules: "Best of three games. Both teams submit the result with a photo of the final board.",
    time_zone: "Europe/Belgrade",
    teamIds,
  });

  const tournaments: DemoTournament[] = [
    tournament(1, "Northgate Cup", "university", "active", [-14, -7, 9], [1, 2, 3, 4, 5, 6, 7, 8], "Eight teams, one trophy, and the loudest room on campus."),
    tournament(2, "Friday Night Strategy", "university", "active", [-9, -3, 4], [1, 3, 6, 8], "A quick four-team knockout for strategy games."),
    tournament(3, "Rookies Cup", "university", "registering", [10, 14, 28], [2, 4, 5, 7], "A relaxed first tournament for new teams. Registration is open."),
    tournament(4, "Northgate Open", "university", "completed", [-75, -68, -54], [1, 2, 3, 4, 5, 6, 7, 8], "Last season's cup, won by Dice Dynasty."),
    tournament(5, "Tabletop Open", "international", "registering", [20, 27, 41], [8, 10, 11, 13], "Teams from every university meet for one big weekend."),
    tournament(6, "Campus Clash", "international", "active", [-12, -5, 6], [1, 10, 13, 14], "Four teams, three universities."),
  ];

  let scoreId = 1;
  const matches: DemoMatch[] = [];
  /** Adds a knockout bracket; each entry is [team1, team2, status, winner, day]. */
  type Entry = [number | null, number | null, string, number | null, number];
  const addBracket = (tournamentId: number, rounds: Entry[][]) => {
    const firstId = matches.length + 1;
    const sizes = rounds.map((r) => r.length);
    let offset = 0;
    rounds.forEach((round, r) => {
      round.forEach(([t1, t2, status, winner, day], i) => {
        const id = firstId + offset + i;
        const done = status === "completed";
        const score = (team: number, value: number): DemoScore => ({
          id: scoreId++,
          match_id: id,
          team_id: team,
          score_value: value,
          status: done ? "confirmed" : "pending",
        });
        matches.push({
          id,
          tournament_id: tournamentId,
          team1_id: t1,
          team2_id: t2,
          scheduled_time: at(day, 17 + (i % 3), i % 2 ? 30 : 0),
          round_number: r + 1,
          match_number: i + 1,
          status,
          winner_id: winner,
          next_match_id:
            r + 1 < rounds.length ? firstId + offset + sizes[r] + Math.floor(i / 2) : null,
          scores:
            t1 && t2 && done
              ? [score(t1, winner === t1 ? 1 : 0), score(t2, winner === t2 ? 1 : 0)]
              : t1 && t2 && status === "disputed"
                ? [score(t1, 1), score(t2, 1)]
                : [],
        });
      });
      offset += round.length;
    });
  };

  const done = "completed";
  addBracket(1, [
    [[1, 5, done, 1, -7], [4, 7, done, 4, -7], [2, 6, done, 2, -6], [8, 3, done, 3, -6]],
    [[1, 4, "scheduled", null, 2], [2, 3, "disputed", null, -1]],
    [[null, null, "pending", null, 9]],
  ]);
  addBracket(2, [
    [[1, 6, "in_progress", null, 0], [3, 8, done, 8, -2]],
    [[null, 8, "pending", null, 4]],
  ]);
  addBracket(4, [
    [[1, 8, done, 1, -68], [2, 7, done, 7, -68], [3, 6, done, 6, -67], [4, 5, done, 4, -67]],
    [[1, 7, done, 1, -61], [6, 4, done, 4, -61]],
    [[1, 4, done, 1, -54]],
  ]);
  addBracket(6, [
    [[1, 10, done, 1, -4], [13, 14, done, 13, -3]],
    [[1, 13, "scheduled", null, 6]],
  ]);

  return { seededAt: now, nextId: 1000, users, universities, teams, tournaments, matches };
}
