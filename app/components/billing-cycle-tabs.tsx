"use client";

import { useFilterStore } from "@/lib/store";
import { BillingCycle } from "@/lib/types";
import { Tabs, TabsList, TabsTrigger } from "@/app/components/ui/tabs";

const CYCLES = [
  { value: BillingCycle.MONTHLY, label: "包月套餐", icon: "📊" },
  { value: BillingCycle.QUARTERLY, label: "包季套餐", icon: "📊" },
  { value: BillingCycle.YEARLY, label: "包年套餐", icon: "📊" },
];

export function BillingCycleTabs() {
  const { filters, setFilters } = useFilterStore();

  return (
    <Tabs value={filters.billingCycle} onValueChange={(v) => setFilters({ billingCycle: v as BillingCycle })}>
      <TabsList className="grid w-full grid-cols-3">
        {CYCLES.map((cycle) => (
          <TabsTrigger key={cycle.value} value={cycle.value}>
            {cycle.icon} {cycle.label}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
