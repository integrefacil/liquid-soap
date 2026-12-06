// Dados e utilitários compartilhados entre a calculadora e a visão de preços.

const BASE = {
  oleo: { name: "Óleo Vegetal Usado (coado)", base: 100, unit: "ml" },
  soda: { name: "Soda Cáustica em Escamas (96-99%)", base: 20, unit: "g" },
  agua_fria: { name: "Água Fria (para a lixívia)", base: 40, unit: "ml" },
  alcool: { name: "Álcool Etílico (Etanol)", base: 80, unit: "ml" },
  acucar: { name: "Açúcar Refinado", base: 15, unit: "g" },
  agua_quente: { name: "Água Fervendo (dissolução)", base: 450, unit: "ml" },
  agua_sanitaria: { name: "Água Sanitária (2,0-2,5%)", base: 30, unit: "ml" },
  aromatizador: { name: "Aromatizador Concentrado (opcional)", base: 12, unit: "ml" },
  volume_concentrado: { name: "Volume Total do Concentrado", base: 712, unit: "ml" }
};

const INGREDIENT_KEYS = Object.keys(BASE).filter((key) => key !== "volume_concentrado");
const STATE_STORAGE_KEY = "sabao_state";
const PRICE_STORAGE_KEY = "sabao_prices";
const THEME_STORAGE_KEY = "sabao_theme";

// Unidade de preço: líquidos são cobrados por litro e sólidos por quilo.
function priceUnitFor(key) {
  return BASE[key].unit === "g" ? "kg" : "L";
}

function priceUnitName(key) {
  return BASE[key].unit === "g" ? "quilo" : "litro";
}

function loadPrices() {
  const prices = {};
  try {
    const raw = JSON.parse(localStorage.getItem(PRICE_STORAGE_KEY) || "{}");
    INGREDIENT_KEYS.forEach((key) => {
      const value = Number(raw && raw[key]);
      if (Number.isFinite(value) && value > 0) prices[key] = value;
    });
  } catch (e) {}
  return prices;
}

function savePrices(prices) {
  const clean = {};
  INGREDIENT_KEYS.forEach((key) => {
    const value = Number(prices && prices[key]);
    if (Number.isFinite(value) && value > 0) clean[key] = value;
  });
  try { localStorage.setItem(PRICE_STORAGE_KEY, JSON.stringify(clean)); } catch (e) {}
}

// Aceita "6,50" e "6.50"; com vírgula, pontos são tratados como milhar.
function parsePriceInput(value) {
  const text = String(value == null ? "" : value).trim();
  if (!text) return NaN;
  const normalized = text.indexOf(",") >= 0
    ? text.replace(/\./g, "").replace(",", ".")
    : text;
  return parseFloat(normalized);
}

function itemCost(key, quantity, prices) {
  const price = prices && prices[key];
  if (!(price > 0)) return null;
  return (quantity / 1000) * price;
}

function costSummary(values, prices) {
  let total = 0;
  let pricedCount = 0;

  INGREDIENT_KEYS.forEach((key) => {
    const cost = itemCost(key, values[key], prices);
    if (cost != null) {
      total += cost;
      pricedCount += 1;
    }
  });

  const volume = values.volume_concentrado || 0;
  const perMl = pricedCount > 0 && volume > 0 ? total / volume : null;

  return {
    total: pricedCount > 0 ? total : null,
    pricedCount,
    missingCount: INGREDIENT_KEYS.length - pricedCount,
    perLiterConcentrate: perMl != null ? perMl * 1000 : null,
    perDoseLight: perMl != null ? perMl * 35 : null,
    perDoseHeavy: perMl != null ? perMl * 50 : null
  };
}

function formatBRL(value) {
  if (value == null || !Number.isFinite(value)) return "—";
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function formatQuantity(value) {
  return Math.round(Number(value) || 0).toLocaleString("pt-BR");
}

// Reconstrói a receita salva aplicando a mesma escala usada pela calculadora.
function getRecipeValues() {
  const values = {};
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(STATE_STORAGE_KEY) || "{}") || {}; } catch (e) {}

  const oil = Number(saved.oleo);
  const factor = Number.isFinite(oil) && oil > 0 ? oil / BASE.oleo.base : 1;

  Object.keys(BASE).forEach((key) => {
    values[key] = BASE[key].base * factor;
  });
  return values;
}

// ---------- Diluição e engrossamento ----------
const DILUTION_STORAGE_KEY = "sabao_diluicao";
const DILUTION_DEFAULTS = { volumeFinal: 1000, ratio: 2, saltPerLiter: 10 };
const SALT_PRESETS = [10, 15, 20, 30];
const SALT_MAX_PER_LITER = 30;
const BRINE_MASS_PCT = 20; // salmoura 20% m/m
const BRINE_DENSITY = 1.148; // g/ml a 20 °C
const SALT_TEASPOON_GRAMS = 5.7;

function loadDilution() {
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(DILUTION_STORAGE_KEY) || "{}") || {}; } catch (e) {}
  const volumeFinal = Number(saved.volumeFinal);
  const ratio = Number(saved.ratio);
  const saltPerLiter = Number(saved.saltPerLiter);
  return {
    volumeFinal: Number.isFinite(volumeFinal) && volumeFinal > 0 ? volumeFinal : DILUTION_DEFAULTS.volumeFinal,
    ratio: Number.isFinite(ratio) && ratio >= 0 ? ratio : DILUTION_DEFAULTS.ratio,
    saltPerLiter: Number.isFinite(saltPerLiter) && saltPerLiter >= 0 ? saltPerLiter : DILUTION_DEFAULTS.saltPerLiter
  };
}

function saveDilution(state) {
  const clean = {
    volumeFinal: Math.max(0, Math.round(Number(state.volumeFinal) || 0)),
    ratio: Math.max(0, Number(state.ratio) || 0),
    saltPerLiter: Math.max(0, Number(state.saltPerLiter) || 0)
  };
  try { localStorage.setItem(DILUTION_STORAGE_KEY, JSON.stringify(clean)); } catch (e) {}
}

// Divide o volume final em xarope e água conforme a proporção (água/xarope).
function dilutionPlan(volumeFinal, ratio) {
  const vf = Math.max(0, Number(volumeFinal) || 0);
  const d = Math.max(0, Number(ratio) || 0);
  const xarope = Math.round(vf / (1 + d));
  return {
    volumeFinal: Math.round(vf),
    ratio: d,
    xarope: xarope,
    agua: Math.round(vf) - xarope
  };
}

// Sal do lote e equivalentes práticos (salmoura e colheres de chá).
function saltPlan(volumeFinal, saltPerLiter) {
  const vf = Math.max(0, Number(volumeFinal) || 0);
  const gL = Math.max(0, Number(saltPerLiter) || 0);
  const grams = (gL * vf) / 1000;
  return {
    grams: grams,
    brineMl: grams / ((BRINE_MASS_PCT / 100) * BRINE_DENSITY),
    teaspoons: grams / SALT_TEASPOON_GRAMS,
    saltPerLiter: gL
  };
}

function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) return;
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}
