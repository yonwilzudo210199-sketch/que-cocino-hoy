import type { DietOption, MatchedRecipe, Recipe, TimeLimit } from '../types/recipe';

const STOPWORDS = new Set([
  'de',
  'del',
  'la',
  'el',
  'las',
  'los',
  'en',
  'con',
  'sin',
  'y',
  'o',
  'a',
  'al',
  'un',
  'una',
  'unos',
  'unas',
  'por',
  'para',
]);

const DISPLAY_CANONICAL: Record<string, string> = {
  platano: 'plátano',
  atun: 'atún',
  frijol: 'fríjol',
  frijoles: 'fríjoles',
  limon: 'limón',
  azucar: 'azúcar',
  brocoli: 'brócoli',
  maiz: 'maíz',
  jamon: 'jamón',
  salmon: 'salmón',
  champinon: 'champiñón',
  champinones: 'champiñones',
  pimenton: 'pimentón',
  ajo: 'ajo',
};

type ProteinFamily = 'res' | 'pollo' | 'cerdo' | 'pescado' | 'atun' | 'camaron' | 'embutido';

const PROTEIN_FAMILIES: Record<ProteinFamily, string[]> = {
  res: [
    'carne de res',
    'carne molida de res',
    'carne molida',
    'carne desmechada',
    'carne',
    'res',
    'bistec',
    'bisteck',
    'lomo de res',
    'lomo',
    'churrasco',
    'sobrebarriga',
    'falda',
    'punta de anca',
    'muchacho',
    'cadera',
    'centro de pierna',
    'higado',
    'costilla de res',
  ],
  pollo: [
    'pollo',
    'pechuga de pollo',
    'pechuga',
    'muslo de pollo',
    'muslo',
    'pernil de pollo',
    'pernil',
    'contramuslo',
    'alitas',
    'alas de pollo',
    'filete de pollo',
    'pollo desmechado',
  ],
  cerdo: [
    'cerdo',
    'carne de cerdo',
    'lomo de cerdo',
    'chuleta de cerdo',
    'chuleta',
    'costilla de cerdo',
    'tocineta',
    'tocino',
    'chicharron',
    'bondiola',
  ],
  pescado: [
    'pescado',
    'filete de pescado',
    'tilapia',
    'mojarra',
    'trucha',
    'salmon',
    'basa',
    'robalo',
    'corvina',
    'bagre',
    'sardina',
    'merluza',
  ],
  atun: ['atun', 'atun en lata'],
  camaron: ['camaron', 'camarones', 'langostino', 'langostinos'],
  embutido: ['salchicha', 'salchichas', 'jamon', 'chorizo', 'mortadela', 'salchichon'],
};

// Specific multi-word phrases checked before generic single words (e.g. "lomo de cerdo" before "lomo").
const PROTEIN_CHECK_ORDER: { family: ProteinFamily; normPhrase: string }[] = (() => {
  const entries: { family: ProteinFamily; normPhrase: string }[] = [];
  for (const [family, phrases] of Object.entries(PROTEIN_FAMILIES) as [ProteinFamily, string[]][]) {
    for (const phrase of phrases) {
      entries.push({
        family,
        normPhrase: normalizeIngredientKey(phrase),
      });
    }
  }
  entries.sort((a, b) => b.normPhrase.length - a.normPhrase.length);
  return entries;
})();

