"use client";

import { useState } from "react";
import { createAuthProvider } from "@/lib/auth";

const devPasswordLogin = process.env.NEXT_PUBLIC_DEV_PASSWORD_LOGIN === "1";

export default function LoginForm({
  initialError,
  isInviteOnly,
}: {
  initialError?: string;
  isInviteOnly?: boolean;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [usePassword, setUsePassword] = useState(false);
  const [status, setStatus] = useState<"idle" | "loading" | "sent" | "error">(
    initialError ? "error" : "idle"
  );
  const [pending, setPending] = useState<"google" | "email" | null>(null);
  const [errorMessage, setErrorMessage] = useState(initialError ?? "");

  async function handleGoogle() {
    setStatus("loading");
    setPending("google");
    setErrorMessage("");
    try {
      await createAuthProvider().signInWithGoogle(
        `${window.location.origin}/callback`
      );
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Something went wrong."
      );
      setStatus("error");
      setPending(null);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;

    setStatus("loading");
    setPending("email");
    setErrorMessage("");

    try {
      const auth = createAuthProvider();
      const redirectTo = `${window.location.origin}/callback`;

      if (devPasswordLogin && usePassword) {
        await auth.signInWithPassword(email.trim(), password);
        window.location.href = "/";
        return;
      }

      await auth.signInWithMagicLink(email.trim(), redirectTo);
      setStatus("sent");
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Something went wrong."
      );
      setStatus("error");
      setPending(null);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4"
      style={{ backgroundColor: "var(--bg-canvas)" }}>
      <div
        className="w-full max-w-sm"
        style={{
          backgroundColor: "var(--bg-surface)",
          border: "1px solid var(--border-default)",
          borderRadius: "var(--radius-xl)",
          padding: "clamp(2rem, 5vw, 3rem)",
          boxShadow: "var(--shadow-lg-val)",
        }}
      >
        {/* Invite-only notice */}
        {isInviteOnly && (
          <div
            style={{
              marginBottom: "1.5rem",
              padding: "1rem 1.25rem",
              borderRadius: "var(--radius-md)",
              backgroundColor: "color-mix(in srgb, var(--status-warning) 12%, transparent)",
              border: "1px solid color-mix(in srgb, var(--status-warning) 40%, transparent)",
            }}
          >
            <p
              style={{
                fontFamily: "var(--font-inter, sans-serif)",
                fontSize: "0.9375rem",
                fontWeight: 600,
                color: "var(--ink-primary)",
                marginBottom: "0.25rem",
              }}
            >
              This app is invite-only.
            </p>
            <p
              style={{
                fontFamily: "var(--font-inter, sans-serif)",
                fontSize: "0.875rem",
                color: "var(--ink-secondary)",
                lineHeight: 1.5,
              }}
            >
              Ask Niri for an invitation, then try the link in your email again.
            </p>
          </div>
        )}

        {/* Logo / wordmark */}
        <div className="mb-8 text-center">
          <h1
            style={{
              fontFamily: "var(--font-fraunces, Georgia, serif)",
              fontSize: "2.25rem",
              fontWeight: 600,
              lineHeight: 1,
              letterSpacing: "-0.02em",
              color: "var(--ink-primary)",
            }}
          >
            Cookbook
          </h1>
          <p
            className="mt-2"
            style={{
              fontFamily: "var(--font-source-serif, Georgia, serif)",
              fontSize: "1rem",
              color: "var(--ink-secondary)",
            }}
          >
            Your personal digital cookbook
          </p>
        </div>

        {status === "sent" ? (
          <div className="text-center">
            <div
              style={{
                fontSize: "2.5rem",
                marginBottom: "1rem",
              }}
            >
              ✉️
            </div>
            <h2
              style={{
                fontFamily: "var(--font-fraunces, Georgia, serif)",
                fontSize: "1.25rem",
                fontWeight: 600,
                color: "var(--ink-primary)",
                marginBottom: "0.5rem",
              }}
            >
              Check your email
            </h2>
            <p
              style={{
                fontFamily: "var(--font-source-serif, Georgia, serif)",
                fontSize: "0.9375rem",
                color: "var(--ink-secondary)",
                lineHeight: 1.6,
              }}
            >
              We sent a sign-in link to{" "}
              <strong style={{ color: "var(--ink-primary)" }}>{email}</strong>.
              Open it on this same device. A link opened from another phone
              or by your email app&rsquo;s preview will not sign you in.
            </p>
            <button
              onClick={() => setStatus("idle")}
              style={{
                marginTop: "1.5rem",
                fontFamily: "var(--font-inter, sans-serif)",
                fontSize: "0.875rem",
                color: "var(--accent-primary)",
                background: "none",
                border: "none",
                cursor: "pointer",
                textDecoration: "underline",
              }}
            >
              Use a different email
            </button>
          </div>
        ) : (
          <>
            <button
              type="button"
              onClick={handleGoogle}
              disabled={status === "loading"}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "0.625rem",
                width: "100%",
                padding: "0.75rem 1rem",
                fontFamily: "var(--font-inter, sans-serif)",
                fontSize: "1rem",
                fontWeight: 600,
                color: "var(--ink-primary)",
                backgroundColor: "var(--bg-canvas)",
                border: "1px solid var(--border-default)",
                borderRadius: "var(--radius-md)",
                cursor: status === "loading" ? "not-allowed" : "pointer",
                marginBottom: "1.25rem",
              }}
            >
              <GoogleMark />
              {pending === "google" ? "Redirecting…" : "Continue with Google"}
            </button>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.75rem",
                marginBottom: "1.25rem",
              }}
            >
              <span style={{ flex: 1, height: 1, backgroundColor: "var(--border-default)" }} />
              <span
                style={{
                  fontFamily: "var(--font-inter, sans-serif)",
                  fontSize: "0.8125rem",
                  color: "var(--ink-tertiary)",
                }}
              >
                or use email
              </span>
              <span style={{ flex: 1, height: 1, backgroundColor: "var(--border-default)" }} />
            </div>

          <form onSubmit={handleSubmit}>
            <label
              htmlFor="email"
              style={{
                display: "block",
                fontFamily: "var(--font-inter, sans-serif)",
                fontSize: "0.875rem",
                fontWeight: 500,
                color: "var(--ink-secondary)",
                marginBottom: "0.5rem",
              }}
            >
              Email address
            </label>

            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              autoComplete="email"
              autoFocus
              disabled={status === "loading"}
              style={{
                display: "block",
                width: "100%",
                padding: "0.625rem 0.875rem",
                fontFamily: "var(--font-inter, sans-serif)",
                fontSize: "1rem",
                color: "var(--ink-primary)",
                backgroundColor: "var(--bg-muted)",
                border: "1px solid var(--border-default)",
                borderRadius: "var(--radius-md)",
                outline: "none",
                transition: "border-color var(--duration-fast)",
                marginBottom: "0.75rem",
              }}
              onFocus={(e) =>
                (e.target.style.borderColor = "var(--border-focus)")
              }
              onBlur={(e) =>
                (e.target.style.borderColor = "var(--border-default)")
              }
            />

            {devPasswordLogin && (
            <button
              type="button"
              onClick={() => setUsePassword((v) => !v)}
              style={{
                display: "block",
                marginBottom: "0.75rem",
                fontFamily: "var(--font-inter, sans-serif)",
                fontSize: "0.8125rem",
                color: "var(--ink-tertiary)",
                background: "none",
                border: "none",
                cursor: "pointer",
                padding: 0,
                textDecoration: "underline",
              }}
            >
              {usePassword ? "Use magic link instead" : "Sign in with password"}
            </button>
            )}

            {usePassword && (
              <>
                <label
                  htmlFor="password"
                  style={{
                    display: "block",
                    fontFamily: "var(--font-inter, sans-serif)",
                    fontSize: "0.875rem",
                    fontWeight: 500,
                    color: "var(--ink-secondary)",
                    marginBottom: "0.5rem",
                  }}
                >
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                  disabled={status === "loading"}
                  style={{
                    display: "block",
                    width: "100%",
                    padding: "0.625rem 0.875rem",
                    fontFamily: "var(--font-inter, sans-serif)",
                    fontSize: "1rem",
                    color: "var(--ink-primary)",
                    backgroundColor: "var(--bg-muted)",
                    border: "1px solid var(--border-default)",
                    borderRadius: "var(--radius-md)",
                    outline: "none",
                    transition: "border-color var(--duration-fast)",
                    marginBottom: "1rem",
                  }}
                  onFocus={(e) =>
                    (e.target.style.borderColor = "var(--border-focus)")
                  }
                  onBlur={(e) =>
                    (e.target.style.borderColor = "var(--border-default)")
                  }
                />
              </>
            )}

            {status === "error" && (
              <p
                style={{
                  fontFamily: "var(--font-inter, sans-serif)",
                  fontSize: "0.875rem",
                  color: "var(--status-danger)",
                  marginBottom: "1rem",
                }}
              >
                {errorMessage}
              </p>
            )}

            <button
              type="submit"
              disabled={status === "loading" || !email.trim()}
              style={{
                display: "block",
                width: "100%",
                padding: "0.75rem 1rem",
                fontFamily: "var(--font-inter, sans-serif)",
                fontSize: "1rem",
                fontWeight: 600,
                color: "var(--ink-inverse)",
                backgroundColor:
                  status === "loading" || !email.trim()
                    ? "var(--ink-tertiary)"
                    : "var(--accent-primary)",
                border: "none",
                borderRadius: "var(--radius-md)",
                cursor:
                  status === "loading" || !email.trim()
                    ? "not-allowed"
                    : "pointer",
                transition: "background-color var(--duration-fast)",
              }}
            >
              {pending === "email"
                ? devPasswordLogin && usePassword
                  ? "Signing in…"
                  : "Sending…"
                : devPasswordLogin && usePassword
                  ? "Sign in"
                  : "Send sign-in link"}
            </button>
          </form>
          </>
        )}
      </div>
    </div>
  );
}

function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615z"
      />
      <path
        fill="#34A853"
        d="M9 18c2.43 0 4.467-.806 5.956-2.184l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z"
      />
      <path
        fill="#FBBC05"
        d="M3.964 10.706A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.706V4.962H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.038l3.007-2.332z"
      />
      <path
        fill="#EA4335"
        d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.962L3.964 7.294C4.672 5.163 6.656 3.58 9 3.58z"
      />
    </svg>
  );
}
