import { useEffect, useState } from "react";
import { useForm, useWatch, useController, type Control } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Tags, Trash2 } from "lucide-react";
import {
  BASE,
  INGREDIENT_KEYS,
  costSummary,
  formatBRL,
  formatQuantity,
  itemCost,
  parsePriceInput,
  priceUnitFor,
  priceUnitName,
  type IngredientKey,
  type Prices,
  type RecipeValues,
} from "@/lib/soap";
import { priceFormSchema, type PriceFormValues } from "@/lib/schemas";
import { pricesStore, recipeStore, useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { TextFieldControl } from "@/components/ui/field";

function initialPriceStrings(prices: Prices): PriceFormValues["prices"] {
  const values = {} as PriceFormValues["prices"];
  for (const key of INGREDIENT_KEYS) {
    const price = prices[key];
    values[key] = price && price > 0 ? price.toFixed(2).replace(".", ",") : "";
  }
  return values;
}

export function PricesView() {
  const recipe = useStore(recipeStore);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [initialPrices] = useState(() => initialPriceStrings(pricesStore.get()));

  const form = useForm<PriceFormValues>({
    resolver: zodResolver(priceFormSchema),
    defaultValues: { prices: initialPrices },
    mode: "onChange",
  });
  const { control, setValue, reset, formState } = form;
  const watched = useWatch({ control });
  const priceTexts = watched.prices ?? initialPrices;

  const prices: Prices = {};
  for (const key of INGREDIENT_KEYS) {
    const parsed = parsePriceInput(priceTexts[key] ?? "");
    if (Number.isFinite(parsed) && parsed > 0) prices[key] = parsed;
  }

  // Mantém o store global sincronizado com os valores válidos do formulário.
  const pricesKey = JSON.stringify(prices);
  useEffect(() => {
    if (pricesKey !== JSON.stringify(pricesStore.get())) {
      pricesStore.set(JSON.parse(pricesKey) as Prices);
    }
  }, [pricesKey]);

  function clearPrices() {
    const blank = {} as PriceFormValues["prices"];
    for (const key of INGREDIENT_KEYS) blank[key] = "";
    reset({ prices: blank });
    pricesStore.set({});
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      <Card>
        <CardHeader>
          <CardTitle>Lista de insumos da receita</CardTitle>
          <CardDescription>
            O custo de cada item usa a quantidade da receita atual e aparece ao lado do campo.
          </CardDescription>
          <CardAction>
            <Button variant="outline" size="sm" onClick={() => setConfirmOpen(true)}>
              <Trash2 className="size-3.5" />
              Limpar preços
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent>
          <div className="grid gap-1 rounded-lg border px-4 py-1">
            {INGREDIENT_KEYS.map((key) => (
              <PriceRow
                key={key}
                name={key}
                control={control}
                recipe={recipe}
                prices={prices}
                error={formState.errors.prices?.[key]?.message}
                onFormat={(formatted) =>
                  setValue(`prices.${key}`, formatted, {
                    shouldValidate: true,
                    shouldDirty: true,
                  })
                }
              />
            ))}
          </div>
          <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
            Aceita vírgula ou ponto, por exemplo 6,50.
          </p>
        </CardContent>
      </Card>

      <CostPreview recipe={recipe} prices={prices} />

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Limpar todos os preços?"
        description="Os valores salvos serão removidos deste dispositivo. A receita continua intacta."
        confirmLabel="Limpar preços"
        onConfirm={clearPrices}
        destructive
      />
    </div>
  );
}

interface PriceRowProps {
  name: IngredientKey;
  control: Control<PriceFormValues>;
  recipe: RecipeValues;
  prices: Prices;
  error?: string;
  onFormat: (formatted: string) => void;
}

function PriceRow({
  name,
  control,
  recipe,
  prices,
  error,
  onFormat,
}: PriceRowProps) {
  const { field } = useController({ control, name: `prices.${name}` });
  const cost = itemCost(name, recipe[name], prices);

  return (
    <div className="grid items-center gap-3 border-b py-3 last:border-b-0 sm:grid-cols-[minmax(0,1fr)_10.5rem_5.5rem]">
      <div className="grid min-w-0 gap-0.5">
        <span className="truncate text-sm font-medium" title={BASE[name].name}>
          {BASE[name].name}
        </span>
        <span className="truncate text-xs text-muted-foreground">
          Receita atual: {formatQuantity(recipe[name])} {BASE[name].unit} · preço por{" "}
          {priceUnitName(name)}
        </span>
      </div>

      <TextFieldControl
        aria-label={`Preço por ${priceUnitName(name)} de ${BASE[name].name}`}
        className="gap-1"
        groupClassName="h-8"
        inputMode="decimal"
        placeholder="0,00"
        autoComplete="off"
        startAddon="R$"
        endAddon={`/${priceUnitFor(name)}`}
        value={field.value ?? ""}
        onChange={field.onChange}
        onBlur={() => {
          field.onBlur();
          const parsed = parsePriceInput(field.value ?? "");
          if (Number.isFinite(parsed) && parsed > 0) {
            onFormat(parsed.toFixed(2).replace(".", ","));
          }
        }}
        error={error}
      />

      <span className="text-right text-sm font-medium tabular-nums">
        {cost == null ? (
          <span className="text-muted-foreground">—</span>
        ) : (
          formatBRL(cost)
        )}
      </span>
    </div>
  );
}

function CostPreview({ recipe, prices }: { recipe: RecipeValues; prices: Prices }) {
  const costs = costSummary(recipe, prices);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Prévia do custo</CardTitle>
        <CardDescription>Considera os preços informados e a receita atual.</CardDescription>
      </CardHeader>
      <CardContent>
        {costs.total == null ? (
          <div className="grid justify-items-center gap-3 rounded-lg border border-dashed px-6 py-10 text-center">
            <span className="flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <Tags className="size-5" />
            </span>
            <div className="grid gap-1">
              <h3 className="text-sm font-medium">Sem preços informados</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Preencha pelo menos um preço ao lado para ver o custo estimado da produção.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid gap-2">
            <MetricRow label="Custo total dos insumos" value={formatBRL(costs.total)} />
            <MetricRow
              label="Custo por litro de concentrado"
              value={formatBRL(costs.perLiterConcentrate)}
            />
            <MetricRow
              label="Balde de 5 L (dose leve)"
              value={formatBRL(costs.perDoseLight)}
            />
            <MetricRow
              label="Balde de 5 L (dose pesada)"
              value={formatBRL(costs.perDoseHeavy)}
            />
            {costs.missingCount > 0 ? (
              <Badge variant="muted" className="mt-2 w-fit">
                {costs.missingCount} insumo(s) sem preço — custo zero
              </Badge>
            ) : null}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function MetricRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b py-2 text-sm last:border-b-0">
      <span className="text-muted-foreground">{label}</span>
      <strong className="font-medium tabular-nums">{value}</strong>
    </div>
  );
}
