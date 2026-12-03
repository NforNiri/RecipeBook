"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Copy, Globe, Lock, RefreshCw } from "lucide-react";
import {
  disableCookbookShare,
  enableCookbookShare,
  rotateCookbookShare,
} from "./actions";

const labelStyle: React.CSSProperties = {
  fontFamily: "var(--font-inter, sans-serif)",
  fontSize: "0.8125rem",
  fontWeight: 500,
  color: "var(--ink-secondary)",
};

const inputStyle: React.CSSProperties = {
  flex: 1,
  padding: "9px 12px",
  borderRadius: "var(--radius-md)",
  border: "1px solid var(--border-default)",
  backgroundColor: "var(--bg-muted)",
  color: "var(--ink-primary)",
  fontFamily: "var(--font-inter, sans-serif)",
  fontSize: "0.875rem",
  outline: "none",
  minWidth: 0,
};

const btnBase: React.CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  gap: 6,
  padding: "9px 16px",
  borderRadius: "var(--radius-md)",
  border: "1px solid var(--border-default)",
  backgroundColor: "transparent",
  color: "var(--ink-secondary)",
  fontFamily: "var(--font-inter, sans-serif)",
  fontSize: "0.875rem",
  fontWeight: 500,
  cursor: "pointer",
  flexShrink: 0,
};

export function CookbookShareSection({
  currentShareId,
}: {
  currentShareId: string | null;
}) {
  const router = useRouter();
  const [shareId, setShareId] = useState(currentShareId);
  const [isPending, startTransition] = useTransition();
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const siteUrl =
    typeof window !== "undefined"
      ? window.location.origin
      : process.env.NEXT_PUBLIC_SITE_URL ?? "";
  const shareUrl = shareId ? `${siteUrl}/c/${shareId}` : null;

  function handleToggle() {
    setError(null);
    startTransition(async () => {
      if (shareId) {
        const result = await disableCookbookShare();
        if (!result.ok) {
          setError(result.error ?? "Could not turn off sharing.");
          return;
        }
        setShareId(null);
      } else {
        const result = await enableCookbookShare();
        if (!result.ok) {
          setError(result.error);
          return;
        }
        setShareId(result.shareId);
      }
      router.refresh();
    });
  }

  function handleRotate() {
    setError(null);
    startTransition(async () => {
      const result = await rotateCookbookShare();
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setShareId(result.shareId);
      router.refresh();
    });
  }

  function handleCopy() {
    if (!shareUrl) return;
    navigator.clipboard.writeText(shareUrl).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  const enabled = Boolean(shareId);

  return (
    <div>
      <label
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          cursor: isPending ? "wait" : "pointer",
          marginBottom: enabled ? 20 : 0,
        }}
      >
        <button
          type="button"
          role="switch"
          aria-checked={enabled}
          onClick={handleToggle}
          disabled={isPending}
          style={{
            position: "relative",
            width: 44,
            height: 24,
            borderRadius: 12,
            border: "none",
            backgroundColor: enabled
              ? "var(--accent-primary)"
              : "var(--border-default)",
            cursor: isPending ? "wait" : "pointer",
            flexShrink: 0,
            opacity: isPending ? 0.6 : 1,
          }}
        >
          <span
            style={{
              position: "absolute",
              top: 2,
              left: enabled ? 22 : 2,
              width: 20,
              height: 20,
              borderRadius: "50%",
              backgroundColor: "#fff",
              boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
            }}
          />
        </button>
        <span
          style={{
            ...labelStyle,
            fontSize: "0.9375rem",
            display: "flex",
            alignItems: "center",
            gap: 6,
          }}
        >
          {enabled ? (
            <>
              <Globe size={14} style={{ color: "var(--accent-primary)" }} />
              <span style={{ color: "var(--ink-primary)", fontWeight: 500 }}>
                Shared
              </span>
              <span style={{ color: "var(--ink-tertiary)" }}>
                — anyone with the link can browse every recipe
              </span>
            </>
          ) : (
            <>
              <Lock size={14} />
              <span>Off</span>
              <span style={{ color: "var(--ink-tertiary)" }}>
                — the cookbook link is disabled
              </span>
            </>
          )}
        </span>
      </label>

      {enabled && shareUrl && (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <label style={labelStyle}>Cookbook link</label>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <input
              type="text"
              readOnly
              value={shareUrl}
              style={inputStyle}
              onFocus={(e) => e.target.select()}
            />
            <button
              type="button"
              onClick={handleCopy}
              style={{
                ...btnBase,
                backgroundColor: copied ? "var(--accent-soft)" : undefined,
                borderColor: copied ? "var(--accent-primary)" : undefined,
                color: copied ? "var(--accent-primary)" : undefined,
              }}
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? "Copied!" : "Copy"}
            </button>
          </div>
          <div>
            <button
              type="button"
              onClick={handleRotate}
              disabled={isPending}
              style={{
                ...btnBase,
                opacity: isPending ? 0.5 : 1,
                cursor: isPending ? "wait" : "pointer",
              }}
            >
              <RefreshCw size={13} />
              Rotate link
            </button>
            <p
              style={{
                marginTop: 6,
                fontFamily: "var(--font-inter, sans-serif)",
                fontSize: "0.75rem",
                color: "var(--ink-tertiary)",
              }}
            >
              Generates a new link. The old link stops working immediately.
            </p>
          </div>
        </div>
      )}

      {error && (
        <p
          style={{
            marginTop: 12,
            fontFamily: "var(--font-inter, sans-serif)",
            fontSize: "0.875rem",
            color: "var(--status-danger)",
          }}
        >
          {error}
        </p>
      )}
    </div>
  );
}
