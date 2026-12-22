export type TimeLimit = 15 | 30 | 45;

export type DietOption = 'Cualquiera' | 'Vegetariana' | 'Sin lactosa' | 'Sin gluten';

export interface Recipe {
  id: string;
  title: string;
  minutes: number;
  costPerPersonCop: number;
  ingredients: string[];
  steps: string[];
  whyItWorks: string;
  diets: Exclude<DietOption, 'Cualquiera'>[];
  source: 'catalog' | 'generated';
}

export interface MatchedRecipe extends Recipe {
  usedIngredients: string[];
  missingIngredients: string[];
}

export interface SearchExample {
  label: string;
  ingredients: [string, string, string];
  maxMinutes: TimeLimit;
  diet: DietOption;
  servings: number;
  typicalDeliveryCop: number;
}
