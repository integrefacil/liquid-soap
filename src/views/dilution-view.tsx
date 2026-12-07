import { Radio, RadioGroup } from "react-aria-components";
import { CircleCheck, Info } from "lucide-react";
import {
  CONCENTRATION_PRESETS,
  DILUTION_VOLUME_PRESETS,
  SALT_MAX_PCT_FINAL,
  SALT_MIN_PCT_FINAL,
  SALT_TO_SOAP_PCT,
  dilutionPlan,
  formatLiters,
  formatPercent,
  formatQuantity,
  formatSalt,
  getConcentrationPreset,
  saltPercentForRatio,
  saltPlan,
  type ConcentrationKey,
} from "@/lib/soap";
import { concentrationStore, targetLitersStore, useStore } from "@/lib/store";
import { Badge } from "@/components/ui/badge";
import { Chip } from "@/components/ui/chip";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FieldLabelText } from "@/components/ui/field";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function DilutionView() {
  const concentration = useStore(concentrationStore);
  const targetLiters = useStore(targetLitersStore);

  const preset = getConcentrationPreset(concentration);
  const volumeFinal = Math.round(targetLiters * 1000);
  const plan = dilutionPlan(volumeFinal, preset.ratio);
  const saltPercent = saltPercentForRatio(preset.ratio);
  const salt = saltPlan(plan.volumeFinal, saltPercent);

  return (
    <Tabs defaultSelectedKey="calculo">
      <TabsList aria-label="Seções da diluição">
        <TabsTrigger id="calculo">Cálculo</TabsTrigger>
        <TabsTrigger id="preparo">Como preparar</TabsTrigger>
      </TabsList>

      <TabsContent id="calculo">
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
          <Card>
          <CardHeader>
            <CardTitle>Volume e concentração</CardTitle>
            <CardDescription>
              Escolha quanto quer diluir e o tipo de concentração. O app calcula o
              concentrado, a água e o sal.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-5">
            <div className="grid gap-2">
              <FieldLabelText>Quero diluir</FieldLabelText>
              <div className="flex flex-wrap gap-2">
                {DILUTION_VOLUME_PRESETS.map((liters) => (
                  <Chip
                    key={liters}
                    isSelected={Math.abs(targetLiters - liters) < 0.001}
                    onChange={() => targetLitersStore.set(liters)}
                  >
                    {liters} L
                  </Chip>
                ))}
              </div>
            </div>

            <div className="grid gap-2">
              <FieldLabelText>Concentração</FieldLabelText>
              <RadioGroup
                aria-label="Concentração do sabão"
                value={concentration}
                onChange={(value) => concentrationStore.set(value as ConcentrationKey)}
                className="grid gap-2"
              >
                {CONCENTRATION_PRESETS.map((option) => {
                  const optionPlan = dilutionPlan(volumeFinal, option.ratio);
                  const optionSalt = saltPlan(
                    optionPlan.volumeFinal,
                    saltPercentForRatio(option.ratio),
                  );
                  return (
                    <Radio
                      key={option.key}
                      value={option.key}
                      className="group flex cursor-pointer items-start gap-3 rounded-lg border bg-card p-3.5 outline-none transition hover:bg-accent/40 data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring/40 data-[selected]:border-primary data-[selected]:bg-primary/[0.04]"
                    >
                      <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border border-input bg-background transition group-data-[selected]:border-primary">
                        <span className="size-2 rounded-full bg-primary opacity-0 transition group-data-[selected]:opacity-100" />
                      </span>
                      <span className="grid min-w-0 flex-1 gap-1">
                        <span className="flex flex-wrap items-center gap-2">
                          <strong className="text-sm font-medium">{option.name}</strong>
                          <Badge variant={option.key === "ideal" ? "default" : "muted"}>
                            {option.tag}
                          </Badge>
                        </span>
                        <span className="text-xs leading-relaxed text-muted-foreground">
                          {option.description}
                        </span>
                        <span className="text-xs tabular-nums text-muted-foreground">
                          <strong className="font-medium text-foreground">
                            {formatQuantity(optionPlan.xarope)} ml de concentrado
                          </strong>{" "}
                          + {formatQuantity(optionPlan.agua)} ml de água +{" "}
                          {formatSalt(optionSalt.grams)} g de sal
                        </span>
                      </span>
                    </Radio>
                  );
                })}
              </RadioGroup>
            </div>

            <div className="flex gap-2 rounded-lg border bg-muted/40 p-3 text-xs leading-relaxed text-muted-foreground">
              <Info className="mt-0.5 size-4 shrink-0" />
              <p>
                O sal é automático: {SALT_TO_SOAP_PCT}% sobre o concentrado, o que equivale
                a{" "}
                <strong className="font-medium text-foreground">
                  {formatPercent(saltPercent)}%
                </strong>{" "}
                do sabão diluído. Fica dentro da faixa segura de{" "}
                {formatPercent(SALT_MIN_PCT_FINAL)}% a {formatPercent(SALT_MAX_PCT_FINAL)}%,
                sem deixar o sabão turvo, salgado ou separado.
              </p>
            </div>

          </CardContent>
        </Card>

        <RecipeCard
          plan={plan}
          salt={salt}
          presetName={preset.name}
          instruction={
            plan.agua > 0
              ? `Dissolva ${formatSalt(salt.grams)} g de sal em cerca de ${formatQuantity(
                  Math.min(100, plan.agua),
                )} ml da água; misture ao ${formatQuantity(
                  plan.xarope,
                )} ml de concentrado e complete com o restante da água até ${formatQuantity(
                  plan.volumeFinal,
                )} ml.`
              : `Misture ${formatSalt(salt.grams)} g de sal diretamente ao ${formatQuantity(
                  plan.xarope,
                )} ml de concentrado e mexa até dissolver.`
          }
        />
        </div>
      </TabsContent>

      <TabsContent id="preparo">
        <SaltGuide
          xarope={plan.xarope}
          agua={plan.agua}
          grams={salt.grams}
          brineMl={salt.brineMl}
        />
      </TabsContent>
    </Tabs>
  );
}

