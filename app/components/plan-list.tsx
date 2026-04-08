"use client";

import { useEffect, useState, useMemo } from "react";
import {
  useFilterStore,
  useCompareStore,
  useExchangeRateStore,
  useFavoriteStore,
} from "@/lib/store";
import { Button } from "@/app/components/ui/button";
import { Select } from "@/app/components/ui/select";
import { PlanDisplay } from "@/lib/types";
import { cn } from "@/lib/utils";
import {
  ArrowUpRight,
  BarChart3,
  Heart,
  Layers,
  X,
} from "lucide-react";
import Link from "next/link";

const COUNTRY_STYLES: Record<string, string> = {
  CN: "border-emerald-500/30 bg-emerald-500/10 text-emerald-400",
  US: "border-sky-500/30 bg-sky-500/10 text-sky-400",
  EU: "border-violet-500/30 bg-violet-500/10 text-violet-400",
};

const CYCLE_LABELS: Record<string, string> = {
  monthly: "月",
  quarterly: "季",
  yearly: "年",
};

const CURRENCY_SYMBOLS: Record<string, string> = {
  USD: "$",
  EUR: "€",
  JPY: "¥",
  CNY: "¥",
};

type SortKey = "price_asc" | "price_desc" | "token_desc" | "context_desc" | "";

