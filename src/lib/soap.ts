// Dados e cálculos da receita de sabão líquido concentrado.

export const BASE = {
  oleo: { name: "Óleo Vegetal Usado (coado)", base: 100, unit: "ml" },
  soda: { name: "Soda Cáustica em Escamas (96-99%)", base: 20, unit: "g" },
  agua_fria: { name: "Água Fria (para a lixívia)", base: 40, unit: "ml" },
  alcool: { name: "Álcool Etílico (Etanol)", base: 80, unit: "ml" },
  acucar: { name: "Açúcar Refinado", base: 15, unit: "g" },
  agua_quente: { name: "Água Fervendo (dissolução)", base: 450, unit: "ml" },
  agua_sanitaria: { name: "Água Sanitária (2,0-2,5%)", base: 30, unit: "ml" },
  aromatizador: { name: "Aromatizador Concentrado (opcional)", base: 12, unit: "ml" },
  volume_concentrado: { name: "Volume Total do Concentrado", base: 712, unit: "ml" },
} as const;

export type RecipeKey = keyof typeof BASE;
export type IngredientKey = Exclude<RecipeKey, "volume_concentrado">;
export type RecipeValues = Record<RecipeKey, number>;
export type Prices = Partial<Record<IngredientKey, number>>;

export const RECIPE_KEYS = Object.keys(BASE) as RecipeKey[];
export const INGREDIENT_KEYS = RECIPE_KEYS.filter(
  (key): key is IngredientKey => key !== "volume_concentrado",
);

export const DEFAULT_RECIPE: RecipeValues = Object.fromEntries(
  RECIPE_KEYS.map((key) => [key, BASE[key].base]),
) as RecipeValues;

export function roundQuantity(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.round(value));
}

/** Recalcula toda a receita a partir de um insumo (regra de três). */
export function scaleRecipe(key: RecipeKey, value: number): RecipeValues {
  const factor = value / BASE[key].base;
  return Object.fromEntries(
    RECIPE_KEYS.map((recipeKey) => [
      recipeKey,
      roundQuantity(BASE[recipeKey].base * factor),
    ]),
  ) as RecipeValues;
}

export function priceUnitFor(key: IngredientKey): "kg" | "L" {
  return BASE[key].unit === "g" ? "kg" : "L";
}

export function priceUnitName(key: IngredientKey): "quilo" | "litro" {
  return BASE[key].unit === "g" ? "quilo" : "litro";
}

// Aceita "6,50" e "6.50"; com vírgula, pontos são tratados como milhar.
export function parsePriceInput(value: string): number {
  const text = value.trim();
  if (!text) return Number.NaN;
  const normalized = text.includes(",")
    ? text.replace(/\./g, "").replace(",", ".")
    : text;
  return Number.parseFloat(normalized);
}

export function itemCost(
  key: IngredientKey,
  quantity: number,
  prices: Prices,
): number | null {
  const price = prices[key];
  if (!price || price <= 0) return null;
  if (!Number.isFinite(quantity) || quantity <= 0) return null;
  return (quantity / 1000) * price;
}

/** Doses de uso por balde de 5 L (ml de concentrado). */
export const DOSE_5L_LIGHT = 35;
export const DOSE_5L_HEAVY = 50;

export interface CostSummary {
  total: number | null;
  pricedCount: number;
  missingCount: number;
  perLiterConcentrate: number | null;
  perDoseLight: number | null;
  perDoseHeavy: number | null;
}

export function costSummary(values: RecipeValues, prices: Prices): CostSummary {
  let total = 0;
  let pricedCount = 0;

  for (const key of INGREDIENT_KEYS) {
    const cost = itemCost(key, values[key], prices);
    if (cost != null) {
      total += cost;
      pricedCount += 1;
    }
  }

  const volume = values.volume_concentrado || 0;
  const perMl = pricedCount > 0 && volume > 0 ? total / volume : null;

  return {
    total: pricedCount > 0 ? total : null,
    pricedCount,
    missingCount: INGREDIENT_KEYS.length - pricedCount,
    perLiterConcentrate: perMl != null ? perMl * 1000 : null,
    perDoseLight: perMl != null ? perMl * DOSE_5L_LIGHT : null,
    perDoseHeavy: perMl != null ? perMl * DOSE_5L_HEAVY : null,
  };
}

