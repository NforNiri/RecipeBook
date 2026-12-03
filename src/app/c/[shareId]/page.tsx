import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCookbookShare } from "@/lib/db/queries/recipes";
import { RecipeCard } from "@/components/recipe/recipe-card";

// Revocable secret URL — always read the current share id from the database.
export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ shareId: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { shareId } = await params;
  const share = await getCookbookShare(shareId);
  if (!share) return { title: "Cookbook not found" };

  const title = share.ownerDisplayName
    ? `${share.ownerDisplayName}'s Cookbook`
    : "Cookbook";

  return {
    title,
    description: "A shared cookbook.",
    openGraph: { title, description: "A shared cookbook.", type: "website" },
  };
}

export default async function CookbookSharePage({ params }: PageProps) {
  const { shareId } = await params;
  const share = await getCookbookShare(shareId);
  if (!share) notFound();

  const heading = share.ownerDisplayName
    ? `${share.ownerDisplayName}'s Cookbook`
    : "Cookbook";

  return (
    <div
      style={{
        minHeight: "100dvh",
        backgroundColor: "var(--bg-canvas)",
      }}
    >
      <header
        style={{
          padding: "16px 24px",
          borderBottom: "1px solid var(--border-default)",
          backgroundColor: "var(--bg-surface)",
        }}
      >
        <span
          style={{
            fontFamily: "var(--font-fraunces, Georgia, serif)",
            fontSize: "1.125rem",
            fontWeight: 600,
            color: "var(--ink-primary)",
            letterSpacing: "-0.01em",
          }}
        >
          {heading}
        </span>
      </header>

      <main
        style={{
          maxWidth: "var(--container-app, 1280px)",
          margin: "0 auto",
          padding: "40px 24px 80px",
        }}
      >
        <h1
          style={{
            fontFamily: "var(--font-fraunces, Georgia, serif)",
            fontSize: "clamp(2rem, 5vw, 3rem)",
            fontWeight: 600,
            color: "var(--ink-primary)",
            letterSpacing: "-0.02em",
            lineHeight: 1.1,
            marginBottom: 8,
          }}
        >
          {heading}
        </h1>
        <p
          style={{
            fontFamily: "var(--font-source-serif, Georgia, serif)",
            fontSize: "1.0625rem",
            color: "var(--ink-secondary)",
            marginBottom: 32,
          }}
        >
          {share.recipes.length === 1
            ? "1 recipe"
            : `${share.recipes.length} recipes`}
        </p>

        {share.recipes.length === 0 ? (
          <p
            style={{
              fontFamily: "var(--font-source-serif, Georgia, serif)",
              fontSize: "1.0625rem",
              color: "var(--ink-tertiary)",
              fontStyle: "italic",
            }}
          >
            This cookbook doesn&apos;t have any recipes yet.
          </p>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
              gap: 24,
            }}
          >
            {share.recipes.map((recipe) => (
              <RecipeCard
                key={recipe.id}
                recipe={recipe}
                hrefBase={`/c/${shareId}/r`}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