interface RecipeCardProps {
  plan: ReturnType<typeof dilutionPlan>;
  salt: ReturnType<typeof saltPlan>;
  presetName: string;
  instruction: string;
}

function RecipeCard({ plan, salt, presetName, instruction }: RecipeCardProps) {
  const liters = plan.volumeFinal / 1000;
  const teaText =
    salt.grams > 0 ? `≈ ${formatSalt(salt.teaspoons)} colheres de chá` : "sem sal";
  const brineText =
    salt.grams > 0 ? `≈ ${formatQuantity(Math.round(salt.brineMl))} ml de salmoura 20%` : "—";

  return (
    <Card>
      <CardHeader>
        <CardTitle>Receita do lote</CardTitle>
        <CardDescription>
          Para {formatLiters(liters)} litro{liters === 1 ? "" : "s"} de sabão diluído.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div className="rounded-lg border bg-muted/40 p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              Volume final
            </span>
            <Badge variant="secondary">{presetName}</Badge>
          </div>
          <div className="mt-1 flex items-end gap-1">
            <span className="text-3xl leading-none font-semibold tracking-tight tabular-nums">
              {formatQuantity(plan.volumeFinal)}
            </span>
            <span className="pb-0.5 text-sm text-muted-foreground">ml</span>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            {formatLiters(liters)} litro{liters === 1 ? "" : "s"} com{" "}
            {formatQuantity(plan.xarope)} ml de concentrado
          </p>
        </div>

        <div className="grid gap-2">
          <RecipeRow
            mark="XP"
            title="Concentrado"
            subtitle={`proporção 1:${String(plan.ratio).replace(".", ",")}`}
            value={`${formatQuantity(plan.xarope)} ml`}
          />
          <RecipeRow
            mark="H₂O"
            title="Água"
            subtitle="para completar o volume"
            value={`${formatQuantity(plan.agua)} ml`}
          />
          <RecipeRow
            mark="NaCl"
            title="Sal automático"
            subtitle={`${formatSalt(salt.saltPerLiter)} g/L · ${teaText}`}
            value={`${formatSalt(salt.grams)} g`}
          />
        </div>

        <div className="flex items-baseline justify-between gap-3 rounded-lg border bg-muted/40 px-4 py-3 text-sm">
          <span className="text-muted-foreground">Total do lote</span>
          <strong className="text-right font-medium tabular-nums">
            {formatQuantity(plan.volumeFinal)} ml + {formatSalt(salt.grams)} g de sal
          </strong>
        </div>

        <p className="rounded-lg border bg-card px-4 py-3 text-sm leading-relaxed text-muted-foreground">
          {instruction}
        </p>

        <p className="flex gap-2 text-xs leading-relaxed text-muted-foreground">
          <CircleCheck className="mt-0.5 size-4 shrink-0 text-emerald-600 dark:text-emerald-500" />
          <span>
            Salmoura 20%: {brineText}. A dose já considera a concentração escolhida e o
            limite de qualidade do sabão.
          </span>
        </p>
      </CardContent>
    </Card>
  );
}

