import { login } from "@/api/authService";
import { getUniversityTeams } from "@/api/universityService";

const KEYS = ["token", "USER", "teamId", "selectedTeam"];

export const clearSession = () =>
  KEYS.forEach((key) => localStorage.removeItem(key));

/** Signs in and remembers the user, and their team if they have one. */
export const signIn = async (email: string, password: string) => {
  clearSession();
  const { token, user } = await login(email, password);
  localStorage.setItem("token", token);
  localStorage.setItem("USER", JSON.stringify(user));

  if (user.universityId) {
    try {
      const { teams } = await getUniversityTeams(user.universityId);
      const team = teams.find((t) => t.players?.some((p) => p.id === user.id));
      if (team) localStorage.setItem("teamId", String(team.id));
    } catch {
      // the Teams page looks it up again
    }
  }
};
