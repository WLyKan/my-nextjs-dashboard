"use client";

import { useFilterStore } from "@/lib/store";
import { BillingCycle, Country, LimitType } from "@/lib/types";
import { Input } from "@/app/components/ui/input";
import { Select } from "@/app/components/ui/select";
import { Button } from "@/app/components/ui/button";
import { cn } from "@/lib/utils";
import { Search, RotateCcw } from "lucide-react";

const BILLING_CYCLES = [
  { value: BillingCycle.MONTHLY, label: "月付" },
  { value: BillingCycle.QUARTERLY, label: "季付" },
  { value: BillingCycle.YEARLY, label: "年付" },
];

const LIMIT_TYPES = [
  { value: LimitType.TOKEN, label: "Token" },
  { value: LimitType.CONVERSATION, label: "对话" },
  { value: LimitType.UNLIMITED, label: "无限制" },
];

export function PlanFilters() {
  const { filters, setFilters, resetFilters } = useFilterStore();

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      {/* Search */}
      <div className="relative w-full min-w-[180px] sm:w-auto sm:flex-1 sm:max-w-xs">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="搜索厂商或模型..."
          value={filters.searchQuery || ""}
          onChange={(e) => setFilters({ searchQuery: e.target.value })}
          className="h-9 bg-card/50 pl-9 border-border/70 text-sm"
        />
      </div>

      {/* Billing Cycle Toggle */}
      <div className="flex items-center rounded-lg border border-border/70 bg-card/50 p-0.5">
        {BILLING_CYCLES.map((cycle) => (
          <button
            key={cycle.value}
            onClick={() => setFilters({ billingCycle: cycle.value })}
            className={cn(
              "rounded-md px-3 py-1.5 text-sm font-medium transition-all",
              filters.billingCycle === cycle.value
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {cycle.label}
          </button>
        ))}
      </div>

      {/* Region */}
      <Select
        value={filters.countries?.join(",")}
        onChange={(e) =>
          setFilters({ countries: e.target.value.split(",") as Country[] })
        }
        className="h-9 w-auto bg-card/50 border-border/70 text-sm"
      >
        <option value="CN,US">全部地区</option>
        <option value="CN">国内</option>
        <option value="US">国外</option>
      </Select>

      {/* Limit Type */}
      <Select
        value={filters.limitTypes?.[0] || ""}
        onChange={(e) =>
          setFilters({
            limitTypes: e.target.value
              ? [e.target.value as LimitType]
              : undefined,
          })
        }
        className="h-9 w-auto bg-card/50 border-border/70 text-sm"
      >
        <option value="">全部限额</option>
        {LIMIT_TYPES.map((type) => (
          <option key={type.value} value={type.value}>
            {type.label}
          </option>
        ))}
      </Select>

      {/* Price Range */}
      <div className="hidden items-center gap-1.5 lg:flex">
        <Input
          type="number"
          placeholder="¥ 最低"
          value={filters.priceRange?.[0] || ""}
          onChange={(e) =>
            setFilters({
              priceRange: [
                parseFloat(e.target.value) || 0,
                filters.priceRange?.[1] || 1000,
              ],
            })
          }
          className="h-9 w-20 bg-card/50 border-border/70 font-mono text-sm"
        />
        <span className="text-xs text-muted-foreground">—</span>
        <Input
          type="number"
          placeholder="¥ 最高"
          value={filters.priceRange?.[1] || ""}
          onChange={(e) =>
            setFilters({
              priceRange: [
                filters.priceRange?.[0] || 0,
                parseFloat(e.target.value) || 1000,
              ],
            })
          }
          className="h-9 w-20 bg-card/50 border-border/70 font-mono text-sm"
        />
      </div>

      {/* Reset */}
      <Button
        variant="ghost"
        size="sm"
        onClick={resetFilters}
        className="h-9 text-muted-foreground"
      >
        <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
        重置
      </Button>
    </div>
  );
}
