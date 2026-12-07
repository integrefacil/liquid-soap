import {
  ToggleButton,
  type ToggleButtonProps as RACToggleButtonProps,
} from "react-aria-components";
import { cn } from "@/lib/utils";

export interface ChipProps extends Omit<RACToggleButtonProps, "className"> {
  className?: string;
}

export function Chip({ className, ...props }: ChipProps) {
  return (
    <ToggleButton
      className={cn(
        "inline-flex h-8 shrink-0 items-center justify-center rounded-md border border-input bg-background px-3 text-xs font-medium text-muted-foreground shadow-xs outline-none transition hover:bg-accent hover:text-accent-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 data-[pressed]:scale-[0.98] data-[selected]:border-primary data-[selected]:bg-primary data-[selected]:text-primary-foreground data-[selected]:hover:bg-primary/90 data-[selected]:hover:text-primary-foreground",
        className,
      )}
      {...props}
    />
  );
}
