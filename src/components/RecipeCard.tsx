import { useState } from 'react';
import { Check, ShoppingBag, UtensilsCrossed } from 'lucide-react';
import type { MatchedRecipe } from '../types/recipe';
import { getRecipeImages } from '../utils/recipeImages';
import { formatCop } from '../utils/recipeMatcher';
import { RecipeAudioPlayer } from './RecipeAudioPlayer';

interface RecipeCardProps {
  recipe: MatchedRecipe;
  servings: number;
  typicalDeliveryCop: number;
  isExpanded: boolean;
  onToggleExpand: () => void;
}

interface SafeImageProps {
  src: string;
  alt: string;
  caption: string;
  aspectClass?: string;
}

function SafeDishImage({ src, alt, caption, aspectClass = 'aspect-[4/3]' }: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  return (
    <figure className="space-y-1.5">
      <div
        className={`relative w-full ${aspectClass} overflow-hidden rounded-[14px] border border-[#dce6e2] bg-[#f2f7f5]`}
      >
        {!failed ? (
          <img
            src={src}
            alt={alt}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className="h-full w-full object-cover transition-transform duration-300 ease-out hover:scale-[1.02]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 px-4 text-center text-[#556a65]">
            <UtensilsCrossed className="h-5 w-5 opacity-70" />
            <span className="text-xs font-medium">{caption}</span>
          </div>
        )}
      </div>
      <figcaption className="text-[12.5px] font-medium text-[#4b615c]">
        {caption}
      </figcaption>
    </figure>
  );
}

