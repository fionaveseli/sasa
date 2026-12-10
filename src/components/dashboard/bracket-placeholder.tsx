"use client";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Bracket } from "@/components/bracket";
import type { BracketRound } from "@/api/tournamentService";

interface BracketCardProps {
  title: string;
  rounds: BracketRound[];
  href?: string;
}

export default function BracketCard({ title, rounds, href }: BracketCardProps) {
  return (
    <Card>
      <CardContent className="p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-subtle">
              Live bracket
            </p>
            <p className="text-lg font-semibold text-ink">{title}</p>
          </div>
          {href && (
            <Link
              href={href}
              className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
            >
              Open tournament <ChevronRight className="h-4 w-4" />
            </Link>
          )}
        </div>
        <Bracket rounds={rounds} />
      </CardContent>
    </Card>
  );
}
