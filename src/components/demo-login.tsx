"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { signIn } from "@/utils/session";
import { DEMO_ACCOUNTS } from "@/demo/config";

/** One-click sign-in with the sample accounts. */
export function DemoLogin() {
  const [busy, setBusy] = useState<string | null>(null);

  const handleClick = async (email: string) => {
    setBusy(email);
    try {
      await signIn(email, "");
      // A full load, so nothing from a previous account is left on screen
      window.location.href = "/dashboard";
    } catch {
      toast.error("Could not open the demo. Please try again.");
      setBusy(null);
    }
  };

  return (
    <section
      aria-labelledby="demo-heading"
      className="mb-8 rounded-2xl bg-card-foreground p-4"
    >
      <h2 id="demo-heading" className="text-lg font-medium">
        Try the demo
      </h2>
      <p className="mb-3 text-sm text-muted-foreground">
        No account needed. Pick who you want to be:
      </p>
      <div className="flex flex-col gap-2">
        {DEMO_ACCOUNTS.map(({ email, label, description }) => (
          <button
            key={email}
            type="button"
            disabled={busy !== null}
            onClick={() => handleClick(email)}
            className="group flex items-center justify-between gap-3 rounded-xl border border-primary/20 bg-white px-4 py-3 text-left transition-colors hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-60"
          >
            <span>
              <span className="block text-sm font-medium text-primary">
                {busy === email ? "Opening..." : label}
              </span>
              <span className="block text-xs text-muted-foreground">
                {description}
              </span>
            </span>
            <ArrowRight className="h-4 w-4 shrink-0 text-primary transition-transform group-hover:translate-x-0.5" />
          </button>
        ))}
      </div>
    </section>
  );
}
