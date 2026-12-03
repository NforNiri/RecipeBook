export default function CookbookNotFound() {
  return (
    <div
      style={{
        minHeight: "100dvh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
        backgroundColor: "var(--bg-canvas)",
      }}
    >
      <div style={{ textAlign: "center", maxWidth: 400 }}>
        <h1
          style={{
            fontFamily: "var(--font-fraunces, Georgia, serif)",
            fontSize: "2rem",
            fontWeight: 600,
            color: "var(--ink-primary)",
            marginBottom: 12,
          }}
        >
          Cookbook not found
        </h1>
        <p
          style={{
            fontFamily: "var(--font-source-serif, Georgia, serif)",
            fontSize: "1.0625rem",
            color: "var(--ink-secondary)",
            lineHeight: 1.6,
          }}
        >
          This link is no longer shared, or it may have been rotated.
        </p>
      </div>
    </div>
  );
}
