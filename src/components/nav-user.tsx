"use client";

import {
  BadgeCheck,
  Bell,
  ChevronsUpDown,
  CreditCard,
  LogOut,
  RefreshCw,
  RotateCcw,
  Settings,
  Sparkles,
  User,
} from "lucide-react";

import { clearSession, signIn } from "@/utils/session";
import { DEMO_ACCOUNTS, DEMO_MODE } from "@/demo/config";
import { resetDemo } from "@/demo/server";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";

export const profile = () => {
  if (typeof window !== "undefined") {
    window.location.href = "/dashboard/profile";
  }
};

export const settings = () => {
  if (typeof window !== "undefined") {
    window.location.href = "/dashboard/settings";
  }
};

export const logout = () => {
  clearSession();
  if (typeof window !== "undefined") {
    window.location.href = "/login";
  }
};

const switchDemoAccount = async (email: string) => {
  await signIn(email, "");
  window.location.href = "/dashboard";
};

const restartDemo = () => {
  resetDemo();
  window.location.href = "/dashboard";
};

export function NavUser({
  user,
}: {
  user: {
    name: string;
    email: string;
    avatar: string;
  };
}) {
  const { isMobile } = useSidebar();

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              className="data-[state=open]:bg-primary "
            >
              <Avatar className="h-8 w-8 rounded-lg">
                <AvatarImage src={user.avatar} alt={user.name} />
                <AvatarFallback className="rounded-lg text-violet-900">
                  <User size={15} />
                </AvatarFallback>
              </Avatar>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-semibold">{user.name}</span>
                <span className="truncate text-xs">{user.email}</span>
              </div>
              <ChevronsUpDown className="ml-auto size-4" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg"
            side={isMobile ? "bottom" : "right"}
            align="end"
            sideOffset={4}
          >
            <DropdownMenuLabel className="p-0 font-normal">
              <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                <Avatar className="h-8 w-8 rounded-lg">
                  <AvatarImage src={user.avatar} alt={user.name} />
                  <AvatarFallback className="rounded-lg">
                    <User size={15} />
                  </AvatarFallback>
                </Avatar>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-semibold">{user.name}</span>
                  <span className="truncate text-xs">{user.email}</span>
                </div>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem onClick={profile}>
                <BadgeCheck />
                Profile
              </DropdownMenuItem>
              <DropdownMenuItem onClick={settings}>
                <Settings />
                Settings
              </DropdownMenuItem>
            </DropdownMenuGroup>
            {DEMO_MODE && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  {DEMO_ACCOUNTS.filter(({ email }) => email !== user.email).map(
                    ({ email, label }) => (
                      <DropdownMenuItem
                        key={email}
                        onClick={() => switchDemoAccount(email)}
                      >
                        <RefreshCw />
                        View as {label.toLowerCase()}
                      </DropdownMenuItem>
                    ),
                  )}
                  <DropdownMenuItem onClick={restartDemo}>
                    <RotateCcw />
                    Reset demo data
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={logout}>
              <LogOut />
              Log Out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
