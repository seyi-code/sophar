"use client";

import { useCallback, useEffect, useState } from "react";
import { Users, Loader2 } from "lucide-react";

type Member = {
  id: string;
  role: string;
  userId: string;
  name: string;
  email: string;
};

export function TeamPanel({
  organizationId,
  open,
  onClose,
}: {
  organizationId: string;
  open: boolean;
  onClose: () => void;
}) {
  const [members, setMembers] = useState<Member[]>([]);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"member" | "admin">("member");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!organizationId) return;
    const res = await fetch(
      `/api/team/invite?organizationId=${encodeURIComponent(organizationId)}`
    );
    const json = await res.json();
    setMembers(json.members || []);
  }, [organizationId]);

  useEffect(() => {
    if (open) refresh();
  }, [open, refresh]);

  const invite = async () => {
    if (!email.trim()) return;
    setBusy(true);
    setError(null);
    setMsg(null);
    try {
      const res = await fetch("/api/team/invite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ organizationId, email: email.trim(), role }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Invite failed");
      setMsg(
        json.alreadyMember
          ? "Already a member"
          : json.emailSent
            ? "Invited and email sent"
            : "Member added (set RESEND_API_KEY to email invites)"
      );
      setEmail("");
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invite failed");
    } finally {
      setBusy(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center">
      <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-blue-600" />
            <h2 className="font-semibold">Team</h2>
          </div>
          <button type="button" onClick={onClose} className="text-sm text-slate-500">
            Close
          </button>
        </div>
        <div className="space-y-2">
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="colleague@company.com"
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
          />
          <div className="flex gap-2">
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as "member" | "admin")}
              className="rounded-lg border border-slate-200 px-2 py-2 text-sm"
            >
              <option value="member">Member</option>
              <option value="admin">Admin</option>
            </select>
            <button
              type="button"
              onClick={invite}
              disabled={busy || !email.trim()}
              className="flex-1 rounded-lg bg-blue-600 py-2 text-sm font-medium text-white disabled:opacity-50"
            >
              {busy ? <Loader2 className="mx-auto h-4 w-4 animate-spin" /> : "Invite"}
            </button>
          </div>
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        {msg && <p className="text-sm text-emerald-700">{msg}</p>}
        <ul className="divide-y divide-slate-100 text-sm">
          {members.map((m) => (
            <li key={m.id} className="flex items-center justify-between py-2">
              <div>
                <p className="font-medium">{m.name}</p>
                <p className="text-xs text-slate-500">{m.email}</p>
              </div>
              <span className="text-xs uppercase text-slate-500">{m.role}</span>
            </li>
          ))}
          {!members.length && (
            <li className="py-3 text-slate-500">No members listed yet.</li>
          )}
        </ul>
      </div>
    </div>
  );
}
