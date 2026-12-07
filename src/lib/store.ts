import { useSyncExternalStore } from "react";
import {
  BASE,
  DEFAULT_CONCENTRATION,
  DEFAULT_RECIPE,
  INGREDIENT_KEYS,
  nearestDilutionVolume,
  RECIPE_KEYS,
  type ConcentrationKey,
  type IngredientKey,
  type Prices,
  type RecipeValues,
} from "./soap";

export const RECIPE_STORAGE_KEY = "sabao_state";
export const PRICE_STORAGE_KEY = "sabao_prices";
export const CONCENTRATION_STORAGE_KEY = "sabao_concentracao";
export const DILUTION_STORAGE_KEY = "sabao_diluicao";
export const DEFAULT_TARGET_LITERS = 1;
export const THEME_STORAGE_KEY = "sabao_theme";
export const SIDEBAR_STORAGE_KEY = "sabao_sidebar_collapsed";

interface StoreOptions<T> {
  storageKey: string;
  fallback: () => T;
  parse: (raw: unknown) => T;
}

export interface Store<T> {
  get: () => T;
  set: (next: T) => void;
  reset: () => void;
  subscribe: (listener: () => void) => () => void;
  refresh: () => void;
}

function readStorage(storageKey: string): unknown {
  try {
    const raw = window.localStorage.getItem(storageKey);
    return raw ? (JSON.parse(raw) as unknown) : null;
  } catch {
    return null;
  }
}

function createStore<T>({ storageKey, fallback, parse }: StoreOptions<T>): Store<T> {
  let state = parse(readStorage(storageKey));
  const listeners = new Set<() => void>();

  function emit() {
    for (const listener of listeners) listener();
  }

  return {
    get: () => state,
    set(next) {
      const sanitized = parse(next);
      if (JSON.stringify(sanitized) === JSON.stringify(state)) return;
      state = sanitized;
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(state));
      } catch {
        // Armazenamento indisponível (modo privado); estado segue em memória.
      }
      emit();
    },
    reset() {
      this.set(fallback());
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    refresh() {
      const next = parse(readStorage(storageKey));
      if (JSON.stringify(next) !== JSON.stringify(state)) {
        state = next;
        emit();
      }
    },
  };
}

function sanitizeRecipe(raw: unknown): RecipeValues {
  const source = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const values = {} as RecipeValues;
  for (const key of RECIPE_KEYS) {
    const parsed = Number(source[key]);
    values[key] =
      Number.isFinite(parsed) && parsed > 0 ? Math.round(parsed) : BASE[key].base;
  }
  return values;
}

function sanitizePrices(raw: unknown): Prices {
  const source = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const prices: Prices = {};
  for (const key of INGREDIENT_KEYS) {
    const parsed = Number(source[key]);
    if (Number.isFinite(parsed) && parsed > 0) prices[key] = parsed;
  }
  return prices;
}

function sanitizeConcentration(raw: unknown): ConcentrationKey {
  return raw === "economico" || raw === "ideal" || raw === "concentrado"
    ? raw
    : DEFAULT_CONCENTRATION;
}

/** Aceita o formato novo (litros) e o antigo ({ volumeFinal } em ml). */
function sanitizeTargetLiters(raw: unknown): number {
  if (typeof raw === "number" && Number.isFinite(raw) && raw > 0) {
    return nearestDilutionVolume(raw);
  }
  if (raw && typeof raw === "object") {
    const volumeFinal = Number((raw as Record<string, unknown>).volumeFinal);
    if (Number.isFinite(volumeFinal) && volumeFinal > 0) {
      return nearestDilutionVolume(volumeFinal / 1000);
    }
  }
  return DEFAULT_TARGET_LITERS;
}

export const recipeStore = createStore<RecipeValues>({
  storageKey: RECIPE_STORAGE_KEY,
  fallback: () => ({ ...DEFAULT_RECIPE }),
  parse: sanitizeRecipe,
});

export const pricesStore = createStore<Prices>({
  storageKey: PRICE_STORAGE_KEY,
  fallback: () => ({}),
  parse: sanitizePrices,
});

export const concentrationStore = createStore<ConcentrationKey>({
  storageKey: CONCENTRATION_STORAGE_KEY,
  fallback: () => DEFAULT_CONCENTRATION,
  parse: sanitizeConcentration,
});

export const targetLitersStore = createStore<number>({
  storageKey: DILUTION_STORAGE_KEY,
  fallback: () => DEFAULT_TARGET_LITERS,
  parse: sanitizeTargetLiters,
});

export function useStore<T>(store: Store<T>): T {
  return useSyncExternalStore(store.subscribe, store.get, store.get);
}

export function refreshStores() {
  recipeStore.refresh();
  pricesStore.refresh();
  concentrationStore.refresh();
  targetLitersStore.refresh();
}

// ---------- Tema ----------

export function loadThemePreference(): "dark" | "light" | null {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    return saved === "dark" || saved === "light" ? saved : null;
  } catch {
    return null;
  }
}

export function applyTheme(dark: boolean) {
  document.documentElement.classList.toggle("dark", dark);
  const meta = document.getElementById("themeColor");
  if (meta) meta.setAttribute("content", dark ? "#09090b" : "#ffffff");
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, dark ? "dark" : "light");
  } catch {
    // Ignora armazenamento indisponível.
  }
}

export function loadSidebarCollapsed(): boolean {
  try {
    return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

export function saveSidebarCollapsed(collapsed: boolean) {
  try {
    window.localStorage.setItem(SIDEBAR_STORAGE_KEY, collapsed ? "1" : "0");
  } catch {
    // Ignora armazenamento indisponível.
  }
}

export function isIngredientKey(key: string): key is IngredientKey {
  return (INGREDIENT_KEYS as string[]).includes(key);
}

export { DEFAULT_RECIPE };
