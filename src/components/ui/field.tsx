import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import {
  Button as RACButton,
  FieldError,
  Group,
  Input,
  Label,
  Text,
  TextField,
  type TextFieldProps as RACTextFieldProps,
} from "react-aria-components";
import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

export const labelClass = "block text-sm leading-none font-medium";
export const descriptionClass = "text-xs leading-relaxed text-muted-foreground";
export const errorClass = "text-xs font-medium text-destructive";
export const inputClass =
  "w-full min-w-0 flex-1 bg-transparent px-3 py-1.5 text-sm tabular-nums outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50";
export const groupClass =
  "flex h-9 w-full items-center overflow-hidden rounded-md border border-input bg-transparent shadow-xs transition-[color,box-shadow,border-color] focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/30 dark:bg-input/30";
export const stepperButtonClass =
  "flex size-7 items-center justify-center rounded-sm text-muted-foreground outline-none transition hover:bg-accent hover:text-foreground focus-visible:ring-[2px] focus-visible:ring-ring/40 disabled:pointer-events-none disabled:opacity-40 data-[pressed]:bg-accent";

interface CommonFieldProps {
  label?: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
  className?: string;
  groupClassName?: string;
  inputClassName?: string;
}

/** Aceita "2,5" e "2.5"; com vírgula, pontos são tratados como milhar. */
export function parseLocalizedNumber(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return Number.NaN;
  const normalized = trimmed.includes(",")
    ? trimmed.replace(/\./g, "").replace(",", ".")
    : trimmed;
  const value = Number.parseFloat(normalized);
  return Number.isFinite(value) ? value : Number.NaN;
}

function formatLocalizedNumber(value: number, fractionDigits: number): string {
  if (!Number.isFinite(value)) return "";
  return value.toLocaleString("pt-BR", {
    useGrouping: false,
    maximumFractionDigits: fractionDigits,
    minimumFractionDigits: 0,
  });
}

export interface TextFieldControlProps
  extends Omit<RACTextFieldProps, "className" | "children">,
    CommonFieldProps {
  startAddon?: ReactNode;
  endAddon?: ReactNode;
  inputMode?: ComponentProps<"input">["inputMode"];
  placeholder?: string;
  autoComplete?: string;
}

export function TextFieldControl({
  label,
  description,
  error,
  className,
  groupClassName,
  inputClassName,
  startAddon,
  endAddon,
  inputMode,
  placeholder,
  autoComplete,
  isInvalid,
  ...props
}: TextFieldControlProps) {
  const invalid = Boolean(error) || isInvalid;

  return (
    <TextField
      {...props}
      isInvalid={invalid}
      validationBehavior="aria"
      className={cn("grid gap-2", className)}
    >
      {label ? <Label className={labelClass}>{label}</Label> : null}
      <Group
        className={cn(
          groupClass,
          invalid && "border-destructive focus-within:ring-destructive/20",
          groupClassName,
        )}
      >
        {startAddon ? (
          <span className="pl-3 text-sm text-muted-foreground">{startAddon}</span>
        ) : null}
        <Input
          inputMode={inputMode}
          placeholder={placeholder}
          autoComplete={autoComplete}
          className={cn(inputClass, startAddon ? "pl-1.5" : null, inputClassName)}
        />
        {endAddon ? (
          <span className="pr-3 text-xs font-medium text-muted-foreground">{endAddon}</span>
        ) : null}
      </Group>
      {description ? (
        <Text slot="description" className={descriptionClass}>
          {description}
        </Text>
      ) : null}
      {error ? <FieldError className={errorClass}>{error}</FieldError> : null}
    </TextField>
  );
}

export interface NumberFieldControlProps extends CommonFieldProps {
  value: number;
  onChange: (value: number) => void;
  minValue?: number;
  maxValue?: number;
  step?: number;
  unit?: ReactNode;
  showStepper?: boolean;
  formatOptions?: Intl.NumberFormatOptions;
  "aria-label"?: string;
}

/**
 * Campo numérico reativo: atualiza o formulário a cada tecla (comportamento de
 * formulário reativo), diferente do commit apenas no blur do NumberField.
 */
export function NumberFieldControl({
  label,
  description,
  error,
  className,
  groupClassName,
  inputClassName,
  unit,
  showStepper = true,
  value,
  onChange,
  minValue,
  maxValue,
  step = 1,
  formatOptions,
  "aria-label": ariaLabel,
}: NumberFieldControlProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const fractionDigits = formatOptions?.maximumFractionDigits ?? 0;
  const invalid = Boolean(error);
  const [text, setText] = useState(() => formatLocalizedNumber(value, fractionDigits));

  // Sincroniza valores externos (reset, recálculo de outro campo) sem atrapalhar a digitação.
  useEffect(() => {
    if (document.activeElement !== inputRef.current) {
      setText(formatLocalizedNumber(value, fractionDigits));
    }
  }, [value, fractionDigits]);

  function clamp(next: number) {
    let result = next;
    if (minValue != null) result = Math.max(minValue, result);
    if (maxValue != null) result = Math.min(maxValue, result);
    return result;
  }

  function commit(next: number) {
    const clamped = clamp(next);
    onChange(clamped);
    setText(formatLocalizedNumber(clamped, fractionDigits));
  }

  return (
    <TextField
      aria-label={ariaLabel}
      isInvalid={invalid}
      validationBehavior="aria"
      className={cn("grid gap-2", className)}
    >
      {label ? <Label className={labelClass}>{label}</Label> : null}
      <Group
        className={cn(
          groupClass,
          invalid && "border-destructive focus-within:ring-destructive/20",
          groupClassName,
        )}
      >
        <Input
          ref={inputRef}
          role="spinbutton"
          inputMode={fractionDigits > 0 ? "decimal" : "numeric"}
          value={text}
          onChange={(event) => {
            const next = event.target.value;
            setText(next);
            onChange(parseLocalizedNumber(next));
          }}
          onBlur={() => {
            const parsed = parseLocalizedNumber(text);
            if (Number.isFinite(parsed)) commit(parsed);
          }}
          onKeyDown={(event) => {
            if (event.key === "ArrowUp" || event.key === "ArrowDown") {
              event.preventDefault();
              const base = Number.isFinite(value) ? value : 0;
              commit(base + (event.key === "ArrowUp" ? step : -step));
            }
          }}
          aria-valuemin={minValue}
          aria-valuemax={maxValue}
          aria-valuenow={Number.isFinite(value) ? value : undefined}
          className={cn(inputClass, inputClassName)}
        />
        {unit ? (
          <span className="px-2 text-xs font-medium text-muted-foreground">{unit}</span>
        ) : null}
        {showStepper ? (
          <div className="flex items-center gap-0.5 pr-1">
            <RACButton
              aria-label="Diminuir"
              onPress={() => {
                const base = Number.isFinite(value) ? value : 0;
                commit(base - step);
              }}
              className={stepperButtonClass}
            >
              <Minus className="size-3.5" />
            </RACButton>
            <RACButton
              aria-label="Aumentar"
              onPress={() => {
                const base = Number.isFinite(value) ? value : 0;
                commit(base + step);
              }}
              className={stepperButtonClass}
            >
              <Plus className="size-3.5" />
            </RACButton>
          </div>
        ) : null}
      </Group>
      {description ? (
        <Text slot="description" className={descriptionClass}>
          {description}
        </Text>
      ) : null}
      {error ? <FieldError className={errorClass}>{error}</FieldError> : null}
    </TextField>
  );
}

export function FieldLabelText({ className, ...props }: ComponentProps<"span">) {
  return <span className={cn("block text-sm leading-none font-medium", className)} {...props} />;
}
