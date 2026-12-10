import { crestFor } from "./crest";
import {
  createSeed,
  type DemoDb,
  type DemoMatch,
  type DemoTeam,
  type DemoTournament,
  type DemoUser,
} from "./seed";

// A stand-in for sasa-backend that runs in the browser. It answers the calls
// listed in API_CONTRACT.md and keeps every change in localStorage.

const STORAGE_KEY = "sasa-demo-v1";
const MAX_AGE = 7 * 24 * 60 * 60 * 1000;

let db: DemoDb | null = null;

const load = (): DemoDb => {
  if (db) return db;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as DemoDb;
      // Older data is replaced so "upcoming" matches stay in the future
      if (Date.now() - parsed.seededAt < MAX_AGE) return (db = parsed);
    }
  } catch {
    // fall through to fresh data
  }
  db = createSeed();
  save();
  return db;
};

const save = () => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {
    // storage full or blocked: the demo still works until the page is closed
  }
};

export const resetDemo = () => {
  db = null;
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // nothing to clear
  }
};

export class DemoError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

export interface DemoRequest {
  method: string;
  path: string;
  params: Record<string, string>;
  body: any;
  token: string | null;
}

const fail = (status: number, message: string): never => {
  throw new DemoError(status, message);
};

const found = <T>(item: T | undefined, name: string): T =>
  item ?? fail(404, `${name} not found`);

const tokenFor = (user: DemoUser) => `demo:${user.id}`;

const toTeam = (data: DemoDb, team: DemoTeam) => {
  const { playerIds, deleted: _deleted, ...rest } = team;
  return {
    ...rest,
    players: playerIds.flatMap((id) => {
      const user = data.users.find((u) => u.id === id);
      return user ? [{ id, fullName: user.fullName, email: user.email }] : [];
    }),
  };
};

const toMatch = (data: DemoDb, match: DemoMatch) => {
  const team = (id: number | null) => {
    const t = data.teams.find((x) => x.id === id);
    return t ? toTeam(data, t) : null;
  };
  return {
    ...match,
    team1: team(match.team1_id),
    team2: team(match.team2_id),
    winner: team(match.winner_id),
    Scores: match.scores,
  };
};

const toTournament = (data: DemoDb, tournament: DemoTournament) => {
  const { teamIds, ...rest } = tournament;
  const university = data.universities.find((u) => u.id === tournament.universityId);
  return {
    ...rest,
    University: university && { id: university.id, name: university.name },
    teams: data.teams
      .filter((t) => teamIds.includes(t.id) && !t.deleted)
      .map((t) => ({ id: t.id, name: t.name })),
  };
};

const finishMatch = (data: DemoDb, match: DemoMatch, winnerId: number) => {
  match.winner_id = winnerId;
  match.status = "completed";

  const next = data.matches.find((m) => m.id === match.next_match_id);
  if (next) {
    if (match.match_number % 2) next.team1_id = winnerId;
    else next.team2_id = winnerId;
    if (next.team1_id && next.team2_id && next.status === "pending") {
      next.status = "scheduled";
    }
    return;
  }

  const tournament = data.tournaments.find((t) => t.id === match.tournament_id);
  if (tournament) tournament.status = "completed";
  const champion = data.teams.find((t) => t.id === winnerId);
  if (champion) champion.wins += 1;
};

const buildBracket = (data: DemoDb, tournament: DemoTournament) => {
  const ids = tournament.teamIds.filter(
    (id) => !data.teams.find((t) => t.id === id)?.deleted,
  );
  if (ids.length < 2) fail(400, "At least two teams have to join first");

  const slots = 2 ** Math.ceil(Math.log2(ids.length));
  const rounds: DemoMatch[][] = [];
  const start = Math.max(Date.now(), new Date(tournament.start_date).getTime());

  for (let size = slots / 2, round = 1; size >= 1; size /= 2, round++) {
    rounds.push(
      Array.from({ length: size }, (_, i) => ({
        id: data.nextId++,
        tournament_id: tournament.id,
        team1_id: null,
        team2_id: null,
        scheduled_time: new Date(
          start + (round * 2 * 24 + i) * 60 * 60 * 1000,
        ).toISOString(),
        round_number: round,
        match_number: i + 1,
        status: "pending",
        winner_id: null,
        next_match_id: null,
        scores: [],
      })),
    );
  }

  rounds.forEach((round, r) =>
    round.forEach((match, i) => {
      match.next_match_id = rounds[r + 1]?.[Math.floor(i / 2)].id ?? null;
    }),
  );

  data.matches.push(...rounds.flat());

  const half = slots / 2;
  rounds[0].forEach((match, i) => {
    match.team1_id = ids[i];
    match.team2_id = ids[half + i] ?? null;
    if (match.team2_id) match.status = "scheduled";
    else finishMatch(data, match, ids[i]); // no opponent: straight through
  });
};

