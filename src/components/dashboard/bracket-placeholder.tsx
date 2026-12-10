"use client";
import { Bracket, IRoundProps } from "@sportsgram/brackets";
import { Card, CardContent } from "@/components/ui/card";
import type { BracketRound } from "@/api/tournamentService";

interface BracketCardProps {
  title: string;
  rounds: BracketRound[];
}

export default function BracketCard({ title, rounds }: BracketCardProps) {
  return (
    <Card>
      <CardContent className="p-4">
        <p className="text-lg text-[#353535] font-semibold">
          {title}
        </p>

        <div className="mt-4 overflow-x-auto">
          <Bracket rounds={rounds} />
        </div>
      </CardContent>
    </Card>
  );
}
