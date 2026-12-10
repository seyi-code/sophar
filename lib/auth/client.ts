"use client";

type AuthResult = {
  data?: unknown;
  error?: { message?: string; status?: number } | null;
};

async function postJson(path: string, body: Record<string, unknown>): Promise<AuthResult> {
  try {
    const res = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(body),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        error: {
          message:
            (json as { message?: string }).message ||
            (json as { error?: string }).error ||
            `Request failed (${res.status})`,
          status: res.status,
        },
      };
    }
    return { data: json, error: null };
  } catch (err) {
    return {
      error: {
        message: err instanceof Error ? err.message : "Network error",
      },
    };
  }
}

export const signIn = {
  email: async (input: { email: string; password: string }) =>
    postJson("/api/auth/sign-in/email", {
      email: input.email,
      password: input.password,
    }),
  social: async (input: { provider: "google" | "github"; callbackURL?: string }) => {
    const callbackURL = input.callbackURL || "/";
    window.location.href = `/api/auth/sign-in/social?provider=${encodeURIComponent(
      input.provider
    )}&callbackURL=${encodeURIComponent(callbackURL)}`;
    return { data: null, error: null };
  },
};

export const signUp = {
  email: async (input: { email: string; password: string; name: string }) =>
    postJson("/api/auth/sign-up/email", {
      email: input.email,
      password: input.password,
      name: input.name,
    }),
};

export async function signOut() {
  return postJson("/api/auth/sign-out", {});
}