export function RecipeCard({
  recipe,
  servings,
  typicalDeliveryCop,
  isExpanded,
  onToggleExpand,
}: RecipeCardProps) {
  const [thumbFailed, setThumbFailed] = useState(false);
  const images = getRecipeImages(recipe);

  const safeServings = Math.max(1, servings);
  const totalCost = recipe.costPerPersonCop * safeServings;
  const deliveryTotal = Math.max(0, typicalDeliveryCop) * safeServings;
  const savings = deliveryTotal - totalCost;
  const usedCount = recipe.usedIngredients.length;

  const matchLabel =
    usedCount === 1
      ? 'Usa 1 de tus ingredientes'
      : usedCount > 1
        ? `Usa ${usedCount} de tus ingredientes`
        : 'Receta sugerida';

  const hasDualImages = Boolean(images?.ingredientsImage && images?.resultImage);
  const hasSingleResult = Boolean(!hasDualImages && images?.resultImage);

  return (
    <article className="rounded-[20px] border border-[#d1ddd8] bg-white overflow-hidden transition-colors">
      <div className="p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
              <h3 className="text-[20px] sm:text-[21px] font-bold tracking-[-0.01em] text-[#0f2622]">
                {recipe.title}
              </h3>
              {recipe.source === 'generated' && (
                <span className="text-xs font-medium text-[#4b615c]">
                  Idea nueva
                </span>
              )}
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2 text-[13px] font-semibold">
              <span className="inline-flex items-center rounded-full bg-[#e7ecea] px-3 py-1 text-[#263834] tabular-nums whitespace-nowrap">
                {recipe.minutes} min
              </span>
              <span className="inline-flex items-center rounded-full bg-[#ffe7dc] px-3 py-1 text-[#9a3412] tabular-nums whitespace-nowrap">
                {formatCop(recipe.costPerPersonCop)} por persona
              </span>
              <span className="inline-flex items-center rounded-full bg-[#d9f0e7] px-3 py-1 text-[#0f5c46] whitespace-nowrap">
                {matchLabel}
              </span>
            </div>

            <p className="mt-3.5 text-[15px] font-semibold tabular-nums leading-snug">
              {savings > 0 ? (
                <span className="text-[#0e694f]">
                  Ahorras ≈ {formatCop(savings)} frente a pedir domicilio para {safeServings}
                </span>
              ) : savings === 0 ? (
                <span className="text-[#4b615c]">
                  Cuesta lo mismo que pedir domicilio para {safeServings}
                </span>
              ) : (
                <span className="text-[#9a3412]">
                  Cuesta ≈ {formatCop(Math.abs(savings))} más que tu domicilio para {safeServings}
                </span>
              )}
            </p>
          </div>

          {!isExpanded && images?.resultImage && !thumbFailed && (
            <div className="hidden sm:block h-[78px] w-[104px] shrink-0 overflow-hidden rounded-[12px] border border-[#dce6e2] bg-[#f2f7f5]">
              <img
                src={images.resultImage}
                alt={images.resultAlt ?? recipe.title}
                loading="lazy"
                referrerPolicy="no-referrer"
                onError={() => setThumbFailed(true)}
                className="h-full w-full object-cover"
              />
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onToggleExpand}
          aria-expanded={isExpanded}
          className="mt-2 -ml-2 inline-flex min-h-[44px] items-center px-2 text-[14px] font-medium text-[#2f4540] transition-colors hover:text-[#0f2622] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0f2622] focus-visible:ring-offset-2 rounded-lg cursor-pointer"
        >
          {isExpanded ? 'Ocultar pasos' : 'Ver pasos'}
        </button>
      </div>

      {isExpanded && (
        <div className="border-t border-[#e5ece9] px-5 py-5 sm:px-6 text-[15px] leading-relaxed text-[#182f2b] space-y-5">
          {/* AI Voice Dictation Player */}
          <RecipeAudioPlayer recipe={recipe} servings={safeServings} />

          {/* AI Photos: Ingredients + Finished Dish */}
          {hasDualImages && images && (
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <SafeDishImage
                src={images.ingredientsImage!}
                alt={images.ingredientsAlt ?? `Ingredientes para ${recipe.title}`}
                caption={images.isReference ? 'Ingredientes de referencia' : 'Ingredientes'}
              />
              <SafeDishImage
                src={images.resultImage!}
                alt={images.resultAlt ?? `Resultado de ${recipe.title}`}
                caption={images.isReference ? 'Resultado de referencia' : 'Resultado final'}
              />
            </div>
          )}

          {hasSingleResult && images && (
            <div className="max-w-[380px]">
              <SafeDishImage
                src={images.resultImage!}
                alt={images.resultAlt ?? `Resultado de ${recipe.title}`}
                caption={images.isReference ? 'Resultado de referencia' : 'Resultado final'}
              />
            </div>
          )}

          {/* Visual Ingredient Breakdown */}
          <div className="space-y-2.5">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {recipe.usedIngredients.map((ing) => (
                <div
                  key={`have-${ing}`}
                  className="flex items-center gap-2.5 rounded-[12px] bg-[#edf7f2] px-3.5 py-2.5 text-[14px] text-[#0f4c3b]"
                >
                  <Check className="h-4 w-4 shrink-0 text-[#0f5c46]" aria-hidden="true" />
                  <span className="capitalize font-medium">{ing}</span>
                  <span className="ml-auto text-[12px] font-medium text-[#2d6d5a]">Lo tienes</span>
                </div>
              ))}
              {recipe.missingIngredients.map((ing) => (
                <div
                  key={`miss-${ing}`}
                  className="flex items-center gap-2.5 rounded-[12px] bg-[#f6f8f7] px-3.5 py-2.5 text-[14px] text-[#334944]"
                >
                  <ShoppingBag className="h-4 w-4 shrink-0 text-[#728580]" aria-hidden="true" />
                  <span className="capitalize font-medium">{ing}</span>
                  <span className="ml-auto text-[12px] text-[#5e736e]">Te falta</span>
                </div>
              ))}
            </div>
            <p className="text-[14px] text-[#364d48]">
              <strong className="font-bold text-[#0f2622]">Usas:</strong>{' '}
              {usedCount > 0 ? recipe.usedIngredients.join(', ') : 'ninguno de los ingredientes indicados'}
              {' · '}
              <strong className="font-bold text-[#0f2622]">Te falta:</strong>{' '}
              {recipe.missingIngredients.length > 0
                ? recipe.missingIngredients.join(', ')
                : 'nada, tienes todo en casa'}
            </p>
          </div>

          <p className="tabular-nums text-[#203632]">
            Para {safeServings} {safeServings === 1 ? 'persona' : 'personas'}: ≈{' '}
            <span className="font-semibold">{formatCop(totalCost)}</span> en total.
          </p>

          <ol className="list-decimal space-y-2 pl-5 marker:text-[#2f4540] marker:font-medium">
            {recipe.steps.map((step, index) => (
              <li key={index} className="pl-1">
                {step}
              </li>
            ))}
          </ol>

          <p className="pt-1 text-[#1c322e]">
            <strong className="font-bold text-[#0f2622]">Por qué te conviene:</strong>{' '}
            {recipe.whyItWorks}
          </p>
        </div>
      )}
    </article>
  );
}
