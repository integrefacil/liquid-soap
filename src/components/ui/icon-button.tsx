import { Tooltip, TooltipTrigger } from "react-aria-components";
import { cn } from "@/lib/utils";
import { Button, type ButtonProps } from "./button";

export interface IconButtonProps extends ButtonProps {
  label: string;
  tooltip?: string;
}

export function IconButton({ label, tooltip, className, ...props }: IconButtonProps) {
  const trigger = (
    <Button
      aria-label={label}
      size="icon"
      className={cn("rounded-full", className)}
      {...props}
    />
  );

  if (!tooltip) return trigger;

  return (
    <TooltipTrigger delay={400}>
      {trigger}
      <Tooltip
        offset={6}
        className="rounded-md bg-primary px-2 py-1 text-xs font-medium text-primary-foreground shadow-md"
      >
        {tooltip}
      </Tooltip>
    </TooltipTrigger>
  );
}
