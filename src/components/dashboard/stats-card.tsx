import { Gamepad2, PartyPopper, Trophy } from "lucide-react";
import { StatTile } from "@/components/stat-tile";

interface StatsCardProps {
  title: string;
  value: string;
}

const icons = {
  "No. of Wins": { icon: PartyPopper, tone: "lime" as const },
  "Matches Played": { icon: PartyPopper, tone: "lime" as const },
  "Total Matches": { icon: Gamepad2, tone: "violet" as const },
  Tournaments: { icon: Trophy, tone: "plum" as const },
};

export default function StatsCard({ title, value }: StatsCardProps) {
  const { icon, tone } = icons[title as keyof typeof icons] ?? icons["Total Matches"];
  return <StatTile label={title} value={value} icon={icon} tone={tone} />;
}
