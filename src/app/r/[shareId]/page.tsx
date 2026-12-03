import { getRecipeByShareId } from "@/lib/db/queries/recipes";
import { PublicRecipeView } from "@/components/recipe/public-recipe-view";
import { GuestRatingForm } from "@/components/recipe/guest-rating-form";
import type { Metadata } from "next";

// Cache this page for 60 s on Vercel's CDN; serve stale for up to 1 h.
// This is set both here (Next.js ISR) and in next.config.ts (explicit header).
export const revalidate = 60;

interface PageProps {
  params: Promise<{ shareId: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { shareId } = await params;
  const recipe = await getRecipeByShareId(shareId);
  if (!recipe) return { title: "Recipe not found" };

  const description = recipe.description ?? "A shared recipe.";
  return {
    title: recipe.title,
    description,
    openGraph: {
      title: recipe.title,
      description,
      type: "article",
      ...(recipe.heroImageUrl
        ? { images: [{ url: recipe.heroImageUrl, width: 1280, height: 720, alt: recipe.title }] }
        : {}),
    },
    twitter: {
      card: recipe.heroImageUrl ? "summary_large_image" : "summary",
      title: recipe.title,
      description,
      ...(recipe.heroImageUrl ? { images: [recipe.heroImageUrl] } : {}),
    },
  };
}

export default async function PublicRecipePage({ params }: PageProps) {
  const { shareId } = await params;
  const recipe = await getRecipeByShareId(shareId);

  if (!recipe) {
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
            Recipe not found
          </h1>
          <p
            style={{
              fontFamily: "var(--font-source-serif, Georgia, serif)",
              fontSize: "1.0625rem",
              color: "var(--ink-secondary)",
              lineHeight: 1.6,
            }}
          >
            This recipe is no longer shared or the link may have expired.
          </p>
        </div>
      </div>
    );
  }

  return (
    <PublicRecipeView
      recipe={recipe}
      footer={<GuestRatingForm shareId={shareId} />}
    />
  );
}