export function formatBRL(value: number | null): string {
  if (value == null || !Number.isFinite(value)) return "—";
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function formatQuantity(value: number): string {
  return Math.round(Number(value) || 0).toLocaleString("pt-BR");
}

export function formatLiters(liters: number): string {
  const rounded = Math.round(liters * 100) / 100;
  return rounded.toLocaleString("pt-BR", { maximumFractionDigits: 2 });
}

export function formatSalt(grams: number): string {
  const rounded = Math.round(grams * 10) / 10;
  return rounded.toLocaleString("pt-BR", { maximumFractionDigits: 1 });
}

export function formatPercent(value: number): string {
  const rounded = Math.round(value * 100) / 100;
  return rounded.toLocaleString("pt-BR", { maximumFractionDigits: 2 });
}

// ---------- Diluição e engrossamento ----------

export type ConcentrationKey = "economico" | "ideal" | "concentrado";

export interface ConcentrationPreset {
  key: ConcentrationKey;
  name: string;
  tag: string;
  /** Partes de água por parte de xarope concentrado. */
  ratio: number;
  description: string;
}

export const CONCENTRATION_PRESETS: ConcentrationPreset[] = [
  {
    key: "economico",
    name: "Econômico",
    tag: "Rende 4×",
    ratio: 3,
    description: "Mais água. Rende mais e custa menos por litro.",
  },
  {
    key: "ideal",
    name: "Ideal",
    tag: "Recomendado",
    ratio: 2,
    description: "Equilíbrio entre rendimento, corpo e eficácia.",
  },
  {
    key: "concentrado",
    name: "Mais concentrado",
    tag: "Mais corpo",
    ratio: 1.5,
    description: "Menos água. Mais corpo e espessura por dose.",
  },
];

export const DEFAULT_CONCENTRATION: ConcentrationKey = "ideal";
export const DILUTION_VOLUME_PRESETS = [1, 2, 3, 5, 10] as const;

export function nearestDilutionVolume(liters: number): number {
  return DILUTION_VOLUME_PRESETS.reduce(
    (best, option) =>
      Math.abs(option - liters) < Math.abs(best - liters) ? option : best,
    DILUTION_VOLUME_PRESETS[0],
  );
}

export function getConcentrationPreset(key: ConcentrationKey): ConcentrationPreset {
  return (
    CONCENTRATION_PRESETS.find((preset) => preset.key === key) ??
    CONCENTRATION_PRESETS[1]
  );
}

/**
 * Sal sobre a massa de concentrado (3%). Como a água adicionada é proporcional
 * ao xarope, a dose final fica dentro da faixa segura de 0,2% a 2% m/m e o total
 * de sal não cresce ao diluir mais (evita sabão salgado, turvo ou separado).
 * Referência: Classic Bells, "Liquid soap: diluting and thickening".
 */
export const SALT_TO_SOAP_PCT = 3;
export const SALT_MIN_PCT_FINAL = 0.2;
export const SALT_MAX_PCT_FINAL = 2;
export const BRINE_MASS_PCT = 20; // salmoura 20% m/m
export const BRINE_DENSITY = 1.148; // g/ml a 20 °C
export const SALT_TEASPOON_GRAMS = 5.7;

export interface DilutionPlan {
  ratio: number;
  xarope: number;
  agua: number;
  volumeFinal: number;
}

/** Divide o volume final desejado em xarope concentrado e água. */
export function dilutionPlan(volumeFinalMl: number, ratio: number): DilutionPlan {
  const volumeFinal = Math.max(0, Math.round(Number(volumeFinalMl) || 0));
  const d = Math.max(0, Number(ratio) || 0);
  const xarope = Math.round(volumeFinal / (1 + d));
  return { ratio: d, xarope, agua: volumeFinal - xarope, volumeFinal };
}

/** Percentual de sal sobre o sabão diluído para uma dada diluição. */
export function saltPercentForRatio(ratio: number): number {
  return SALT_TO_SOAP_PCT / (1 + Math.max(0, Number(ratio) || 0));
}

export interface SaltPlan {
  grams: number;
  brineMl: number;
  teaspoons: number;
  saltPercent: number;
  saltPerLiter: number;
}

/** Considera 1 ml de sabão diluído ≈ 1 g (densidade próxima da água). */
export function saltPlan(volumeFinalMl: number, saltPercent: number): SaltPlan {
  const vf = Math.max(0, Number(volumeFinalMl) || 0);
  const pct = Math.max(0, Number(saltPercent) || 0);
  const grams = (pct / 100) * vf;
  return {
    grams,
    brineMl: grams / ((BRINE_MASS_PCT / 100) * BRINE_DENSITY),
    teaspoons: grams / SALT_TEASPOON_GRAMS,
    saltPercent: pct,
    saltPerLiter: pct * 10,
  };
}
