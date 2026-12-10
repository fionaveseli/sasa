"use client";

import JoinTeam from "@/components/dashboard/join-team";
import CreateTeamModal from "@/components/modal/create-team-modal";
import SearchInput from "@/components/search-input";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/page-header";
import { Plus } from "lucide-react";
import { getCurrentTeam } from "@/api/teamService";
import { getCurrentUser } from "@/api/userService";
import { getUniversities, getUniversityTeams } from "@/api/universityService";
import type { Team } from "@/api/teamService";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { MoonLoader } from "react-spinners";

interface ExtendedTeam extends Team {
  isUserTeam?: boolean;
  university_name?: string;
}

export default function TeamsPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [teams, setTeams] = useState<ExtendedTeam[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [userTeam, setUserTeam] = useState<Team | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isUniversityManager, setIsUniversityManager] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }

    const fetchTeams = async () => {
      try {
        const userData = await getCurrentUser();
        const universityId = userData.user.universityId;
        const userRole = userData.user.role;

        setIsUniversityManager(userRole === "university_manager");

        if (!universityId) {
          setError("You are not associated with a university");
          setLoading(false);
          return;
        }

        const { universities } = await getUniversities();
        const universityData = universities.find(
          (uni) => uni.id === universityId,
        );
        const universityName = universityData?.name || "";

        const { teams } = await getUniversityTeams(universityId);
        let allTeams: ExtendedTeam[] = teams;
        allTeams = allTeams.map((team) => ({
          ...team,
          university_name: universityName,
        }));

        if (userRole !== "university_manager") {
          try {
            const userTeamData = await getCurrentTeam();
            setUserTeam(userTeamData);

            if (userTeamData) {
              localStorage.setItem("teamId", String(userTeamData.id));
            } else {
              localStorage.removeItem("teamId");
            }

            allTeams = allTeams.map((team) => ({
              ...team,
              isUserTeam: userTeamData ? team.id === userTeamData.id : false,
            }));
          } catch (teamError: any) {
            console.log("Error getting user team:", teamError.message);
            setUserTeam(null);
            localStorage.removeItem("teamId");
          }
        }

        setTeams(allTeams);
      } catch (err) {
        console.error("Error fetching teams:", err);
        setError("No teams found for your university. Create the first team!");
      } finally {
        setLoading(false);
      }
    };

    fetchTeams();
  }, [router]);

  const handleTeamChange = () => {
    setLoading(true);
    setTimeout(() => {
      window.location.reload();
    }, 500);
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Teams"
        description="Every team at your university. Teams have two players."
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <SearchInput
          handleSearch={(search: string) => setSearchQuery(search)}
          placeholder="Search teams..."
        />
        {!isUniversityManager && (
          !userTeam && (
            <Button
              variant="accent"
              onClick={(e) => {
                e.stopPropagation();
                setIsModalOpen(true);
              }}
              disabled={loading}
            >
              <Plus className="h-4 w-4" /> Create team
            </Button>
          )
        )}
      </div>

      {loading ? (
        <div className="flex items-center justify-center min-h-[60vh] w-full">
          <MoonLoader size={20} color="#200936" />
        </div>
      ) : error ? (
        <p className="text-red-500">{error}</p>
      ) : (
        <>
          {isUniversityManager && (
            <p className="rounded-2xl bg-primary/5 px-4 py-3 text-sm text-primary ring-1 ring-inset ring-primary/10">
              As a university manager you can remove teams, but you can't join
              or create them.
            </p>
          )}

          {userTeam && !isUniversityManager && (
            <p className="rounded-2xl bg-primary/5 px-4 py-3 text-sm text-primary ring-1 ring-inset ring-primary/10">
              You play for <strong>{userTeam.name}</strong>. Leave it first if
              you want to join another team.
            </p>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {teams
              .filter((team) =>
                team.name.toLowerCase().includes(searchQuery.toLowerCase()),
              )
              .map((team) => (
                <JoinTeam
                  key={team.id}
                  teamId={team.id}
                  image={team.logo || "/teamtigers.svg"}
                  teamName={team.name}
                  university={team.university_name || ""}
                  members={(team.players || []).map(
                    (p) => p.fullName || "Player",
                  )}
                  places={2 - (team.players || []).length}
                  isUserTeam={team.isUserTeam}
                  isUniversityManager={isUniversityManager}
                  onJoinSuccess={handleTeamChange}
                  disableJoin={userTeam !== null}
                  bio={team.bio}
                  name={team.name}
                />
              ))}

            {teams.filter((team) =>
              team.name.toLowerCase().includes(searchQuery.toLowerCase()),
            ).length === 0 && (
              <p className="col-span-full py-8 text-center text-subtle">
                No teams found.
              </p>
            )}
          </div>
        </>
      )}

      <CreateTeamModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
}