function RecipeRow({
  mark,
  title,
  subtitle,
  value,
}: {
  mark: string;
  title: string;
  subtitle: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3 border-b py-2 last:border-b-0">
      <span
        aria-hidden="true"
        className="flex size-9 shrink-0 items-center justify-center rounded-md bg-secondary text-[11px] font-semibold text-secondary-foreground"
      >
        {mark}
      </span>
      <span className="grid min-w-0 flex-1">
        <strong className="truncate text-sm font-medium">{title}</strong>
        <small className="truncate text-xs text-muted-foreground">{subtitle}</small>
      </span>
      <strong className="shrink-0 text-sm font-medium tabular-nums">{value}</strong>
    </div>
  );
}

function SaltGuide({
  xarope,
  agua,
  grams,
  brineMl,
}: {
  xarope: number;
  agua: number;
  grams: number;
  brineMl: number;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Como engrossar sem perder eficácia</CardTitle>
        <CardDescription>
          O sal engrossa até um ponto; acima dele o sabão afina, fica turvo e separa.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <ol className="grid gap-4 md:grid-cols-3">
          {[
            {
              title: "Dilua o concentrado",
              body: (
                <>
                  Misture <strong>{formatQuantity(xarope)} ml de concentrado</strong> em{" "}
                  <strong>{formatQuantity(agua)} ml de água</strong> e mexa até ficar
                  homogêneo.
                </>
              ),
            },
            {
              title: "Dissolva o sal",
              body: (
                <>
                  Dissolva <strong>{formatSalt(grams)} g de sal</strong> (
                  {formatQuantity(Math.round(brineMl))} ml de salmoura 20%) em um pouco da
                  água morna e incorpore devagar, mexendo sem fazer espuma.
                </>
              ),
            },
            {
              title: "Espere e confira",
              body: (
                <>
                  Deixe descansar 24 a 48 h e avalie em temperatura ambiente. Se afinar ou
                  separar, passou do ponto: use o lote para limpeza e reduza o sal no
                  próximo.
                </>
              ),
            },
          ].map((step, index) => (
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
        <p className="text-xs leading-relaxed text-muted-foreground">
          O sal segue uma curva: pouco não engrossa e demais afina e separa. Por isso a dose
          é proporcional à concentração e limitada a {formatPercent(SALT_MAX_PCT_FINAL)}% do
          sabão diluído. Referência:{" "}
          <a
            className="font-medium underline underline-offset-4 hover:text-foreground"
            href="https://classicbells.com/soap/liquidSoapDiluting.asp"
            target="_blank"
            rel="noreferrer"
          >
            Classic Bells — diluting and thickening
          </a>
          .
        </p>
      </CardContent>
    </Card>
  );
}
