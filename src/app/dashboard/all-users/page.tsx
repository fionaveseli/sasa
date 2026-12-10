"use client";

import { useContext, useEffect, useState } from "react";

import { AppContext } from "@/context/app-context";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/page-header";
import Table from "@/components/table";
import { getAllUsersFromAllUniversities } from "@/api/userService";

export default function AdminUsers() {
  const { user } = useContext(AppContext);
  const [loading, setLoading] = useState<boolean>(true);
  const [users, setUsers] = useState<any[]>([]);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        const data = await getAllUsersFromAllUniversities();
        setUsers(flattenUsers(data.universities ?? []));
      } catch (error) {
        console.error("Error fetching all users:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  const columns = [
    { accessorKey: "fullName", header: "FULL NAME" },
    { accessorKey: "email", header: "EMAIL" },
    {
      accessorKey: "role",
      header: "ROLE",
      cell: ({ row }: { row: { original: any } }) => (
        <Badge variant="outline" className="px-3 py-1 capitalize">
          {row.original.role.replace(/_/g, " ")}
        </Badge>
      ),
    },
    { accessorKey: "graduationYear", header: "GRADUATION YEAR" },
    { accessorKey: "universityName", header: "UNIVERSITY" },
  ];

  const flattenUsers = (universities: any[]) => {
    const allUsers: any[] = [];
    universities.forEach((university) => {
      const { university_name, users } = university;
      users.forEach((user: any) => {
        allUsers.push({
          id: user.id,
          fullName: user.fullName,
          email: user.email,
          role: user.role,
          graduationYear: user.graduationYear,
          universityName: university_name, // attach university name
        });
      });
    });
    return allUsers;
  };

  return (
    <div className="w-full h-full flex flex-col gap-4 overflow-auto">
      <div className="w-full">
        <div className="mb-5"><PageHeader title="All users" description="Everyone on Sasa, across every university." /></div>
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
