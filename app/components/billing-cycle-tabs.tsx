"use client";

import { useFilterStore } from "@/lib/store";
import { BillingCycle } from "@/lib/types";
import { Tabs, TabsList, TabsTrigger } from "@/app/components/ui/tabs";

const CYCLES = [
  { value: BillingCycle.MONTHLY, label: "包月", icon: "月" },
  { value: BillingCycle.QUARTERLY, label: "包季", icon: "季" },
  { value: BillingCycle.YEARLY, label: "包年", icon: "年" },
];

export function BillingCycleTabs() {
  const { filters, setFilters } = useFilterStore();

  return (
    <Tabs value={filters.billingCycle} onValueChange={(v) => setFilters({ billingCycle: v as BillingCycle })}>
      <TabsList className="grid w-full grid-cols-3 bg-card/70 backdrop-blur border border-border/70">
        {CYCLES.map((cycle) => (
          <TabsTrigger key={cycle.value} value={cycle.value} className="gap-2">
            <span className="inline-flex h-5 w-5 items-center justify-center rounded-sm border border-border/70 bg-background/60 text-[11px] font-semibold text-muted-foreground">
              {cycle.icon}
            </span>
            <span>{cycle.label}</span>
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
