import { useEffect, useMemo, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import {
  DIET_OPTIONS,
  RECIPE_CATALOG,
  SEARCH_EXAMPLES,
  TIME_OPTIONS,
} from './data/recipes';
import { RecipeCard } from './components/RecipeCard';
import type { DietOption, MatchedRecipe, TimeLimit } from './types/recipe';
import { matchRecipes, parseUserIngredients } from './utils/recipeMatcher';

const STORAGE_KEY = 'que-cocino-hoy-state-v1';

interface SavedState {
  ingredients: [string, string, string];
  maxMinutes: TimeLimit;
  diet: DietOption;
  servings: string;
  typicalDelivery: string;
}

const DEFAULT_STATE: SavedState = {
  ingredients: ['Leche', 'Platano', ''],
  maxMinutes: 15,
  diet: 'Cualquiera',
  servings: '4',
  typicalDelivery: '30000',
};

function loadSavedState(): SavedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<SavedState>;
    const ing =
      Array.isArray(parsed.ingredients) && parsed.ingredients.length === 3
        ? ([
            String(parsed.ingredients[0] ?? ''),
            String(parsed.ingredients[1] ?? ''),
            String(parsed.ingredients[2] ?? ''),
          ] as [string, string, string])
        : DEFAULT_STATE.ingredients;

    const maxMinutes: TimeLimit = TIME_OPTIONS.includes(parsed.maxMinutes as TimeLimit)
      ? (parsed.maxMinutes as TimeLimit)
      : DEFAULT_STATE.maxMinutes;

    const diet: DietOption = DIET_OPTIONS.includes(parsed.diet as DietOption)
      ? (parsed.diet as DietOption)
      : DEFAULT_STATE.diet;

    return {
      ingredients: ing,
      maxMinutes,
      diet,
      servings: typeof parsed.servings === 'string' && parsed.servings ? parsed.servings : DEFAULT_STATE.servings,
      typicalDelivery:
        typeof parsed.typicalDelivery === 'string' && parsed.typicalDelivery !== ''
          ? parsed.typicalDelivery
          : DEFAULT_STATE.typicalDelivery,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export default function App() {
  const initial = useMemo(() => loadSavedState(), []);

  const [ingredients, setIngredients] = useState<[string, string, string]>(initial.ingredients);
  const [maxMinutes, setMaxMinutes] = useState<TimeLimit>(initial.maxMinutes);
  const [diet, setDiet] = useState<DietOption>(initial.diet);
  const [servingsInput, setServingsInput] = useState<string>(initial.servings);
  const [deliveryInput, setDeliveryInput] = useState<string>(initial.typicalDelivery);

  // Active committed query (updates immediately on chip click, example click, or submit)
  const [activeIngredients, setActiveIngredients] = useState<[string, string, string]>(
    initial.ingredients
  );
  const [exampleIndex, setExampleIndex] = useState<number>(1);

  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [generatedRecipes, setGeneratedRecipes] = useState<MatchedRecipe[]>([]);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generateError, setGenerateError] = useState<string | null>(null);

  const resultsRef = useRef<HTMLElement | null>(null);
  const generatedRef = useRef<HTMLDivElement | null>(null);

  const servings = useMemo(() => {
    const parsed = parseInt(servingsInput, 10);
    if (!Number.isFinite(parsed) || parsed < 1) return 1;
    return Math.min(20, parsed);
  }, [servingsInput]);

  const typicalDeliveryCop = useMemo(() => {
    const cleaned = deliveryInput.replace(/[^\d]/g, '');
    const parsed = parseInt(cleaned, 10);
    if (!Number.isFinite(parsed) || parsed < 0) return 0;
    return parsed;
  }, [deliveryInput]);

  const matchedRecipes = useMemo(
    () => matchRecipes(RECIPE_CATALOG, activeIngredients, maxMinutes, diet),
    [activeIngredients, maxMinutes, diet]
  );

  // Keep first matching recipe expanded automatically on new search results
  useEffect(() => {
    if (matchedRecipes.length > 0) {
      const firstId = matchedRecipes[0].id;
      setExpandedIds((prev) => {
        if (Object.keys(prev).length > 0) return prev;
        return { [firstId]: true };
      });
    }
  }, [matchedRecipes]);

  // Persist user inputs locally
  useEffect(() => {
    try {
      const payload: SavedState = {
        ingredients: activeIngredients,
        maxMinutes,
        diet,
        servings: servingsInput,
        typicalDelivery: deliveryInput,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [activeIngredients, maxMinutes, diet, servingsInput, deliveryInput]);

  const parsedActiveIngredients = useMemo(
    () => parseUserIngredients(activeIngredients),
    [activeIngredients]
  );

  const summaryText = useMemo(() => {
    const count = matchedRecipes.length;
    const countLabel = count === 1 ? '1 receta' : `${count} recetas`;
    const ingList = parsedActiveIngredients.map((i) => i.display).join(', ');
    const ingPart = ingList ? ` con ${ingList}` : '';
    const dietPart = diet !== 'Cualquiera' ? `, ${diet.toLowerCase()}` : '';
    return `${countLabel}${ingPart}, hasta ${maxMinutes} min${dietPart}.`;
  }, [matchedRecipes.length, parsedActiveIngredients, maxMinutes, diet]);

  function handleIngredientChange(index: 0 | 1 | 2, value: string) {
    setIngredients((prev) => {
      const next: [string, string, string] = [...prev] as [string, string, string];
      next[index] = value;
      return next;
    });
  }

  function commitSearch(
    nextIngredients: [string, string, string],
    options?: { scrollToResults?: boolean; resetExpanded?: boolean }
  ) {
    const ingredientsChanged =
      nextIngredients.map((i) => i.trim().toLowerCase()).join('|') !==
      activeIngredients.map((i) => i.trim().toLowerCase()).join('|');

    setActiveIngredients(nextIngredients);
    setGenerateError(null);
    if (ingredientsChanged) {
      setGeneratedRecipes([]);
    }

    if (options?.resetExpanded) {
      const nextMatches = matchRecipes(RECIPE_CATALOG, nextIngredients, maxMinutes, diet);
      if (nextMatches.length > 0) {
        setExpandedIds({ [nextMatches[0].id]: true });
      } else {
        setExpandedIds({});
      }
    }

    if (options?.scrollToResults) {
      requestAnimationFrame(() => {
        resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    commitSearch(ingredients, { scrollToResults: true, resetExpanded: true });
  }

  function handleTryExample() {
    const example = SEARCH_EXAMPLES[exampleIndex % SEARCH_EXAMPLES.length];
    setExampleIndex((prev) => (prev + 1) % SEARCH_EXAMPLES.length);
    setIngredients(example.ingredients);
    setActiveIngredients(example.ingredients);
    setMaxMinutes(example.maxMinutes);
    setDiet(example.diet);
    setServingsInput(String(example.servings));
    setDeliveryInput(String(example.typicalDeliveryCop));
    setGeneratedRecipes([]);
    setGenerateError(null);

    const nextMatches = matchRecipes(
      RECIPE_CATALOG,
      example.ingredients,
      example.maxMinutes,
      example.diet
    );
    setExpandedIds(nextMatches.length > 0 ? { [nextMatches[0].id]: true } : {});

    requestAnimationFrame(() => {
      resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  function handleToggleExpand(id: string) {
    setExpandedIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  }

  async function handleGenerateIdeas() {
    if (isGenerating) return;
    setIsGenerating(true);
    setGenerateError(null);

    // Sync any typed ingredients before requesting ideas
    const currentIngredients = parseUserIngredients(ingredients).map((i) => i.display);
    setActiveIngredients(ingredients);

    const excludeTitles = [
      ...matchedRecipes.map((r) => r.title),
      ...generatedRecipes.map((r) => r.title),
    ];

    try {
      const response = await fetch('/api/ideas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ingredients: currentIngredients,
          maxMinutes,
          diet,
          servings,
          typicalDeliveryCop,
          excludeTitles,
        }),
      });

      const data = (await response.json()) as {
        recipes?: MatchedRecipe[];
        error?: string;
      };

      if (!response.ok || !Array.isArray(data.recipes)) {
        setGenerateError(
          data.error || 'No pudimos generar ideas nuevas en este momento. Intenta de nuevo.'
        );
        return;
      }

      const incoming = data.recipes;
      setGeneratedRecipes(incoming);

      if (incoming.length > 0) {
        setExpandedIds((prev) => ({
          ...prev,
          [incoming[0].id]: true,
        }));
        requestAnimationFrame(() => {
          generatedRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        });
      }
    } catch {
      setGenerateError(
        'No fue posible conectar con el servidor. Verifica tu conexión e intenta otra vez.'
      );
    } finally {
      setIsGenerating(false);
    }
  }

  const inputPlaceholders: [string, string, string] = ['p. ej. leche', 'p. ej. plátano', 'arroz'];

  return (
    <div className="min-h-screen bg-[#edf4f1] text-[#0f2622]">
      <main className="mx-auto w-full max-w-[820px] px-4 py-7 sm:px-8 sm:py-10">
        {/* Brand Wordmark */}
        <header className="mb-6 sm:mb-7">
          <p className="text-[19px] font-bold tracking-[-0.01em] text-[#0f2622]">
            Qué cocino hoy
          </p>
        </header>

        {/* Hero Headline */}
        <section className="mb-7 sm:mb-8">
          <h1
            className="text-[34px] sm:text-[46px] font-extrabold leading-[1.08] tracking-[-0.025em] text-[#0f2622]"
            style={{ textWrap: 'balance' }}
          >
            Tres ingredientes y ya tienes qué cocinar
          </h1>
          <p className="mt-3.5 max-w-[65ch] text-[16px] sm:text-[17px] leading-[1.55] text-[#4b615c]">
            Escribe lo que tienes en la nevera. Te muestro recetas de hasta 45 minutos, con costo
            aproximado por persona, para que cocinar en casa le gane al domicilio.
          </p>
        </section>

        {/* Ingredient & Filter Form Card */}
        <form
          onSubmit={handleSubmit}
          className="rounded-[22px] border border-[#d1ddd8] bg-white p-5 sm:p-7 space-y-6"
        >
          {/* Ingredients */}
          <fieldset className="space-y-2.5">
            <legend className="text-[12px] font-bold tracking-[0.07em] uppercase text-[#4b615c]">
              Lo que hay en tu nevera
            </legend>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {([0, 1, 2] as const).map((idx) => (
                <div key={idx}>
                  <label htmlFor={`ingredient-${idx}`} className="sr-only">
                    Ingrediente {idx + 1}
                  </label>
                  <input
                    id={`ingredient-${idx}`}
                    type="text"
                    value={ingredients[idx]}
                    onChange={(e) => handleIngredientChange(idx, e.target.value)}
                    placeholder={inputPlaceholders[idx]}
                    autoComplete="off"
                    className="w-full min-h-[48px] rounded-[12px] border border-[#cbd6d2] bg-white px-4 text-[16px] text-[#0f2622] placeholder:text-[#7e918d] transition-colors focus:border-[#0f2622] focus:outline-none focus:ring-2 focus:ring-[#0f2622]/15"
                  />
                </div>
              ))}
            </div>
          </fieldset>

          {/* Time limit */}
          <fieldset className="space-y-2.5">
            <legend className="text-[12px] font-bold tracking-[0.07em] uppercase text-[#4b615c]">
              Tengo hasta
            </legend>
            <div className="flex flex-wrap gap-2.5">
              {TIME_OPTIONS.map((minutes) => {
                const isActive = maxMinutes === minutes;
                return (
                  <button
                    key={minutes}
                    type="button"
                    onClick={() => {
                      setMaxMinutes(minutes);
                      setActiveIngredients(ingredients);
                    }}
                    aria-pressed={isActive}
                    className={`min-h-[44px] rounded-full border px-5 text-[15px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0f2622] focus-visible:ring-offset-2 ${
                      isActive
                        ? 'border-[#0f2622] bg-[#0f2622] text-white'
                        : 'border-[#cbd6d2] bg-white text-[#1f3633] hover:border-[#0f2622]/60 hover:bg-[#f6faf8]'
                    }`}
                  >
                    {minutes} min
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Diet */}
          <fieldset className="space-y-2.5">
            <legend className="text-[12px] font-bold tracking-[0.07em] uppercase text-[#4b615c]">
              Dieta
            </legend>
            <div className="flex flex-wrap gap-2.5">
              {DIET_OPTIONS.map((option) => {
                const isActive = diet === option;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => {
                      setDiet(option);
                      setActiveIngredients(ingredients);
                    }}
                    aria-pressed={isActive}
                    className={`min-h-[44px] rounded-full border px-5 text-[15px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0f2622] focus-visible:ring-offset-2 ${
                      isActive
                        ? 'border-[#0f2622] bg-[#0f2622] text-white'
                        : 'border-[#cbd6d2] bg-white text-[#1f3633] hover:border-[#0f2622]/60 hover:bg-[#f6faf8]'
                    }`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Servings & Delivery cost */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label
                htmlFor="servings-input"
                className="block text-[12px] font-bold tracking-[0.07em] uppercase text-[#4b615c]"
              >
                Personas
              </label>
              <input
                id="servings-input"
                type="number"
                inputMode="numeric"
                min={1}
                max={20}
                value={servingsInput}
                onChange={(e) => setServingsInput(e.target.value)}
                className="w-full min-h-[48px] rounded-[12px] border border-[#cbd6d2] bg-white px-4 text-[16px] text-[#0f2622] tabular-nums transition-colors focus:border-[#0f2622] focus:outline-none focus:ring-2 focus:ring-[#0f2622]/15"
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="delivery-input"
                className="block text-[12px] font-bold tracking-[0.07em] uppercase text-[#4b615c]"
              >
                Tu domicilio típico (COP)
              </label>
              <input
                id="delivery-input"
                type="number"
                inputMode="numeric"
                min={0}
                step={1000}
                value={deliveryInput}
                onChange={(e) => setDeliveryInput(e.target.value)}
                className="w-full min-h-[48px] rounded-[12px] border border-[#cbd6d2] bg-white px-4 text-[16px] text-[#0f2622] tabular-nums transition-colors focus:border-[#0f2622] focus:outline-none focus:ring-2 focus:ring-[#0f2622]/15"
              />
            </div>
          </div>

          {/* Primary Actions */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="submit"
              className="min-h-[48px] rounded-[12px] bg-[#ba4412] px-6 text-[16px] font-bold text-white transition-colors hover:bg-[#a0380c] active:scale-[0.99] whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ba4412] focus-visible:ring-offset-2"
            >
              Ver recetas
            </button>
            <button
              type="button"
              onClick={handleTryExample}
              className="min-h-[48px] rounded-[12px] border border-[#c8d5d0] bg-white px-6 text-[16px] font-semibold text-[#0f2622] transition-colors hover:bg-[#f4f8f6] hover:border-[#9eb1aa] active:scale-[0.99] whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0f2622] focus-visible:ring-offset-2"
            >
              Probar con un ejemplo
            </button>
          </div>
        </form>

        {/* Results Section */}
        <section ref={resultsRef} className="mt-9 sm:mt-10 scroll-mt-6" aria-live="polite">
          <h2 className="text-[24px] sm:text-[26px] font-extrabold tracking-[-0.02em] text-[#0f2622]">
            Recetas para hoy
          </h2>
          <p className="mt-1.5 text-[15px] text-[#4b615c]">
            {summaryText}
          </p>

          <div className="mt-5 space-y-4">
            {matchedRecipes.length > 0 ? (
              matchedRecipes.map((recipe) => (
                <RecipeCard
                  key={recipe.id}
                  recipe={recipe}
                  servings={servings}
                  typicalDeliveryCop={typicalDeliveryCop}
                  isExpanded={Boolean(expandedIds[recipe.id])}
                  onToggleExpand={() => handleToggleExpand(recipe.id)}
                />
              ))
            ) : (
              <div className="rounded-[20px] border border-[#d1ddd8] bg-white p-6 text-[15px] leading-relaxed text-[#384f4a]">
                <p className="font-semibold text-[#0f2622]">
                  {parsedActiveIngredients.length > 0
                    ? `No encontramos recetas con ${parsedActiveIngredients.map((i) => i.display).join(', ')} en el recetario base para estos filtros.`
                    : 'No encontramos recetas en el recetario base con esos filtros.'}
                </p>
                <p className="mt-1.5">
                  Prueba ampliar el tiempo, cambiar la dieta o genera 3 recetas exactas con tus ingredientes.
                </p>
                <button
                  type="button"
                  onClick={handleGenerateIdeas}
                  disabled={isGenerating}
                  className="mt-4 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[12px] border border-[#c8d5d0] bg-white px-5 text-[14px] font-semibold text-[#0f2622] transition-colors hover:bg-[#f4f8f6] hover:border-[#9eb1aa] disabled:opacity-65 cursor-pointer"
                >
                  {isGenerating && <Loader2 className="h-4 w-4 animate-spin text-[#0f2622]" />}
                  <span>
                    {isGenerating ? 'Inventando 3 recetas...' : 'Pedir 3 ideas nuevas'}
                  </span>
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Extra AI Ideas Card */}
        <section className="mt-6 rounded-[22px] border border-[#d1ddd8] bg-white p-5 sm:p-7">
          <h2 className="text-[22px] sm:text-[24px] font-extrabold tracking-[-0.015em] text-[#0f2622]">
            ¿Quieres más ideas?
          </h2>
          <p className="mt-2 max-w-[60ch] text-[15px] sm:text-[16px] leading-[1.55] text-[#4b615c]">
            Podemos inventar tres recetas nuevas con tus ingredientes. Puede tardar unos segundos.
          </p>

          <div className="mt-4">
            <button
              type="button"
              onClick={handleGenerateIdeas}
              disabled={isGenerating}
              className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-[12px] border border-[#c8d5d0] bg-white px-6 text-[15px] sm:text-[16px] font-semibold text-[#0f2622] transition-colors hover:bg-[#f4f8f6] hover:border-[#9eb1aa] disabled:opacity-65 disabled:cursor-not-allowed whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0f2622] focus-visible:ring-offset-2"
            >
              {isGenerating && <Loader2 className="h-4 w-4 animate-spin text-[#0f2622]" />}
              <span>
                {isGenerating
                  ? 'Inventando 3 recetas...'
                  : generatedRecipes.length > 0
                    ? 'Pedir otras 3 ideas'
                    : 'Pedir 3 ideas nuevas'}
              </span>
            </button>
          </div>

          {generateError && (
            <div
              role="alert"
              className="mt-4 rounded-[12px] border border-[#f2c8b6] bg-[#fff5f0] px-4 py-3 text-[14px] text-[#8a2e0b]"
            >
              {generateError}
            </div>
          )}

          {generatedRecipes.length > 0 && (
            <div ref={generatedRef} className="mt-6 space-y-4 border-t border-[#e5ece9] pt-6">
              {generatedRecipes.map((recipe) => (
                <RecipeCard
                  key={recipe.id}
                  recipe={recipe}
                  servings={servings}
                  typicalDeliveryCop={typicalDeliveryCop}
                  isExpanded={Boolean(expandedIds[recipe.id])}
                  onToggleExpand={() => handleToggleExpand(recipe.id)}
                />
              ))}
            </div>
          )}
        </section>

        {/* Footer Disclaimer */}
        <footer className="mt-7 pb-6">
          <p className="text-[13px] sm:text-[13.5px] leading-[1.6] text-[#556a65]">
            Se asume que ya tienes sal, aceite, ajo, limón y pimienta. Los costos son aproximados,
            en pesos colombianos, y cambian según la ciudad y la tienda. Las recetas son sugerencias
            generales y no reemplazan la guía de un profesional si tienes alergias o una condición
            de salud.
          </p>
          <p className="mt-3 text-xs font-medium text-neutral-500">
          Creado por yonwiz • © 2026
        </p>
        </footer>
      </main>
    </div>
  );
}
