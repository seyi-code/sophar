"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogIn, LogOut, User } from "lucide-react";
import { signOut } from "@/lib/auth/client";
import { cn } from "@/lib/utils/cn";

type MeResponse = {
  authenticated: boolean;
  demo?: boolean;
  role?: string | null;
  user?: { id: string; name?: string; email?: string } | null;
};

export function UserMenu({
  organizationId,
  onRole,
}: {
  organizationId?: string | null;
  onRole?: (role: string | null) => void;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [me, setMe] = useState<MeResponse | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const q = organizationId
      ? `?organizationId=${encodeURIComponent(organizationId)}`
      : "";
    fetch(`/api/me${q}`)
      .then((r) => r.json())
      .then((json: MeResponse) => {
        setMe(json);
        onRole?.(json.role ?? (json.demo ? "owner" : null));
      })
      .catch(() => setMe({ authenticated: false, demo: true, role: "owner" }));
  }, [organizationId, onRole]);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch {
      /* ignore */
    }
    try {
      localStorage.removeItem("sophar.org");
    } catch {
      /* ignore */
    }
    setOpen(false);
    router.push("/login");
    router.refresh();
  };

  const label =
    me?.user?.name ||
    me?.user?.email ||
    (me?.demo || !me?.authenticated ? "Demo" : "Account");

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-1.5 rounded-lg border border-border px-2 py-1.5 text-xs hover:bg-muted sm:px-3 sm:text-sm"
        title="Account"
      >
        <User className="h-4 w-4" />
        <span className="hidden max-w-[6rem] truncate sm:inline">{label}</span>
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-1 w-56 rounded-xl border border-border bg-card py-1 shadow-lg">
          <div className="border-b border-border px-3 py-2">
            <p className="truncate text-sm font-medium">{label}</p>
            {me?.role && (
              <p className="text-[10px] uppercase tracking-wide text-muted-foreground">
                Role · {me.role}
              </p>
            )}
            {me?.demo && (
              <p className="text-[10px] text-amber-600">Demo session</p>
            )}
          </div>

          {!me?.authenticated && (
            <Link
              href="/login"
              className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-muted"
              onClick={() => setOpen(false)}
            >
              <LogIn className="h-4 w-4" />
              Sign in
            </Link>
          )}

          <button
            type="button"
            onClick={handleSignOut}
            className={cn(
              "flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-muted",
              "text-red-600"
            )}
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}