const INGREDIENT_SYNONYMS: string[][] = [
  ['carne de res', 'carne molida de res', 'carne molida', 'carne desmechada', 'carne', 'res', 'bistec', 'lomo de res', 'churrasco', 'sobrebarriga'],
  ['pollo', 'pechuga', 'pechuga de pollo', 'muslo', 'muslo de pollo', 'pernil', 'pollo desmechado', 'filete de pollo'],
  ['cerdo', 'carne de cerdo', 'lomo de cerdo', 'chuleta', 'chuleta de cerdo', 'costilla de cerdo'],
  ['pescado', 'filete de pescado', 'tilapia', 'mojarra', 'trucha', 'basa', 'robalo', 'sardina', 'sardinas'],
  ['frijol', 'frijoles', 'caraota', 'caraotas'],
  ['lenteja', 'lentejas'],
  ['garbanzo', 'garbanzos'],
  ['papa', 'papas', 'papa criolla', 'papa pastusa', 'papa sabanera'],
  ['cebolla', 'cebolla larga', 'cebolla cabezona', 'cebolla roja', 'cebolla blanca', 'cebollin'],
  ['platano', 'platano maduro', 'platano verde'],
  ['queso', 'queso campesino', 'queso costeno', 'queso mozzarella', 'queso doble crema'],
  ['pasta', 'espagueti', 'fideos', 'macarrones', 'tallarines'],
  ['ahuyama', 'auyama', 'calabaza', 'zapallo'],
  ['calabacin', 'zucchini', 'calabacita'],
  ['maiz', 'maiz tierno', 'mazorca', 'elote'],
  ['pan', 'pan tajado', 'pan integral', 'pan blanco'],
  ['yogur', 'yogurt', 'yogur natural', 'yogurt griego'],
  ['champinon', 'champinones', 'hongos'],
];

const SYNONYM_GROUP_BY_KEY = new Map<string, number>();

export function stripAccents(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function singularizeToken(word: string): string {
  if (word.length <= 3) return word;
  if (word.endsWith('es') && (word.endsWith('les') || word.endsWith('nes') || word.endsWith('res'))) {
    return word.slice(0, -2);
  }
  if (word.endsWith('s') && !word.endsWith('ss')) {
    return word.slice(0, -1);
  }
  return word;
}

export function normalizeIngredientKey(raw: string): string {
  const cleaned = stripAccents(raw)
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return '';

  const tokens = cleaned
    .split(' ')
    .filter((token) => !STOPWORDS.has(token))
    .map(singularizeToken);

  return tokens.join(' ');
}

// Initialize synonym lookup after normalizeIngredientKey is defined.
INGREDIENT_SYNONYMS.forEach((group, groupIndex) => {
  for (const term of group) {
    const key = normalizeIngredientKey(term);
    if (key) {
      SYNONYM_GROUP_BY_KEY.set(key, groupIndex);
    }
  }
});

export function detectProteinFamily(raw: string): ProteinFamily | null {
  const norm = normalizeIngredientKey(raw);
  if (!norm) return null;

  for (const entry of PROTEIN_CHECK_ORDER) {
    if (!entry.normPhrase) continue;
    if (norm === entry.normPhrase) return entry.family;
    const padded = ` ${norm} `;
    if (padded.includes(` ${entry.normPhrase} `)) {
      return entry.family;
    }
  }
  return null;
}

export function formatIngredientDisplay(raw: string): string {
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed) return '';
  const stripped = stripAccents(trimmed);
  return DISPLAY_CANONICAL[stripped] ?? trimmed;
}

export function ingredientsMatch(userInput: string, recipeIngredient: string): boolean {
  const userKey = normalizeIngredientKey(userInput);
  const recipeKey = normalizeIngredientKey(recipeIngredient);
  if (!userKey || !recipeKey) return false;

  // Prevent cross-matching distinct animal proteins (e.g. "lomo de cerdo" vs "lomo de res", "carne de res" vs "pollo").
  const userProtein = detectProteinFamily(userInput);
  const recipeProtein = detectProteinFamily(recipeIngredient);
  if (userProtein && recipeProtein && userProtein !== recipeProtein) {
    return false;
  }

  if (userKey === recipeKey) return true;

  // Match synonyms within the same family (e.g., "carne de res" <-> "carne molida de res" / "bistec").
  const userGroup = SYNONYM_GROUP_BY_KEY.get(userKey);
  const recipeGroup = SYNONYM_GROUP_BY_KEY.get(recipeKey);
  if (userGroup !== undefined && userGroup === recipeGroup) {
    return true;
  }

  // If both belong to the exact same protein family (e.g., "carne de res" & "carne en bistec"), match.
  if (userProtein && recipeProtein && userProtein === recipeProtein) {
    return true;
  }

  // Whole-token matching only for significant non-stopword tokens when neither triggers a protein conflict.
  if (!userProtein && !recipeProtein) {
    const userWords = userKey.split(' ').filter((w) => w.length >= 3);
    const recipeWords = recipeKey.split(' ').filter((w) => w.length >= 3);

    if (userWords.length === 1 && recipeWords.includes(userWords[0])) {
      return true;
    }
    if (recipeWords.length === 1 && userWords.includes(recipeWords[0])) {
      return true;
    }
  }

  return false;
}