const readImage = (file: unknown): Promise<string> =>
  new Promise((resolve) => {
    if (!(file instanceof File) || file.size > 400_000) {
      resolve(crestFor(Math.floor(Math.random() * 100)));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => resolve(crestFor(0));
    reader.readAsDataURL(file);
  });

const route = async (data: DemoDb, req: DemoRequest): Promise<unknown> => {
  const { method, body } = req;
  const [resource, second, action] = req.path.split("/").filter(Boolean);
  const id = Number(second);
  const key = `${method} /${resource}${
    second ? (Number.isNaN(id) ? `/${second}` : "/:id") : ""
  }${action ? `/${action}` : ""}`;
  const now = new Date().toISOString();

  // Signing in. The demo never checks or keeps a password.
  if (key === "POST /auth/login") {
    const email = String(body.email).trim().toLowerCase();
    const user = data.users.find((u) => u.email.toLowerCase() === email);
    if (!user) {
      return fail(401, "No account with that email. Try one of the demo accounts.");
    }
    return { user, token: tokenFor(user) };
  }

  if (key === "POST /auth/register") {
    const email = String(body.email).trim().toLowerCase();
    if (data.users.some((u) => u.email.toLowerCase() === email)) {
      fail(409, "An account with that email already exists");
    }
    const user: DemoUser = {
      id: data.nextId++,
      fullName: body.fullName,
      email,
      role: "student",
      graduationYear: Number(body.graduationYear),
      timeZone: body.timeZone,
      createdAt: now,
      updatedAt: now,
    };
    data.users.push(user);
    return { user, token: tokenFor(user) };
  }

  if (key === "GET /universities") return { universities: data.universities };

  if (key === "GET /tournaments/:id/votes") {
    const tournament = found(data.tournaments.find((t) => t.id === id), "Tournament");
    return toTournament(data, tournament).teams.map((team) => ({
      team_id: team.id,
      team_name: team.name,
      votes: 12 + ((team.id * 37) % 61),
    }));
  }

  // Everything below needs a signed-in user
  const me =
    data.users.find((u) => tokenFor(u) === req.token) ??
    fail(401, "Please sign in again");
  const requireManager = () => {
    if (me.role === "student") fail(400, "Only a university manager can do that");
  };
  const teamOf = (userId: number) =>
    data.teams.find((t) => !t.deleted && t.playerIds.includes(userId));
  const team = () =>
    found(data.teams.find((t) => t.id === id && !t.deleted), "Team");
  const tournament = () =>
    found(data.tournaments.find((t) => t.id === id), "Tournament");
  const match = () => found(data.matches.find((m) => m.id === id), "Match");

  switch (key) {
    case "POST /auth/change-password":
      return { message: "Password changed" };

    case "GET /users/me":
      return { user: me };
    case "PATCH /users/me":
      me.universityId = Number(body.universityId);
      return { user: me };
    case "PATCH /users/profile":
      me.fullName = body.fullName;
      me.graduationYear = Number(body.graduationYear);
      return { user: me };
    case "PATCH /users/:id/role": {
      requireManager();
      const user = found(data.users.find((u) => u.id === id), "User");
      user.role = body.role;
      return { user };
    }
    case "GET /users/all":
      return {
        universities: data.universities.map((u) => ({
          university_name: u.name,
          users: data.users.filter((x) => x.universityId === u.id),
        })),
      };

    case "POST /universities": {
      const university = {
        id: data.nextId++,
        name: body.universityName,
        email_domain: me.email.split("@")[1],
        location: body.universityAddress,
        contact_info: body.contactNumber,
        logo: body.logo || crestFor(8),
        banner_color: body.bannerColor || "#4F1787",
        bio: body.bio,
        manager_id: me.id,
        createdAt: now,
        updatedAt: now,
      };
      data.universities.push(university);
      me.universityId = university.id;
      me.role = "university_manager";
      return { message: "University created", university, user: me, token: tokenFor(me) };
    }
    case "GET /universities/:id/users":
      return { users: data.users.filter((u) => u.universityId === id) };
    case "GET /universities/:id/teams":
      return {
        teams: data.teams
          .filter((t) => t.universityId === id && !t.deleted)
          .map((t) => toTeam(data, t)),
      };
    case "GET /universities/:id/tournaments":
      return {
        tournaments: data.tournaments
          .filter((t) => t.universityId === id || t.type === "international")
          .map((t) => toTournament(data, t)),
      };
    case "POST /universities/:id/transfer-manager": {
      requireManager();
      const next = found(
        data.users.find((u) => u.id === Number(body.new_manager_user_id)),
        "User",
      );
      if (next.id === me.id) fail(400, "You already are the manager");
      if (me.role === "university_manager") me.role = "student";
      next.role = "university_manager";
      const university = data.universities.find((u) => u.id === id);
      if (university) university.manager_id = next.id;
      return { user: next };
    }

    case "POST /teams": {
      if (teamOf(me.id)) fail(400, "You already are in a team");
      const teamId = data.nextId++;
      const created: DemoTeam = {
        id: teamId,
        name: body.name,
        bio: body.bio || "",
        logo: body.logo || crestFor(teamId),
        universityId: Number(body.universityId),
        status: "active",
        created_by: me.id,
        wins: 0,
        playerIds: [me.id],
      };
      data.teams.push(created);
      return toTeam(data, created);
    }
    case "POST /teams/:id/join": {
      const t = team();
      if (teamOf(me.id)) fail(400, "You already are in a team");
      if (t.playerIds.length >= 2) fail(400, "This team is full");
      t.playerIds.push(me.id);
      return toTeam(data, t);
    }
    case "POST /teams/:id/leave": {
      const t = team();
      t.playerIds = t.playerIds.filter((p) => p !== me.id);
      return toTeam(data, t);
    }
    case "DELETE /teams/:id":
      requireManager();
      team().deleted = true;
      return { message: "Team deleted" };

    case "GET /tournaments":
      return {
        tournaments: data.tournaments.map((t) => toTournament(data, t)),
      };
    case "POST /tournaments": {
      requireManager();
      const created: DemoTournament = {
        ...body,
        id: data.nextId++,
        status: "registering",
        teamIds: [],
      };
      data.tournaments.push(created);
      return toTournament(data, created);
    }
    case "POST /tournaments/:id/register": {
      const t = tournament();
      if (t.status !== "registering") fail(400, "Registration is closed");
      const teamId = Number(body.team_id);
      if (!t.teamIds.includes(teamId)) t.teamIds.push(teamId);
      return toTournament(data, t);
    }
    case "PATCH /tournaments/:id/status": {
      requireManager();
      const t = tournament();
      if (body.status === "active" && !data.matches.some((m) => m.tournament_id === id)) {
        buildBracket(data, t);
      }
      t.status = body.status;
      return toTournament(data, t);
    }
    case "GET /tournaments/:id/matches":
      return data.matches
        .filter((m) => m.tournament_id === id)
        .sort((a, b) => a.round_number - b.round_number || a.match_number - b.match_number)
        .map((m) => toMatch(data, m));

    case "POST /matches/:id/scores": {
      const m = match();
      const myTeam = teamOf(me.id);
      const other = m.team1_id === myTeam?.id ? m.team2_id : m.team1_id;
      if (!myTeam || !other || ![m.team1_id, m.team2_id].includes(myTeam.id)) {
        return fail(400, "Your team is not playing this match");
      }
      if (m.status !== "in_progress") fail(400, "This match is not being played");
      const won = Number(body.score_value) === 1;
      // The other team always agrees in the demo
      m.scores = [myTeam.id, other].map((teamId) => ({
        id: data.nextId++,
        match_id: id,
        team_id: teamId,
        score_value: (teamId === myTeam.id) === won ? 1 : 0,
        status: "confirmed",
      }));
      finishMatch(data, m, won ? myTeam.id : other);
      return toMatch(data, m);
    }
    case "PATCH /matches/:id/status": {
      requireManager();
      const m = match();
      m.status = body.status;
      return toMatch(data, m);
    }
    case "PATCH /matches/:id/resolve": {
      requireManager();
      const m = match();
      finishMatch(data, m, Number(body.winner_team_id));
      return toMatch(data, m);
    }

    case "POST /upload/logo":
      return { file: { url: await readImage((body as FormData).get("logo")) } };

    case "GET /search": {
      const query = (req.params.query ?? "").toLowerCase();
      const type = req.params.type;
      const pick = (name: string, items: { id: number; name: string }[]) =>
        !type || type === name
          ? items
              .filter((item) => item.name.toLowerCase().includes(query))
              .map(({ id, name }) => ({ id, name }))
          : [];
      return {
        universities: pick("universities", data.universities),
        teams: pick("teams", data.teams.filter((t) => !t.deleted)),
        tournaments: pick("tournaments", data.tournaments),
        users: pick("users", data.users.map((u) => ({ id: u.id, name: u.fullName }))),
      };
    }
  }

  return fail(404, `The demo does not know ${key}`);
};

export const handleDemoRequest = async (req: DemoRequest) => {
  const data = load();
  const result = await route(data, req);
  if (req.method !== "GET") save();
  // Hand out a copy, as a real server would
  return JSON.parse(JSON.stringify(result ?? null));
};
