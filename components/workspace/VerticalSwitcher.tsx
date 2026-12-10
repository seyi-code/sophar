"use client";

import { useEffect, useRef, useState } from "react";
import { Layers, Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils/cn";

const OPTIONS = [
  { id: "enterprise", name: "Enterprise" },
  { id: "legal", name: "Legal" },
  { id: "financial", name: "Financial" },
  { id: "academic", name: "Academic" },
  { id: "healthcare", name: "Healthcare" },
  { id: "hr", name: "HR / People" },
  { id: "support", name: "Support" },
  { id: "security", name: "Security / GRC" },
  { id: "engineering", name: "Engineering" },
  { id: "sales", name: "Sales" },
  { id: "public-sector", name: "Public Sector" },
] as const;

export function VerticalSwitcher({
  organizationId,
  value,
  onChange,
}: {
  organizationId: string;
  value: string;
  onChange: (vertical: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  const label = OPTIONS.find((o) => o.id === value)?.name || value;

  const select = async (id: string) => {
    if (id === value || busy) return;
    setBusy(true);
    try {
      const res = await fetch("/api/organizations", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ organizationId, vertical: id }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to update vertical");
      onChange(id);
      try {
        const raw = localStorage.getItem("sophar.org");
        if (raw) {
          const parsed = JSON.parse(raw);
          parsed.vertical = id;
          localStorage.setItem("sophar.org", JSON.stringify(parsed));
        }
      } catch {
        /* ignore */
      }
      setOpen(false);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Could not change vertical");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        disabled={busy}
        className="inline-flex max-w-[9.5rem] sm:max-w-none items-center gap-1.5 rounded-lg border border-border px-2 sm:px-3 py-1.5 text-xs sm:text-sm hover:bg-muted disabled:opacity-50"
        title="Change vertical"
      >
        <Layers className="h-3.5 w-3.5 shrink-0 text-sophar-600" />
        <span className="truncate">{label}</span>
        <ChevronDown className="h-3.5 w-3.5 shrink-0 opacity-60" />
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-1 w-[min(100vw-2rem,16rem)] rounded-xl border border-border bg-card py-1 shadow-lg">
          <p className="px-3 py-1.5 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
            Workspace vertical
          </p>
          {OPTIONS.map((o) => (
            <button
              key={o.id}
              type="button"
              onClick={() => select(o.id)}
              className={cn(
                "flex w-full items-center justify-between px-3 py-2 text-left text-sm hover:bg-muted",
                o.id === value && "bg-sophar-50 text-sophar-900"
              )}
            >
              <span>{o.name}</span>
              {o.id === value && <Check className="h-3.5 w-3.5 text-sophar-600" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