export function PlanList() {
  const { filters } = useFilterStore();
  const { compareItems, toggleCompare, clearCompare } = useCompareStore();
  const { displayCurrency } = useExchangeRateStore();
  const { favorites, toggleFavorite } = useFavoriteStore();
  const [plans, setPlans] = useState<PlanDisplay[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortKey, setSortKey] = useState<SortKey>("");

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (filters.billingCycle) params.set("billingCycle", filters.billingCycle);
    if (filters.countries?.length)
      params.set("countries", filters.countries.join(","));
    if (filters.limitTypes?.length)
      params.set("limitType", filters.limitTypes[0]);
    if (filters.searchQuery) params.set("search", filters.searchQuery);
    if (filters.priceRange) {
      params.set("minPrice", filters.priceRange[0].toString());
      params.set("maxPrice", filters.priceRange[1].toString());
    }

    fetch(`/api/plans?${params}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setPlans(data.data);
      })
      .finally(() => setLoading(false));
  }, [filters]);

  const sortedPlans = useMemo(() => {
    if (!sortKey) return plans;
    const sorted = [...plans];
    switch (sortKey) {
      case "price_asc":
        sorted.sort((a, b) => a.pricing.cny - b.pricing.cny);
        break;
      case "price_desc":
        sorted.sort((a, b) => b.pricing.cny - a.pricing.cny);
        break;
      case "token_desc":
        sorted.sort(
          (a, b) => (b.limits.tokenAmount ?? 0) - (a.limits.tokenAmount ?? 0)
        );
        break;
      case "context_desc":
        sorted.sort(
          (a, b) =>
            (b.model.contextLength ?? 0) - (a.model.contextLength ?? 0)
        );
        break;
    }
    return sorted;
  }, [plans, sortKey]);

  if (loading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="h-28 animate-pulse rounded-xl border border-border/30 bg-card/20"
            style={{ animationDelay: `${i * 80}ms` }}
          />
        ))}
      </div>
    );
  }

  if (plans.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="rounded-2xl border border-border/50 bg-card/40 p-5">
          <Layers className="h-8 w-8 text-muted-foreground" />
        </div>
        <h3 className="mt-5 text-lg font-semibold">未找到匹配套餐</h3>
        <p className="mt-1.5 text-sm text-muted-foreground">
          请尝试调整筛选条件
        </p>
      </div>
    );
  }

  return (
    <>
      {/* Results header with sort */}
      <div className="mb-5 flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          共{" "}
          <span className="font-mono font-medium text-foreground">
            {plans.length}
          </span>{" "}
          个套餐
        </p>
        <Select
          value={sortKey}
          onChange={(e) => setSortKey(e.target.value as SortKey)}
          className="h-8 w-auto bg-card/50 border-border/70 text-xs"
        >
          <option value="">默认排序</option>
          <option value="price_asc">价格从低到高</option>
          <option value="price_desc">价格从高到低</option>
          <option value="token_desc">Token额度最多</option>
          <option value="context_desc">上下文最长</option>
        </Select>
      </div>

      {/* Plan Cards */}
      <div className="space-y-3">
        {sortedPlans.map((plan) => {
          const compareKey = String(plan.id);
          const isSelected = compareItems.some((i) => i.key === compareKey);
          const isFav = favorites.includes(compareKey);
          const countryStyle =
            COUNTRY_STYLES[plan.vendor.country] ??
            "border-border/70 bg-muted text-muted-foreground";
          const cycleLabel = CYCLE_LABELS[plan.pricing.billingCycle] ?? "";
          const currencySymbol =
            CURRENCY_SYMBOLS[plan.pricing.currency] ?? plan.pricing.currency;

          return (
            <div
              key={plan.id}
              className={cn(
                "group relative rounded-xl border bg-card/40 p-5 backdrop-blur-sm transition-all duration-200",
                "hover:bg-card/70 hover:shadow-lg hover:shadow-primary/5",
                isSelected
                  ? "border-primary/50 bg-card/60 shadow-md shadow-primary/5"
                  : "border-border/50 hover:border-border"
              )}
            >
              <div className="flex items-start justify-between gap-4 sm:gap-6">
                {/* Left: Info */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-3">
                    <span
                      className={cn(
                        "shrink-0 inline-flex h-8 w-8 items-center justify-center rounded-lg border text-[11px] font-bold",
                        countryStyle
                      )}
                    >
                      {plan.vendor.country}
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-base font-semibold leading-snug">
                        {plan.vendor.name} {plan.model.name}
                      </h3>
                      <p className="truncate text-sm text-muted-foreground">
                        {plan.name}
                      </p>
                    </div>
                    {/* Favorite button */}
                    <button
                      onClick={() => toggleFavorite(compareKey)}
                      className={cn(
                        "shrink-0 rounded-md p-1.5 transition-colors",
                        isFav
                          ? "text-rose-400 hover:text-rose-300"
                          : "text-muted-foreground/40 hover:text-muted-foreground"
                      )}
                      aria-label={isFav ? "取消收藏" : "收藏"}
                    >
                      <Heart
                        className={cn("h-4 w-4", isFav && "fill-current")}
                      />
                    </button>
                  </div>

                  {/* Metric badges */}
                  <div className="mt-3 flex flex-wrap gap-2">
                    <MetricBadge
                      label={
                        plan.limits.type === "token"
                          ? "Token"
                          : plan.limits.type === "conversation"
                            ? "对话"
                            : "限额"
                      }
                      value={
                        plan.limits.type === "token"
                          ? `${plan.limits.tokenAmount}万`
                          : plan.limits.type === "conversation"
                            ? `${plan.limits.conversationCount}次/${plan.limits.conversationWindow}h`
                            : "无限制"
                      }
                    />
                    {plan.model.contextLength != null && (
                      <MetricBadge
                        label="上下文"
                        value={
                          plan.model.contextLength >= 10000
                            ? `${plan.model.contextLength / 1000}K`
                            : String(plan.model.contextLength)
                        }
                      />
                    )}
                    {plan.limits.rpm != null && (
                      <MetricBadge
                        label="RPM"
                        value={String(plan.limits.rpm)}
                      />
                    )}
                  </div>

                  {/* Tags */}
                  {(plan.tags.isNewUser || plan.tags.isStudent) && (
                    <div className="mt-2.5 flex gap-1.5">
                      {plan.tags.isNewUser && (
                        <span className="rounded-md border border-primary/20 bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary">
                          新用户专享
                        </span>
                      )}
                      {plan.tags.isStudent && (
                        <span className="rounded-md border border-violet-500/20 bg-violet-500/10 px-2 py-0.5 text-[11px] font-medium text-violet-400">
                          学生优惠
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Right: Price + Actions */}
                <div className="shrink-0 text-right">
                  <div className="font-mono text-2xl font-bold tracking-tight text-primary">
                    {displayCurrency === "original"
                      ? `${currencySymbol}${plan.pricing.original}`
                      : `¥${plan.pricing.cny}`}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    / {cycleLabel}
                  </div>
                  {displayCurrency !== "original" &&
                    plan.pricing.currency !== "CNY" && (
                      <div className="mt-0.5 font-mono text-xs text-muted-foreground">
                        ≈ {currencySymbol}
                        {plan.pricing.original}
                      </div>
                    )}
                  {displayCurrency === "original" &&
                    plan.pricing.currency !== "CNY" && (
                      <div className="mt-0.5 font-mono text-xs text-muted-foreground">
                        ≈ ¥{plan.pricing.cny}
                      </div>
                    )}

                  <div className="mt-3 flex flex-col gap-1.5">
                    <Button
                      variant={isSelected ? "default" : "outline"}
                      size="sm"
                      onClick={() =>
                        toggleCompare({ ...plan, key: compareKey })
                      }
                      disabled={compareItems.length >= 4 && !isSelected}
                      className="text-xs"
                    >
                      {isSelected ? "已选" : "对比"}
                    </Button>
                    {plan.officialUrl && (
                      <Button
                        variant="ghost"
                        size="sm"
                        asChild
                        className="text-xs text-muted-foreground"
                      >
                        <a
                          href={plan.officialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          详情
                          <ArrowUpRight className="ml-1 h-3 w-3" />
                        </a>
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Floating Compare Bar */}
      {compareItems.length > 0 && (
        <div className="fixed bottom-6 left-1/2 z-50 w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2">
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-border/70 bg-card/90 px-4 py-3 shadow-2xl shadow-black/25 backdrop-blur-xl sm:gap-4 sm:px-5">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4 shrink-0 text-primary" />
              <span className="whitespace-nowrap text-sm font-medium">
                已选{" "}
                <span className="font-mono text-primary">
                  {compareItems.length}
                </span>
                /4
              </span>
            </div>

            <div className="hidden items-center gap-1.5 sm:flex">
              {compareItems.map((item) => (
                <span
                  key={item.key}
                  className="inline-flex items-center gap-1 rounded-lg border border-border/50 bg-background/50 px-2 py-1 text-xs"
                >
                  {item.vendor.name}
                  <button
                    onClick={() => toggleCompare(item)}
                    className="ml-0.5 text-muted-foreground hover:text-foreground"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <Button size="sm" asChild>
                <Link href="/compare">开始对比</Link>
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={clearCompare}
                className="text-muted-foreground"
              >
                清空
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function MetricBadge({ label, value }: { label: string; value: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-border/50 bg-background/50 px-2.5 py-1 text-xs">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-mono font-medium text-foreground/90">{value}</span>
    </span>
  );
}
