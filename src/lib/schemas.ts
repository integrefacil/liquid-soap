import { z } from "zod";
import { parsePriceInput } from "./soap";

const numeric = z
  .number({ error: "Informe um valor numérico." })
  .refine((value) => Number.isFinite(value), "Informe um valor numérico.");

const ingredientQuantity = numeric
  .min(1, "Deve ser maior que zero.")
  .max(1_000_000, "Valor acima do limite permitido.");

const concentratedVolume = numeric
  .min(1, "Deve ser maior que zero.")
  .max(10_000_000, "Valor acima do limite permitido.");

export const recipeSchema = z.object({
  oleo: ingredientQuantity,
  soda: ingredientQuantity,
  agua_fria: ingredientQuantity,
  alcool: ingredientQuantity,
  acucar: ingredientQuantity,
  agua_quente: ingredientQuantity,
  agua_sanitaria: ingredientQuantity,
  aromatizador: ingredientQuantity,
  volume_concentrado: concentratedVolume,
});

export type RecipeFormValues = z.infer<typeof recipeSchema>;

const priceEntry = z.string().refine((value) => {
  if (value.trim() === "") return true;
  const parsed = parsePriceInput(value);
  return Number.isFinite(parsed) && parsed > 0;
}, "Informe um preço válido, como 6,50.");

export const priceFormSchema = z.object({
  prices: z.object({
    oleo: priceEntry,
    soda: priceEntry,
    agua_fria: priceEntry,
    alcool: priceEntry,
    acucar: priceEntry,
    agua_quente: priceEntry,
    agua_sanitaria: priceEntry,
    aromatizador: priceEntry,
  }),
});

export type PriceFormValues = z.infer<typeof priceFormSchema>;
