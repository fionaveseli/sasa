"use client";

import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { AppContext } from "@/context/app-context";
import { Pencil } from "lucide-react";
import { useContext, useState, useEffect } from "react";
import { RoleLabels } from "@/types/enums/AppRole";
import EditProfileModal from "@/components/modal/edit-profile-modal";
import { getCurrentUser } from "@/api/userService";
import { getUniversities } from "@/api/universityService";

export default function ProfilePage() {
  const { user, setUser } = useContext(AppContext);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [universityName, setUniversityName] = useState<string>("");

  const roleLabel = user?.role ? RoleLabels[user.role] : "";

  useEffect(() => {
    const fetchUniversityName = async () => {
      if (user?.universityId) {
        try {
          const { universities } = await getUniversities();
          const university = universities.find(
            (u) => u.id === user.universityId,
          );
          if (university) {
            setUniversityName(university.name);
          }
        } catch (error) {
          console.error("Error fetching university:", error);
        }
      }
    };

    fetchUniversityName();
  }, [user?.universityId]);

  const handleProfileUpdate = async () => {
    try {
      const response = await getCurrentUser();
      const updatedUser = response.user;

      // Ensure graduationYear is a number
      if (updatedUser && updatedUser.graduationYear) {
        updatedUser.graduationYear = Number(updatedUser.graduationYear);
      }

      localStorage.setItem("USER", JSON.stringify(updatedUser));
      setUser(updatedUser);

      setIsEditModalOpen(false);
    } catch (error) {
      console.error("Error refreshing user data:", error);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="My profile" />

      <div className="flex flex-col gap-5 rounded-2xl border border-line bg-white p-6 shadow-soft sm:flex-row sm:items-center">
        <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-plum text-2xl font-semibold text-lime">
          {user?.fullName
            ?.split(" ")
            .map((word) => word[0])
            .slice(0, 2)
            .join("")}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-xl font-semibold text-ink">{user?.fullName}</h2>
          <p className="text-subtle">
            {roleLabel}
            {universityName ? ` · ${universityName}` : ""}
          </p>
        </div>
        <Button
          variant="outline"
          className="gap-2 self-start sm:self-center"
          onClick={() => setIsEditModalOpen(true)}
        >
          <Pencil className="h-4 w-4" />
          Edit profile
        </Button>
      </div>

      <section className="rounded-2xl border border-line bg-white p-6 shadow-soft">
        <h3 className="mb-5 text-lg font-semibold text-ink">Personal information</h3>
        <dl className="grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2">
          {[
            ["Name", user?.fullName],
            ["Role", roleLabel],
            ["Email", user?.email],
            ...(universityName ? [["University", universityName]] : []),
            [
              "Graduation year",
              user?.graduationYear ? String(user.graduationYear) : "Not set",
            ],
          ].map(([label, value]) => (
            <div key={label} className="border-b border-line pb-4">
              <dt className="text-xs font-medium uppercase tracking-wide text-subtle">
                {label}
              </dt>
              <dd className="mt-1 text-ink">{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <EditProfileModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        user={user}
        onSuccess={handleProfileUpdate}
      />
    </div>
  );
}
