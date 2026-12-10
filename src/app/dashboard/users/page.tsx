"use client";

import { useContext, useEffect, useState } from "react";

import { AppContext } from "@/context/app-context";
import { getUsersFromUniversity } from "@/api/userService";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/page-header";
import Table from "@/components/table";

export default function UniversityUsers() {
  const { user } = useContext(AppContext);
  const [loading, setLoading] = useState<boolean>(true);
  const [users, setUsers] = useState<any[]>([]);

  const universityId = user?.universityId;

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        if (!universityId) return;

        setLoading(true);
        const data = await getUsersFromUniversity(universityId);
        setUsers(formatUsers(data.users ?? []));
      } catch (error) {
        console.error("Error fetching users from university:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, [universityId]);

  const columns = [
    { accessorKey: "fullName", header: "FULL NAME" },
    { accessorKey: "email", header: "EMAIL" },
    {
      accessorKey: "role",
      header: "ROLE",
      cell: ({ row }: { row: { original: any } }) => (
        <Badge variant="outline" className="px-3 py-1">
          {row.original.role.replace(/_/g, " ")}
        </Badge>
      ),
    },
    { accessorKey: "graduationYear", header: "GRADUATION YEAR" },
  ];

  const formatUsers = (data: any[]) => {
    return data.map((user: any, index: number) => ({
      id: user.id || index + 1,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      graduationYear: user.graduationYear,
    }));
  };

  return (
    <div className="w-full h-full flex flex-col gap-4 overflow-auto">
      <div className="w-full">
        <div className="mb-5"><PageHeader title="Users" description="Everyone at your university." /></div>
        <div className="overflow-x-auto">
          <Table
            columns={columns}
            rows={users}
            loading={loading}
            size={10}
            page={0}
            totalRows={users.length}
            disablePaginations={users.length <= 10}
          />
        </div>
      </div>
    </div>
  );
}
