"use client";

import { AppSidebar } from "@/components/app-sidebar";
import {
  SidebarProvider,
  SidebarInset,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { AppContext, AppContextProvider } from "@/context/app-context";
import { Separator } from "@radix-ui/react-separator";
import { Bell, SearchIcon, ChevronDown } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useContext } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { logout } from "@/components/nav-user";
import { search } from "@/api/searchService";
import { useDebouncedCallback } from "use-debounce";
import { useState } from "react";

function DashboardContent({ children }: { children: React.ReactNode }) {
  const { user } = useContext(AppContext);
  const router = useRouter();
  const [searchResults, setSearchResults] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [searchType, setSearchType] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const debouncedSearch = useDebouncedCallback(async (value: string) => {
    if (value.trim().length < 2) {
      setSearchResults(null);
      return;
    }

    try {
      setLoading(true);
      const response = await search(
        value,
        searchType === "all" ? undefined : searchType,
      );
      setSearchResults(response);
    } catch (error) {
      console.error("Search error:", error);
    } finally {
      setLoading(false);
    }
  }, 300);

  const handleSearch = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    setSearchQuery(value);
    debouncedSearch(value);
  };

  const handleTypeChange = (type: string) => {
    setSearchType(type);
    if (searchQuery.trim().length >= 2) {
      debouncedSearch(searchQuery);
    }
  };

  const handleResultClick = (type: string, id: number) => {
    if (type === "universities") {
      if (id === user?.universityId) {
        router.push("/dashboard/university");
      } else {
        router.push(`/dashboard/universities/${id}`);
      }
    } else if (type === "users") {
      router.push("/dashboard/users");
    } else {
      router.push(`/dashboard/${type}/${id}`);
    }
    setSearchResults(null);
    setSearchQuery("");
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((word) => word[0])
      .join("")
      .toUpperCase();
  };

  const userInitials = user?.fullName ? getInitials(user.fullName) : "?";

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="w-full flex h-14 shrink-0 items-center justify-between gap-3 px-4 bg-primary-foreground sticky top-0 z-50">
          <div className="flex items-center gap-2">
            <SidebarTrigger className="-ml-1 text-white/80 hover:bg-white/10 hover:text-white" />
            <Separator orientation="vertical" className="h-4" />
          </div>

          {/* Search Bar */}
          <div className="flex-1 max-w-md mx-4 relative">
            <div className="relative flex items-center">
              <SearchIcon className="pointer-events-none absolute left-3 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-subtle" />
              <Input
                type="search"
                placeholder="Search universities, teams, tournaments..."
                className="h-9 w-full rounded-full border-transparent pl-9 pr-24"
                onChange={handleSearch}
                value={searchQuery}
              />
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button className="absolute right-1 top-1/2 h-7 -translate-y-1/2 rounded-full bg-surface px-3 text-xs text-subtle hover:bg-line focus:ring-0 focus:ring-offset-0 focus:outline-none">
                    {searchType === "all"
                      ? "All"
                      : searchType.charAt(0).toUpperCase() +
                        searchType.slice(1)}
                    <ChevronDown className="ml-1 h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => handleTypeChange("all")}>
                    All
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => handleTypeChange("universities")}
                  >
                    Universities
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleTypeChange("teams")}>
                    Teams
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => handleTypeChange("tournaments")}
                  >
                    Tournaments
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleTypeChange("users")}>
                    Users
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              {loading && (
                <div className="absolute right-8 top-1/2 transform -translate-y-1/2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-[#5B4A6B]"></div>
                </div>
              )}
            </div>
            {searchResults && (
              <div className="absolute top-full left-0 right-0 mt-1 rounded-lg shadow-lg border bg-white border-gray-200 max-h-96 overflow-y-auto z-50">
                {Object.entries(searchResults)
                  .filter(
                    ([_, items]) => Array.isArray(items) && items.length > 0,
                  )
                  .map(([type, items]: [string, any]) => (
                    <div key={type} className="p-2">
                      <h3 className="text-sm font-semibold text-gray-700 mb-1">
                        {type.charAt(0).toUpperCase() + type.slice(1)}
                      </h3>
                      {items.map((item: any) => (
                        <button
                          key={item.id}
                          className="w-full text-left px-3 py-2 hover:bg-gray-100 rounded-md text-sm"
                          onClick={() => handleResultClick(type, item.id)}
                        >
                          {item.name}
                        </button>
                      ))}
                    </div>
                  ))}
                {Object.values(searchResults).every(
                  (items) => !Array.isArray(items) || items.length === 0,
                ) && (
                  <div className="p-4 text-sm text-gray-500">
                    No results found
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Section - Notifications and Welcome Message */}
          <div className="flex items-center gap-4">
            <div className="hidden items-center gap-2.5 sm:flex">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-lime text-xs font-semibold text-plum">
                {userInitials}
              </span>
              <div className="leading-tight">
                <div className="text-sm font-medium text-white">
                  {user?.fullName}
                </div>
                <div className="text-xs text-white/60">
                  {user?.role
                    ?.replace(/_/g, " ")
                    .replace(/^\w/, (c) => c.toUpperCase())}
                </div>
              </div>
            </div>
            <DropdownMenu modal={false}>
              <DropdownMenuTrigger asChild>
                <button aria-label="Notifications" className="inline-flex h-9 w-9 items-center justify-center rounded-full text-white/80 hover:bg-white/10 focus:outline-none data-[state=open]:bg-white/10">
                  <Bell className="h-5 w-5" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                className="w-[300px] rounded-lg animate-fade-in"
                align="end"
                sideOffset={4}
              >
                <DropdownMenuLabel className="font-normal">
                  <div className="flex items-center gap-2 px-1 py-1.5">
                    <p className="text-sm font-semibold">Notifications</p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <div className="p-2 text-sm text-muted-foreground">
                  No new notifications
                </div>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>
        <div className="w-full flex-1 bg-primary-foreground p-2 pt-0 sm:p-3 sm:pt-0">
          <div className="min-h-[calc(100vh-4.25rem)] w-full overflow-y-auto rounded-3xl bg-surface p-4 sm:p-6 lg:p-8">
            <div className="mx-auto w-full max-w-7xl">{children}</div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <AppContextProvider>
      <DashboardContent>{children}</DashboardContent>
    </AppContextProvider>
  );
}
