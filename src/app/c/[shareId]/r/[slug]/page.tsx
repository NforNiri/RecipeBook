import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCookbookRecipe } from "@/lib/db/queries/recipes";
import { PublicRecipeView } from "@/components/recipe/public-recipe-view";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ shareId: string; slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { shareId, slug } = await params;
  const recipe = await getCookbookRecipe(shareId, slug);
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
        ? {
            images: [
              { url: recipe.heroImageUrl, width: 1280, height: 720, alt: recipe.title },
            ],
          }
        : {}),
    },
  };
}

export default async function CookbookRecipePage({ params }: PageProps) {
  const { shareId, slug } = await params;
  const recipe = await getCookbookRecipe(shareId, slug);
  if (!recipe) notFound();

  return (
    <PublicRecipeView recipe={recipe} backHref={`/c/${shareId}`} />
  );
}
