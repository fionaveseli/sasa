import { Trash2 } from "lucide-react";
import { useState } from "react";
import DeleteTeamModal from "../modal/delete-team-modal";
import JoinTeamModal from "../modal/join-team-modal";
import LeaveTeamModal from "../modal/leave-team-modal";
import { Button } from "../ui/button";
import { AvatarStack, TeamCrest } from "../team-avatar";

interface JoinTeamProps {
  teamId: number;
  image: string;
  teamName: string;
  university: string;
  members: string[];
  places: number;
  isUserTeam?: boolean;
  isUniversityManager?: boolean;
  onJoinSuccess?: () => void;
  disableJoin?: boolean;
  name: string;
  bio?: string;
}

export default function JoinTeam({
  teamId,
  image,
  teamName,
  university,
  members,
  places,
  isUserTeam = false,
  isUniversityManager = false,
  onJoinSuccess,
  disableJoin = false,
  name,
  bio,
}: JoinTeamProps) {
  const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);
  const [isLeaveModalOpen, setIsLeaveModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const isFull = places === 0;

  return (
    <>
      <div
        role={isUserTeam || isUniversityManager ? "link" : undefined}
        tabIndex={isUserTeam || isUniversityManager ? 0 : undefined}
        onClick={() => {
          if (isUserTeam || isUniversityManager) {
            localStorage.setItem("selectedTeam", JSON.stringify({ id: teamId }));
            window.location.href = `/dashboard/teams/${teamId}`;
          }
        }}
        className={`group relative flex h-full flex-col gap-4 rounded-2xl border bg-white p-5 shadow-soft transition-all duration-200 ${
          isUserTeam
            ? "cursor-pointer border-primary/40 ring-2 ring-lime"
            : isUniversityManager
              ? "cursor-pointer border-line hover:-translate-y-0.5 hover:border-primary/30"
              : "border-line"
        }`}
      >
        <div className="flex items-start gap-3">
          <TeamCrest name={teamName} logo={image} className="h-14 w-14" />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h2 className="truncate text-lg font-semibold text-ink">{teamName}</h2>
              {isUserTeam && (
                <span className="shrink-0 rounded-full bg-lime px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-plum">
                  Your team
                </span>
              )}
            </div>
            <p className="truncate text-sm text-subtle">{university}</p>
          </div>
        </div>

        {bio && <p className="line-clamp-2 text-sm leading-relaxed text-ink/80">{bio}</p>}

        <div className="mt-auto flex items-center justify-between gap-3">
          {members.length > 0 ? (
            <AvatarStack names={members} />
          ) : (
            <span className="text-sm text-subtle">No members yet</span>
          )}
          <div className="text-right">
            <p className="text-xs text-subtle">
              {members.length} of {members.length + places} spots
            </p>
            <div className="mt-1 flex justify-end gap-1">
              {Array.from({ length: members.length + places }).map((_, index) => (
                <span
                  key={index}
                  className={`h-1.5 w-5 rounded-full ${
                    index < members.length ? "bg-primary" : "bg-line"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        <div>
          {isUniversityManager ? (
            <Button
              variant="outline"
              size="sm"
              className="w-full text-rose-600 hover:border-rose-200 hover:bg-rose-50"
              onClick={(e) => {
                e.stopPropagation();
                setIsDeleteModalOpen(true);
              }}
            >
              <Trash2 size={16} /> Delete team
            </Button>
          ) : isUserTeam ? (
            <Button
              variant="outline"
              className="w-full"
              onClick={(e) => {
                e.stopPropagation();
                setIsLeaveModalOpen(true);
              }}
            >
              Leave team
            </Button>
          ) : isFull || disableJoin ? (
            <p className="flex h-9 items-center justify-center rounded-full bg-surface text-sm text-subtle">
              {isFull ? "Team is full" : "You're already in a team"}
            </p>
          ) : (
            <Button className="w-full" onClick={() => setIsJoinModalOpen(true)}>
              Join team
            </Button>
          )}
        </div>
      </div>
      <JoinTeamModal
        isOpen={isJoinModalOpen}
        onClose={() => setIsJoinModalOpen(false)}
        teamName={teamName}
        teamId={teamId}
        onSuccess={onJoinSuccess}
      />
      {isUserTeam && (
        <LeaveTeamModal
          isOpen={isLeaveModalOpen}
          onClose={() => setIsLeaveModalOpen(false)}
          teamName={teamName}
          teamId={teamId}
          onSuccess={onJoinSuccess}
        />
      )}
      {isUniversityManager && (
        <DeleteTeamModal
          isOpen={isDeleteModalOpen}
          onClose={() => setIsDeleteModalOpen(false)}
          teamName={teamName}
          teamId={teamId}
          onSuccess={onJoinSuccess}
        />
      )}
    </>
  );
}
