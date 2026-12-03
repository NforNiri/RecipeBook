import Link from "next/link";
import { Clock, Users } from "lucide-react";
import type { ReactNode } from "react";
import type { Recipe } from "@/types/recipe";
import { RecipeHero } from "@/components/recipe/recipe-hero";
import { InstructionsView } from "@/components/recipe/instructions-view";
import { IngredientsList } from "@/components/recipe/ingredients-list";

function formatTime(minutes: number | null): string | null {
  if (!minutes) return null;
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m ? `${h}h ${m}m` : `${h}h`;
}

const CATEGORY_LABELS: Record<string, string> = {
  breakfast: "Breakfast",
  lunch: "Lunch",
  dinner: "Dinner",
  dessert: "Dessert",
  baking: "Baking",
  soup: "Soup",
  salad: "Salad",
  sauce: "Sauce",
  drink: "Drink",
  snack: "Snack",
  other: "Other",
};

export function PublicRecipeView({
  recipe,
  backHref = null,
  footer = null,
}: {
  recipe: Recipe;
  /** When set, shows a link back to the cookbook index. */
  backHref?: string | null;
  /** Extra content under the instructions, such as the guest rating form. */
  footer?: ReactNode;
}) {
  const prepStr = formatTime(recipe.prepMinutes);
  const cookStr = formatTime(recipe.cookMinutes);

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
        {backHref ? (
          <Link
            href={backHref}
            style={{
              fontFamily: "var(--font-fraunces, Georgia, serif)",
              fontSize: "1.125rem",
              fontWeight: 600,
              color: "var(--ink-primary)",
              letterSpacing: "-0.01em",
              textDecoration: "none",
            }}
          >
            Cookbook
          </Link>
        ) : (
          <span
            style={{
              fontFamily: "var(--font-fraunces, Georgia, serif)",
              fontSize: "1.125rem",
              fontWeight: 600,
              color: "var(--ink-primary)",
              letterSpacing: "-0.01em",
            }}
          >
            Cookbook
          </span>
        )}
      </header>

      <main
        style={{
          maxWidth: "var(--container-app, 1280px)",
          margin: "0 auto",
          padding: "32px 24px 80px",
        }}
      >
        <div style={{ marginBottom: 32 }}>
          <RecipeHero
            imageUrl={recipe.heroImageUrl}
            title={recipe.title}
            recipeId={recipe.id}
          />
        </div>

        <div
          style={{ display: "grid", gridTemplateColumns: "1fr", gap: 40 }}
          className="md:grid-cols-[1fr_240px]"
        >
          <div>
            {backHref && (
              <Link
                href={backHref}
                style={{
                  display: "inline-block",
                  marginBottom: 16,
                  fontFamily: "var(--font-inter, sans-serif)",
                  fontSize: "0.875rem",
                  fontWeight: 500,
                  color: "var(--ink-secondary)",
                  textDecoration: "none",
                }}
              >
                ← Back to cookbook
              </Link>
            )}

            <h1
              style={{
                fontFamily: "var(--font-fraunces, Georgia, serif)",
                fontSize: "clamp(2rem, 5vw, 3rem)",
                fontWeight: 600,
                color: "var(--ink-primary)",
                letterSpacing: "-0.02em",
                lineHeight: 1.1,
                marginBottom: 12,
              }}
            >
              {recipe.title}
            </h1>

            {recipe.description && (
              <p
                style={{
                  fontFamily: "var(--font-source-serif, Georgia, serif)",
                  fontSize: "1.125rem",
                  lineHeight: 1.7,
                  color: "var(--ink-secondary)",
                  marginBottom: 24,
                }}
              >
                {recipe.description}
              </p>
            )}

            {recipe.tags.length > 0 && (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 32 }}>
                {recipe.tags.map((tag) => (
                  <span
                    key={tag}
                    style={{
                      padding: "3px 12px",
                      borderRadius: "var(--radius-full)",
                      backgroundColor: "var(--accent-soft)",
                      color: "var(--ink-secondary)",
                      fontFamily: "var(--font-inter, sans-serif)",
                      fontSize: "0.8125rem",
                      fontWeight: 500,
                    }}
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}

            <section style={{ marginBottom: 40 }}>
              <h2
                style={{
                  fontFamily: "var(--font-fraunces, Georgia, serif)",
                  fontSize: "1.5rem",
                  fontWeight: 500,
                  color: "var(--ink-primary)",
                  letterSpacing: "-0.01em",
                  marginBottom: 16,
                  paddingBottom: 8,
                  borderBottom: "1px solid var(--border-default)",
                }}
              >
                Ingredients
              </h2>
              <IngredientsList ingredients={recipe.ingredients} />
            </section>

            <section>
              <h2
                style={{
                  fontFamily: "var(--font-fraunces, Georgia, serif)",
                  fontSize: "1.5rem",
                  fontWeight: 500,
                  color: "var(--ink-primary)",
                  letterSpacing: "-0.01em",
                  marginBottom: 16,
                  paddingBottom: 8,
                  borderBottom: "1px solid var(--border-default)",
                }}
              >
                Instructions
              </h2>
              <InstructionsView doc={recipe.instructions} />
            </section>

            {footer}
          </div>

          <aside>
            <div
              style={{
                backgroundColor: "var(--bg-surface)",
                border: "1px solid var(--border-default)",
                borderRadius: "var(--radius-lg)",
                padding: "20px",
                display: "flex",
                flexDirection: "column",
                gap: 12,
                position: "sticky",
                top: 24,
              }}
            >
              <MetaRow
                label="Category"
                value={CATEGORY_LABELS[recipe.category] ?? recipe.category}
              />
              {prepStr && (
                <MetaRow label="Prep" value={prepStr} icon={<Clock size={14} />} />
              )}
              {cookStr && (
                <MetaRow label="Cook" value={cookStr} icon={<Clock size={14} />} />
              )}
              {(recipe.prepMinutes || recipe.cookMinutes) && (
                <MetaRow
                  label="Total"
                  value={
                    formatTime(
                      (recipe.prepMinutes ?? 0) + (recipe.cookMinutes ?? 0)
                    ) ?? "—"
                  }
                  icon={<Clock size={14} />}
                />
              )}
              {recipe.servings && (
                <MetaRow
                  label="Servings"
                  value={String(recipe.servings)}
                  icon={<Users size={14} />}
                />
              )}
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

function MetaRow({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon?: ReactNode;
}) {
  return (
    <div>
      <dt
        style={{
          fontFamily: "var(--font-inter, sans-serif)",
          fontSize: "0.6875rem",
          fontWeight: 500,
          letterSpacing: "0.06em",
          textTransform: "uppercase",
          color: "var(--ink-tertiary)",
          marginBottom: 2,
        }}
      >
        {label}
      </dt>
      <dd
        style={{
          display: "flex",
          alignItems: "center",
          gap: 6,
          fontFamily: "var(--font-inter, sans-serif)",
          fontSize: "0.9375rem",
          fontWeight: 500,
          color: "var(--ink-primary)",
          margin: 0,
        }}
      >
        {icon && <span style={{ color: "var(--ink-secondary)" }}>{icon}</span>}
        {value}
      </dd>
    </div>
  );
}