export function parseUserIngredients(
  inputs: string[]
): { raw: string; display: string; key: string; protein: ProteinFamily | null }[] {
  const seen = new Set<string>();
  const result: { raw: string; display: string; key: string; protein: ProteinFamily | null }[] = [];

  for (const input of inputs) {
    const key = normalizeIngredientKey(input);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    result.push({
      raw: input.trim(),
      display: formatIngredientDisplay(input),
      key,
      protein: detectProteinFamily(input),
    });
  }

  return result;
}

export function matchRecipes(
  catalog: Recipe[],
  rawIngredients: string[],
  maxMinutes: TimeLimit,
  diet: DietOption
): MatchedRecipe[] {
  const userList = parseUserIngredients(rawIngredients);

  const requestedProteins = new Set<ProteinFamily>();
  for (const item of userList) {
    if (item.protein) {
      requestedProteins.add(item.protein);
    }
  }

  const filtered = catalog.filter((recipe) => {
    if (recipe.minutes > maxMinutes) return false;
    if (diet !== 'Cualquiera' && !recipe.diets.includes(diet)) return false;

    // Strict protein guard: if the user asked for specific animal protein(s) (e.g., "carne de res"),
    // exclude any recipe containing a different animal protein (e.g., "pollo", "cerdo", "atún", "pescado").
    if (requestedProteins.size > 0) {
      for (const ing of recipe.ingredients) {
        const ingProtein = detectProteinFamily(ing);
        if (ingProtein && !requestedProteins.has(ingProtein)) {
          return false;
        }
      }
    }

    return true;
  });

  const matched = filtered
    .map((recipe): { recipe: MatchedRecipe; proteinMatchCount: number } => {
      const usedIngredients: string[] = [];
      const missingIngredients: string[] = [];
      let proteinMatchCount = 0;

      for (const ing of recipe.ingredients) {
        const matchedUserItem = userList.find((u) => ingredientsMatch(u.raw, ing));
        if (matchedUserItem) {
          usedIngredients.push(ing);
          if (matchedUserItem.protein && detectProteinFamily(ing) === matchedUserItem.protein) {
            proteinMatchCount += 1;
          }
        } else {
          missingIngredients.push(ing);
        }
      }

      return {
        recipe: {
          ...recipe,
          usedIngredients,
          missingIngredients,
        },
        proteinMatchCount,
      };
    })
    .filter(({ recipe, proteinMatchCount }) => {
      if (userList.length === 0) return true;
      if (recipe.usedIngredients.length === 0) return false;
      // When the user explicitly gave an animal protein (like "carne de res"), require that
      // matching recipes actually include that protein instead of showing unrelated dishes that
      // only happen to share a pantry side like "arroz" or "tomate".
      if (requestedProteins.size > 0 && proteinMatchCount === 0) {
        return false;
      }
      return true;
    });

  matched.sort((a, b) => {
    if (b.proteinMatchCount !== a.proteinMatchCount) {
      return b.proteinMatchCount - a.proteinMatchCount;
    }
    if (b.recipe.usedIngredients.length !== a.recipe.usedIngredients.length) {
      return b.recipe.usedIngredients.length - a.recipe.usedIngredients.length;
    }
    if (a.recipe.missingIngredients.length !== b.recipe.missingIngredients.length) {
      return a.recipe.missingIngredients.length - b.recipe.missingIngredients.length;
    }
    return a.recipe.costPerPersonCop - b.recipe.costPerPersonCop;
  });

  return matched.map((item) => item.recipe);
}

export function formatCop(amount: number): string {
  const rounded = Math.max(0, Math.round(amount));
  const formatted = rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `$ ${formatted}`;
}
