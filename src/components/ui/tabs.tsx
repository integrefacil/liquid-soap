import type { ComponentProps, ElementType } from "react";
import {
  Tab,
  TabList,
  TabPanel,
  Tabs as RACTabs,
} from "react-aria-components";
import { cn } from "@/lib/utils";

type WithoutClassName<T extends ElementType> = Omit<ComponentProps<T>, "className"> & {
  className?: string;
};

export function Tabs({ className, ...props }: WithoutClassName<typeof RACTabs>) {
  return <RACTabs className={cn("flex flex-col gap-5", className)} {...props} />;
}

export function TabsList({ className, ...props }: WithoutClassName<typeof TabList>) {
  return (
    <TabList
      className={cn(
        "inline-flex h-9 w-fit max-w-full items-center justify-center rounded-lg bg-muted p-1 text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}

export function TabsTrigger({ className, ...props }: WithoutClassName<typeof Tab>) {
  return (
    <Tab
      className={cn(
        "inline-flex h-7 flex-1 items-center justify-center gap-1.5 rounded-md px-3 text-sm font-medium whitespace-nowrap outline-none transition-[color,box-shadow] focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 data-[selected]:bg-background data-[selected]:text-foreground data-[selected]:shadow-sm dark:data-[selected]:bg-input/30 dark:data-[selected]:text-foreground",
        className,
      )}
      {...props}
    />
  );
}

export function TabsContent({ className, ...props }: WithoutClassName<typeof TabPanel>) {
  return <TabPanel className={cn("outline-none", className)} {...props} />;
}
