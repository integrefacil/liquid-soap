import { useEffect, useState, type ReactNode } from "react";
import { Link } from "react-router";
import { useForm, useWatch, useController, type Control } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { RotateCcw, TriangleAlert } from "lucide-react";
import {
  BASE,
  DEFAULT_RECIPE,
  DOSE_5L_HEAVY,
  DOSE_5L_LIGHT,
  INGREDIENT_KEYS,
  RECIPE_KEYS,
  costSummary,
  dilutionPlan,
  formatBRL,
  formatLiters,
  formatQuantity,
  getConcentrationPreset,
  itemCost,
  scaleRecipe,
  type RecipeKey,
  type RecipeValues,
  type Prices,
  type IngredientKey,
  type CostSummary,
} from "@/lib/soap";
import { recipeSchema, type RecipeFormValues } from "@/lib/schemas";
import { concentrationStore, recipeStore, useStore, pricesStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { NumberFieldControl } from "@/components/ui/field";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function CalculatorView() {
  const prices = useStore(pricesStore);
  const [lastEdited, setLastEdited] = useState<{ key: RecipeKey; value: number } | null>(
    null,
  );

  const form = useForm<RecipeFormValues>({
    resolver: zodResolver(recipeSchema),
    defaultValues: recipeStore.get(),
    mode: "onChange",
  });
  const { control, setValue, reset } = form;

  const watched = useWatch({ control });
  const values = watched as RecipeFormValues;

  // Persiste apenas quando a receita está completa e válida.
  useEffect(() => {
    const complete = RECIPE_KEYS.every(
      (key) => Number.isFinite(values[key]) && values[key] > 0,
    );
    if (complete) recipeStore.set(values as RecipeValues);
  }, [values]);

  function handleChange(key: RecipeKey, raw: number) {
    const rounded = Math.round(raw);
    setValue(key, rounded, { shouldValidate: true, shouldDirty: true });

    if (!Number.isFinite(raw) || raw <= 0) return;

    const scaled = scaleRecipe(key, raw);
    for (const recipeKey of RECIPE_KEYS) {
      if (recipeKey === key) continue;
      setValue(recipeKey, scaled[recipeKey], {
        shouldValidate: true,
        shouldDirty: true,
      });
    }
    setLastEdited({ key, value: Math.round(raw) });
  }

  function handleReset() {
    reset(DEFAULT_RECIPE);
    recipeStore.set(DEFAULT_RECIPE);
    setLastEdited(null);
  }

  const sodaTooHigh = Number(values.soda) > 500;
  const factor = Number(values.oleo) > 0 ? Number(values.oleo) / BASE.oleo.base : 1;
  const factorLabel = (Math.round(factor * 100) / 100).toLocaleString("pt-BR");
  const costs = costSummary(values as RecipeValues, prices);

  return (
    <Tabs defaultSelectedKey="calculo">
      <TabsList aria-label="Seções da produção">
        <TabsTrigger id="calculo">Cálculo</TabsTrigger>
        <TabsTrigger id="modo-preparo">Modo de preparo</TabsTrigger>
      </TabsList>

      <TabsContent id="calculo">
        <div className="@container/main grid gap-5">
          <ProductionKpis values={values as RecipeValues} costs={costs} />

          <div className="grid gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
            <Card>
          <CardHeader>
            <CardTitle>Calculadora de ingredientes</CardTitle>
            <CardDescription>
              Altere qualquer campo. Os demais recalculam automaticamente. Base: 100 ml
              de óleo.
            </CardDescription>
            <CardAction>
              <Button variant="outline" size="sm" onClick={handleReset}>
                <RotateCcw className="size-3.5" />
                Resetar
              </Button>
            </CardAction>
          </CardHeader>

          <CardContent className="grid gap-5">
            <div className="flex flex-col gap-3 rounded-lg border bg-muted/40 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="grid gap-1">
                <span className="text-sm font-medium">Quero produzir</span>
                <span className="text-xs leading-relaxed text-muted-foreground">
                  Informe o volume final de concentrado desejado em ml.
                </span>
              </div>
              <NumberFieldControl
                aria-label="Volume de concentrado desejado em ml"
                className="w-full gap-1 sm:w-52"
                groupClassName="bg-background"
                value={
                  Number.isFinite(values.volume_concentrado)
                    ? values.volume_concentrado
                    : Number.NaN
                }
                onChange={(value) => handleChange("volume_concentrado", value)}
                minValue={0}
                step={10}
                unit="ml"
                formatOptions={{ maximumFractionDigits: 0 }}
                error={form.formState.errors.volume_concentrado?.message}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {INGREDIENT_KEYS.map((key) => (
                <QuantityField
                  key={key}
                  name={key}
                  control={control}
                  values={values}
                  prices={prices}
                  error={form.formState.errors[key]?.message}
                  onChange={handleChange}
                />
              ))}
            </div>

            <p className="text-xs leading-relaxed text-muted-foreground">
              Escala{" "}
              <strong className="font-semibold text-foreground">×{factorLabel}</strong>
              {lastEdited
                ? ` — base recalculada a partir de ${BASE[lastEdited.key].name} = ${formatQuantity(lastEdited.value)} ${BASE[lastEdited.key].unit}.`
                : " — padrão (100 ml de óleo)."}
              {lastEdited?.key === "volume_concentrado"
                ? ` (= ${formatLiters(values.volume_concentrado / 1000)} L)`
                : ""}
            </p>

            {sodaTooHigh ? (
              <Alert variant="destructive">
                <TriangleAlert />
                <AlertTitle>Atenção com a soda cáustica</AlertTitle>
                <AlertDescription>
                  Soda cáustica calculada ({formatQuantity(values.soda)} g) acima de 500 g.
                  Manipule em balde grande, com EPI (luvas, óculos, máscara) e em local
                  ventilado.
                </AlertDescription>
              </Alert>
            ) : null}
          </CardContent>
        </Card>

            <SummaryCard values={values as RecipeValues} />
          </div>
        </div>
      </TabsContent>

      <TabsContent id="modo-preparo">
        <GuideCard values={values as RecipeValues} />
      </TabsContent>
    </Tabs>
  );
}

interface QuantityFieldProps {
  name: IngredientKey;
  control: Control<RecipeFormValues>;
  values: RecipeFormValues;
  prices: Prices;
  error?: string;
  onChange: (key: RecipeKey, value: number) => void;
}

function QuantityField({
  name,
  control,
  values,
  prices,
  error,
  onChange,
}: QuantityFieldProps) {
  const { field } = useController({ control, name });
  const cost = itemCost(name, values[name], prices);

  return (
    <NumberFieldControl
      label={
        <span className="flex w-full items-center justify-between gap-2 pr-1">
          <span className="min-w-0 truncate" title={BASE[name].name}>
            {BASE[name].name}
          </span>
          <Badge variant={cost == null ? "outline" : "muted"}>
            {formatBRL(cost)}
          </Badge>
        </span>
      }
      value={Number.isFinite(field.value) ? field.value : Number.NaN}
      onChange={(value) => onChange(name, value)}
      minValue={0}
      step={1}
      unit={BASE[name].unit}
      formatOptions={{ useGrouping: false, maximumFractionDigits: 0 }}
      error={error}
    />
  );
}

function SummaryCard({ values }: { values: RecipeValues }) {
  const concentration = useStore(concentrationStore);
  const preset = getConcentrationPreset(concentration);
  const liters = values.volume_concentrado / 1000;
  const oneLiter = dilutionPlan(1000, preset.ratio);
  const lightPerLiter = DOSE_5L_LIGHT / 5;
  const heavyPerLiter = DOSE_5L_HEAVY / 5;

  return (
    <Card className="self-start">
      <CardHeader>
        <CardTitle>Resumo &amp; dosagem</CardTitle>
        <CardDescription>Volume, diluição do concentrado e dose de lavagem.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-5">
        <div className="rounded-lg border bg-muted/40 p-4">
          <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            Concentrado total
          </span>
          <div className="mt-1 flex items-end gap-1">
            <span className="text-3xl leading-none font-semibold tracking-tight tabular-nums">
              {formatQuantity(values.volume_concentrado)}
            </span>
            <span className="pb-0.5 text-sm text-muted-foreground">ml</span>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            {formatLiters(liters)} litros de xarope
          </p>
        </div>

        <div className="grid gap-1 rounded-lg border bg-card p-4">
          <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            Diluição do concentrado (1 L)
          </span>
          <div className="flex items-end gap-1">
            <span className="text-2xl leading-none font-semibold tabular-nums">
              {formatQuantity(oneLiter.xarope)}
            </span>
            <span className="pb-0.5 text-sm text-muted-foreground">ml de concentrado</span>
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">
            + {formatQuantity(oneLiter.agua)} ml de água — concentração{" "}
            {preset.name.toLowerCase()}
          </p>
        </div>

        <div className="grid gap-1 rounded-lg border bg-card p-4">
          <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            Dose de lavagem
          </span>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Leve:{" "}
            <strong className="font-semibold text-foreground">
              {formatQuantity(lightPerLiter)} ml
            </strong>{" "}
            por litro ({DOSE_5L_LIGHT} ml / 5 L)
          </p>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Pesada:{" "}
            <strong className="font-semibold text-foreground">
              {formatQuantity(heavyPerLiter)} ml
            </strong>{" "}
            por litro ({DOSE_5L_HEAVY} ml / 5 L)
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

function ProductionKpis({
  values,
  costs,
}: {
  values: RecipeValues;
  costs: CostSummary;
}) {
  return (
    <div className="grid grid-cols-1 gap-4 @2xl/main:grid-cols-2 @5xl/main:grid-cols-4">
      <KpiCard
        label="Concentrado total"
        value={`${formatQuantity(values.volume_concentrado)} ml`}
        badge={`${formatLiters(values.volume_concentrado / 1000)} L`}
        footer="Volume do lote atual · base 100 ml de óleo"
      />
      <KpiCard
        label="Custo total"
        value={formatBRL(costs.total)}
        badge={`${costs.pricedCount}/${INGREDIENT_KEYS.length} preços`}
        footer={
          costs.missingCount > 0 ? (
            <>
              <Link
                to="/precos"
                className="font-medium underline underline-offset-4 hover:text-foreground"
              >
                Completar preços
              </Link>{" "}
              · {costs.missingCount} sem preço
            </>
          ) : (
            "Todos os insumos com preço"
          )
        }
      />
      <KpiCard
        label="Custo por litro"
        value={formatBRL(costs.perLiterConcentrate)}
        badge="concentrado"
        footer="Custo do concentrado por litro"
      />
      <KpiCard
        label="Balde de 5 L"
        value={formatBRL(costs.perDoseLight)}
        badge="dose leve"
        footer={`Dose pesada: ${formatBRL(costs.perDoseHeavy)}`}
      />
    </div>
  );
}

function KpiCard({
  label,
  value,
  badge,
  footer,
}: {
  label: string;
  value: string;
  badge: string;
  footer: ReactNode;
}) {
  return (
    <Card className="@container/card gap-4 bg-gradient-to-t from-primary/5 to-card py-5 shadow-xs">
      <CardHeader>
        <CardDescription>{label}</CardDescription>
        <CardTitle className="text-2xl leading-tight font-semibold tracking-tight tabular-nums @[250px]/card:text-3xl">
          {value}
        </CardTitle>
        <CardAction>
          <Badge variant="outline">{badge}</Badge>
        </CardAction>
      </CardHeader>
      <CardFooter className="text-xs leading-relaxed text-muted-foreground">
        {footer}
      </CardFooter>
    </Card>
  );
}

function GuideCard({ values }: { values: RecipeValues }) {
  const steps = [
    {
      title: "Preparo da lixívia alcalina",
      body: (
        <>
          Em recipiente plástico resistente ao calor, meça{" "}
          <strong>{formatQuantity(values.agua_fria)} ml de água fria</strong>. Adicione{" "}
          <strong>{formatQuantity(values.soda)} g de soda cáustica em escamas</strong> sobre
          a água (nunca jogue água sobre a soda). Misture suavemente por 1 a 2 minutos até
          dissolver e deixe descansar 5 minutos ao ar livre.
        </>
      ),
    },
    {
      title: "Saponificação com óleo e álcool",
      body: (
        <>
          Despeje <strong>{formatQuantity(values.oleo)} ml de óleo vegetal usado</strong>{" "}
          sobre a lixívia morna e misture por 2 minutos. Adicione{" "}
          <strong>{formatQuantity(values.alcool)} ml de álcool etílico</strong> de uma só
          vez. Mexa 5 a 8 minutos até espuma densa e ponto de pasta translúcida/fita.
        </>
      ),
    },
    {
      title: "Diluição em xarope fluido",
      body: (
        <>
          Em outro recipiente, dissolva <strong>{formatQuantity(values.acucar)} g de açúcar</strong>{" "}
          em <strong>{formatQuantity(values.agua_quente)} ml de água fervendo</strong>.
          Despeje a calda fervente sobre a pasta de sabão, mexa até homogêneo e deixe
          amornar 15 a 20 minutos.
        </>
      ),
    },
    {
      title: "Desodorização inicial",
      body: (
        <>
          Adicione <strong>{formatQuantity(values.agua_sanitaria)} ml de água sanitária</strong>{" "}
          ao líquido morno e misture por 1 minuto.
        </>
      ),
    },
    {
      title: "Descanso obrigatório de 24 horas",
      body: (
        <>
          Deixe descansar 24 horas em recipiente tampado. O pH estabiliza e o cloro conclui
          a desodorização.
        </>
      ),
    },
    {
      title: "Aromatização e coloração (opcional, após 24h)",
      body: (
        <>
          Aroma: adicione <strong>{formatQuantity(values.aromatizador)} ml de aromatizador</strong>{" "}
          e misture. Cor (opcional): 2 a 5 gotas de corante alimentício azul. Envase em
          garrafas PET limpas e vedadas.
        </>
      ),
    },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Guia passo a passo</CardTitle>
        <CardDescription>Quantidades recalculadas conforme a escala atual.</CardDescription>
      </CardHeader>
      <CardContent>
        <ol className="grid gap-4 md:grid-cols-2">
          {steps.map((step, index) => (
            <li key={step.title} className="flex gap-3 rounded-lg border bg-card p-4">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-semibold text-secondary-foreground">
                {index + 1}
              </span>
              <div className="grid gap-1">
                <h3 className="text-sm font-medium">{step.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </CardContent>
    </Card>
  );
}
