import type { MatchedRecipe } from '../types/recipe';
import { detectProteinFamily } from './recipeMatcher';

export interface RecipeImageSet {
  ingredientsImage?: string;
  ingredientsAlt?: string;
  resultImage?: string;
  resultAlt?: string;
  isReference: boolean;
}

const AVENA_INGREDIENTS_IMG = '/src/assets/images/avena_banano_ingredientes_1797812211006.jpg';
const AVENA_RESULT_IMG = '/src/assets/images/avena_banano_resultado_1797812210626.jpg';
const RES_INGREDIENTS_IMG = '/src/assets/images/carne_res_ingredientes_1797812211511.jpg';
const RES_RESULT_IMG = '/src/assets/images/carne_res_resultado_1797812211903.jpg';
const POLLO_RESULT_IMG = '/src/assets/images/pollo_arroz_resultado_1797812214066.jpg';
const LENTEJAS_RESULT_IMG = '/src/assets/images/lentejas_veg_resultado_1797812212221.jpg';

const EXACT_IMAGE_MAP: Record<string, RecipeImageSet> = {
  'avena-con-banano': {
    ingredientsImage: AVENA_INGREDIENTS_IMG,
    ingredientsAlt: 'Ingredientes para avena con banano: leche, avena en hojuelas, banano y canela',
    resultImage: AVENA_RESULT_IMG,
    resultAlt: 'Plato terminado de avena caliente con rodajas de banano y canela',
    isReference: false,
  },
  'batido-de-banano-y-avena': {
    ingredientsImage: AVENA_INGREDIENTS_IMG,
    ingredientsAlt: 'Ingredientes de referencia: leche, avena y banano',
    resultImage: AVENA_RESULT_IMG,
    resultAlt: 'Resultado de referencia con avena y banano',
    isReference: true,
  },
  'carne-de-res-salteada-rapida': {
    ingredientsImage: RES_INGREDIENTS_IMG,
    ingredientsAlt: 'Ingredientes para carne de res salteada: carne de res, arroz, tomate, cebolla y ajo',
    resultImage: RES_RESULT_IMG,
    resultAlt: 'Carne de res salteada con cebolla y tomate servida con arroz y tajadas',
    isReference: false,
  },
  'lomo-de-res-con-arroz-y-platano': {
    ingredientsImage: RES_INGREDIENTS_IMG,
    ingredientsAlt: 'Ingredientes para carne de res con arroz y tajadas: res, arroz, plátano, tomate y cebolla',
    resultImage: RES_RESULT_IMG,
    resultAlt: 'Plato terminado de carne de res con cebolla, arroz blanco y tajadas de plátano',
    isReference: false,
  },
  'arroz-con-pollo-rapido': {
    resultImage: POLLO_RESULT_IMG,
    resultAlt: 'Plato terminado de arroz con pollo casero con zanahoria, arveja y cilantro',
    isReference: false,
  },
  'lentejas-guisadas-rapidas': {
    resultImage: LENTEJAS_RESULT_IMG,
    resultAlt: 'Plato terminado de lentejas guisadas con plátano maduro, papa y aguacate',
    isReference: false,
  },
};

export function getRecipeImages(recipe: MatchedRecipe): RecipeImageSet | null {
  const exact = EXACT_IMAGE_MAP[recipe.id];
  if (exact) return exact;

  // For other recipes, only assign a reference image when the main protein/dish family truly matches.
  const proteins = new Set(
    recipe.ingredients
      .map((ing) => detectProteinFamily(ing))
      .filter((p): p is NonNullable<typeof p> => p !== null)
  );

  if (proteins.size === 1 && proteins.has('res')) {
    return {
      ingredientsImage: RES_INGREDIENTS_IMG,
      ingredientsAlt: 'Ingredientes base de referencia con carne de res, arroz, tomate, cebolla y plátano',
      resultImage: RES_RESULT_IMG,
      resultAlt: 'Preparación de referencia con carne de res, arroz y tajadas',
      isReference: true,
    };
  }

  if (
    proteins.size === 1 &&
    proteins.has('pollo') &&
    recipe.ingredients.some((i) => i.toLowerCase().includes('arroz'))
  ) {
    return {
      resultImage: POLLO_RESULT_IMG,
      resultAlt: 'Arroz con pollo casero de referencia',
      isReference: true,
    };
  }

  if (
    proteins.size === 0 &&
    recipe.ingredients.some((i) => /lenteja|fr[ií]jol/i.test(i))
  ) {
    return {
      resultImage: LENTEJAS_RESULT_IMG,
      resultAlt: 'Estofado vegetariano de legumbres de referencia con plátano y aguacate',
      isReference: true,
    };
  }

  if (
    proteins.size === 0 &&
    recipe.ingredients.some((i) => i.toLowerCase().includes('avena')) &&
    recipe.ingredients.some((i) => i.toLowerCase().includes('banano'))
  ) {
    return {
      ingredientsImage: AVENA_INGREDIENTS_IMG,
      ingredientsAlt: 'Ingredientes de referencia: leche, avena y banano',
      resultImage: AVENA_RESULT_IMG,
      resultAlt: 'Preparación de referencia con avena y banano',
      isReference: true,
    };
  }

  return null;
}
