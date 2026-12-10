"use client";

import { useState } from "react";
import { FlaskConical, Loader2 } from "lucide-react";

type CaseScore = {
  id: string;
  question: string;
  overall: number;
  faithfulness: number;
  completeness: number;
  citationScore: number;
  details: string[];
};

type EvalResult = {
  passRate?: number;
  average?: number;
  cases?: CaseScore[];
  error?: string;
};

export function EvalDashboard({
  organizationId,
  open,
  onClose,
}: {
  organizationId: string;
  open: boolean;
  onClose: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<EvalResult | null>(null);

  const run = async () => {
    setBusy(true);
    setResult(null);
    try {
      const res = await fetch("/api/eval", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ organizationId, vertical: "enterprise" }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Eval failed");
      setResult(json);
    } catch (err) {
      setResult({ error: err instanceof Error ? err.message : "Eval failed" });
    } finally {
      setBusy(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center">
      <div className="w-full max-w-lg rounded-2xl bg-white p-5 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FlaskConical className="h-5 w-5 text-violet-600" />
            <h2 className="font-semibold">Eval harness</h2>
          </div>
          <button type="button" onClick={onClose} className="text-sm text-slate-500">
            Close
          </button>
        </div>
        <p className="text-xs text-slate-500">
          Runs the golden set against this workspace. Seed enterprise samples first for meaningful scores.
        </p>
        <button
          type="button"
          onClick={run}
          disabled={busy}
          className="w-full rounded-lg bg-violet-600 py-2.5 text-sm font-medium text-white disabled:opacity-50"
        >
          {busy ? (
            <span className="inline-flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" /> Running…
            </span>
          ) : (
            "Run golden-set eval"
          )}
        </button>
        {result?.error && <p className="text-sm text-red-600">{result.error}</p>}
        {result && !result.error && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-xl border p-3">
                <p className="text-xs text-slate-500">Pass rate</p>
                <p className="text-xl font-semibold">
                  {typeof result.passRate === "number"
                    ? `${Math.round(result.passRate * 100)}%`
                    : "—"}
                </p>
              </div>
              <div className="rounded-xl border p-3">
                <p className="text-xs text-slate-500">Average score</p>
                <p className="text-xl font-semibold">
                  {typeof result.average === "number"
                    ? result.average.toFixed(2)
                    : "—"}
                </p>
              </div>
            </div>
            <ul className="space-y-2 text-sm">
              {(result.cases || []).map((c) => (
                <li key={c.id} className="rounded-lg border border-slate-100 p-2">
                  <div className="flex justify-between gap-2">
                    <p className="font-medium line-clamp-2">{c.question}</p>
                    <span className="shrink-0 text-xs font-mono">
                      {c.overall.toFixed(2)}
                    </span>
                  </div>
                  {c.details?.length > 0 && (
                    <p className="mt-1 text-xs text-amber-700">{c.details.join(" · ")}</p>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
