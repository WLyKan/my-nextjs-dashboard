"use client";

import { useEffect, useState, useMemo } from "react";
import { Input } from "@/app/components/ui/input";
import { Button } from "@/app/components/ui/button";
import { cn } from "@/lib/utils";
import { ArrowLeft, Calculator, TrendingDown } from "lucide-react";
import Link from "next/link";
import type { PlanDisplay } from "@/lib/types";

const COUNTRY_STYLES: Record<string, string> = {
  CN: "border-emerald-500/30 bg-emerald-500/10 text-emerald-400",
  US: "border-sky-500/30 bg-sky-500/10 text-sky-400",
  EU: "border-violet-500/30 bg-violet-500/10 text-violet-400",
};

interface CalcResult {
  plan: PlanDisplay;
  monthlyCost: number;
  unitCost: number;
  isRecommended: boolean;
}

export default function CalculatorPage() {
  const [plans, setPlans] = useState<PlanDisplay[]>([]);
  const [loading, setLoading] = useState(true);
  const [monthlyTokens, setMonthlyTokens] = useState<number>(100);

  useEffect(() => {
    fetch("/api/plans?billingCycle=monthly")
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setPlans(data.data);
      })
      .finally(() => setLoading(false));
  }, []);

  const results = useMemo<CalcResult[]>(() => {
    if (!monthlyTokens || monthlyTokens <= 0) return [];

    const tokenPlans = plans.filter((p) => p.limits.type === "token" && p.limits.tokenAmount);

    const calculated = tokenPlans.map((plan) => {
      const tokenAmount = plan.limits.tokenAmount ?? 0;
      const packagesNeeded = Math.ceil(monthlyTokens / tokenAmount);
      const monthlyCost = packagesNeeded * plan.pricing.cny;
      const unitCost =
        tokenAmount > 0
          ? plan.pricing.cny / tokenAmount
          : Infinity;

      return {
        plan,
        monthlyCost,
        unitCost,
        isRecommended: false,
      };
    });

    calculated.sort((a, b) => a.monthlyCost - b.monthlyCost);

    if (calculated.length > 0) {
      calculated[0].isRecommended = true;
    }

    return calculated;
  }, [plans, monthlyTokens]);

  return (
    <div className="flex min-h-screen flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-xl">
        <div className="container mx-auto flex h-14 items-center justify-between px-4">
          <Link
            href="/"
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            返回首页
          </Link>
          <div className="flex items-center gap-2 text-sm font-medium">
            <Calculator className="h-4 w-4 text-primary" />
            价格计算器
          </div>
          <div className="w-20" />
        </div>
      </header>

      <main className="container mx-auto flex-1 px-4 py-10">
        <div className="mx-auto max-w-3xl">
          {/* Input Section */}
          <div className="animate-fade-up">
            <h1 className="text-3xl font-bold tracking-tight">
              价格计算器
            </h1>
            <p className="mt-2 text-muted-foreground">
              输入预估月 Token 用量，自动计算各厂商费用并推荐最优方案
            </p>

            <div className="mt-8 rounded-xl border border-border/50 bg-card/40 p-6 backdrop-blur-sm">
              <label className="text-sm font-medium text-muted-foreground">
                预估月 Token 用量（万）
              </label>
              <div className="mt-2 flex items-center gap-3">
                <Input
                  type="number"
                  min={1}
                  placeholder="例如：100"
                  value={monthlyTokens || ""}
                  onChange={(e) =>
                    setMonthlyTokens(parseFloat(e.target.value) || 0)
                  }
                  className="h-12 bg-background/50 border-border/70 font-mono text-lg max-w-xs"
                />
                <span className="text-sm text-muted-foreground">万 Token / 月</span>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {[50, 100, 200, 500, 1000].map((v) => (
                  <Button
                    key={v}
                    variant={monthlyTokens === v ? "default" : "outline"}
                    size="sm"
                    onClick={() => setMonthlyTokens(v)}
                    className="text-xs font-mono"
                  >
                    {v}万
                  </Button>
                ))}
              </div>
            </div>
          </div>

          {/* Results */}
          <div className="mt-8 space-y-3 animate-fade-up stagger-1">
            {loading && (
              <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-20 animate-pulse rounded-xl border border-border/30 bg-card/20"
                  />
                ))}
              </div>
            )}

            {!loading && results.length === 0 && monthlyTokens > 0 && (
              <div className="rounded-xl border border-border/50 bg-card/40 p-8 text-center text-muted-foreground">
                暂无 Token 限额类型的套餐数据
              </div>
            )}

            {!loading &&
              results.map((r, idx) => {
                const countryStyle =
                  COUNTRY_STYLES[r.plan.vendor.country] ??
                  "border-border/70 bg-muted text-muted-foreground";

                return (
                  <div
                    key={r.plan.id}
                    className={cn(
                      "relative rounded-xl border p-5 transition-all",
                      r.isRecommended
                        ? "border-primary/50 bg-primary/5 shadow-md shadow-primary/5"
                        : "border-border/50 bg-card/40"
                    )}
                  >
                    {r.isRecommended && (
                      <div className="absolute -top-2.5 right-4 flex items-center gap-1 rounded-full bg-primary px-2.5 py-0.5 text-[11px] font-medium text-primary-foreground">
                        <TrendingDown className="h-3 w-3" />
                        最优方案
                      </div>
                    )}
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-mono text-muted-foreground w-5">
                          {idx + 1}
                        </span>
                        <span
                          className={cn(
                            "shrink-0 inline-flex h-7 w-7 items-center justify-center rounded-md border text-[10px] font-bold",
                            countryStyle
                          )}
                        >
                          {r.plan.vendor.country}
                        </span>
                        <div className="min-w-0">
                          <div className="truncate text-sm font-semibold">
                            {r.plan.vendor.name} {r.plan.model.name}
                          </div>
                          <div className="truncate text-xs text-muted-foreground">
                            {r.plan.name} · {r.plan.limits.tokenAmount}万Token/月
                          </div>
                        </div>
                      </div>
                      <div className="shrink-0 text-right">
                        <div className="font-mono text-xl font-bold text-primary">
                          ¥{r.monthlyCost.toFixed(0)}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          单价 ¥{r.unitCost.toFixed(3)}/万Token
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>

          {/* Notes */}
          {!loading && results.length > 0 && (
            <div className="mt-6 rounded-lg border border-border/30 bg-card/20 px-4 py-3 text-xs text-muted-foreground">
              计算说明：基于各套餐包月价格和 Token 额度估算，超出部分按需额外购买。
              仅显示 Token 限额类型套餐，对话次数类套餐不参与计算。
            </div>
          )}
        </div>
      </main>

      <footer className="border-t border-border/50">
        <div className="container mx-auto px-4 py-6 text-center text-sm text-muted-foreground">
          数据仅供参考，具体价格以各厂商官方页面为准
        </div>
      </footer>
    </div>
  );
}
