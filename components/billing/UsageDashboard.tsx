"use client";

import { useEffect, useState } from "react";
import { CreditCard, Gauge, FileText, Users } from "lucide-react";
import { cn } from "@/lib/utils/cn";

type UsagePayload = {
  plan: string;
  planName: string;
  limits: { seats: number; deepRuns: number; documents: number };
  used: { seats: number; deepRuns: number; documents: number };
  remaining: { seats: number; deepRuns: number; documents: number };
  catalog?: Array<{
    id: string;
    name: string;
    priceMonthlyUsd: number;
    features: string[];
  }>;
};

function Bar({ used, limit, label }: { used: number; limit: number; label: string }) {
  const pct = limit > 0 ? Math.min(100, Math.round((used / limit) * 100)) : 0;
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs text-slate-600">
        <span>{label}</span>
        <span>
          {used} / {limit}
        </span>
      </div>
      <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
        <div
          className={cn(
            "h-full rounded-full transition-all",
            pct >= 90 ? "bg-red-500" : pct >= 70 ? "bg-amber-500" : "bg-blue-600"
          )}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export function UsageDashboard({
  organizationId,
  open,
  onClose,
}: {
  organizationId: string;
  open: boolean;
  onClose: () => void;
}) {
  const [data, setData] = useState<UsagePayload | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open || !organizationId) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(
          `/api/billing/usage?organizationId=${encodeURIComponent(organizationId)}`
        );
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Failed to load usage");
        if (!cancelled) setData(json);
      } catch (err) {
        if (!cancelled)
          setError(err instanceof Error ? err.message : "Failed to load");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [open, organizationId]);

  const upgrade = async (planId: string) => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ organizationId, planId }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Checkout failed");
      if (json.url) window.location.href = json.url;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Checkout failed");
    } finally {
      setBusy(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white shadow-xl p-5 space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Gauge className="h-5 w-5 text-blue-600" />
            <h2 className="font-semibold text-slate-900">Usage & plan</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-sm text-slate-500 hover:text-slate-800"
          >
            Close
          </button>
        </div>

        {error && (
          <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</p>
        )}

        {data ? (
          <>
            <div className="rounded-xl border border-slate-200 p-3">
              <p className="text-xs text-slate-500">Current plan</p>
              <p className="text-lg font-semibold text-slate-900">{data.planName}</p>
            </div>

            <div className="space-y-3">
              <Bar
                used={data.used.deepRuns}
                limit={data.limits.deepRuns}
                label="Deep-mode runs (this month)"
              />
              <Bar
                used={data.used.documents}
                limit={data.limits.documents}
                label="Documents"
              />
              <Bar
                used={data.used.seats}
                limit={data.limits.seats}
                label="Seats"
              />
            </div>

            <div className="space-y-2">
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">
                Upgrade
              </p>
              {(data.catalog || [])
                .filter((p) => p.id !== "free" && p.id !== data.plan)
                .map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    disabled={busy || p.id === "enterprise"}
                    onClick={() => upgrade(p.id)}
                    className="w-full flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2 text-left hover:border-blue-300 hover:bg-blue-50 disabled:opacity-50"
                  >
                    <div>
                      <p className="font-medium text-slate-900 flex items-center gap-1">
                        <CreditCard className="h-3.5 w-3.5" />
                        {p.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {p.id === "enterprise"
                          ? "Contact sales"
                          : `$${p.priceMonthlyUsd}/mo`}
                      </p>
                    </div>
                    <span className="text-xs text-blue-600">
                      {p.id === "enterprise" ? "Sales" : "Checkout"}
                    </span>
                  </button>
                ))}
            </div>

            <div className="flex gap-3 text-xs text-slate-500 pt-1">
              <span className="flex items-center gap-1">
                <FileText className="h-3 w-3" /> Docs metered
              </span>
              <span className="flex items-center gap-1">
                <Users className="h-3 w-3" /> Seats metered
              </span>
            </div>
          </>
        ) : (
          !error && <p className="text-sm text-slate-500">Loading usage…</p>
        )}
      </div>
    </div>
  );
}
