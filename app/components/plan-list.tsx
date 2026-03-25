"use client";

import { useEffect, useState } from "react";
import { useFilterStore, useCompareStore } from "@/lib/store";
import { Card, CardContent } from "@/app/components/ui/card";
import { Button } from "@/app/components/ui/button";
import { useExchangeRateStore } from "@/lib/store";
import { PlanDisplay } from "@/lib/types";

export function PlanList() {
  const { filters } = useFilterStore();
  const { compareItems, toggleCompare } = useCompareStore();
  const { rates, displayCurrency } = useExchangeRateStore();
  const [plans, setPlans] = useState<PlanDisplay[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (filters.billingCycle) params.set("billingCycle", filters.billingCycle);
    if (filters.countries?.length) params.set("countries", filters.countries.join(","));
    if (filters.limitType) params.set("limitType", filters.limitType);
    if (filters.searchQuery) params.set("search", filters.searchQuery);
    if (filters.priceRange) {
      params.set("minPrice", filters.priceRange[0].toString());
      params.set("maxPrice", filters.priceRange[1].toString());
    }

    fetch(`/api/plans?${params}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setPlans(data.data);
        }
      })
      .finally(() => setLoading(false));
  }, [filters]);

  if (loading) {
    return <div className="text-center py-12">加载中...</div>;
  }

  if (plans.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-muted-foreground">
          未找到符合条件的套餐，请调整筛选条件
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* 对比提示 */}
      {compareItems.length > 0 && (
        <Card className="bg-primary/10">
          <CardContent className="py-4 flex items-center justify-between">
            <span>
              已选择 <strong>{compareItems.length}</strong> 个套餐进行对比
            </span>
            <Button size="sm" onClick={() => (window.location.href = "/compare")}>
              去对比
            </Button>
          </CardContent>
        </Card>
      )}

      {/* 套餐列表 */}
      <div className="grid gap-4">
        {plans.map((plan) => {
          const isSelected = compareItems.some((i) => i.key === plan.key);
          return (
            <Card key={plan.key} className={isSelected ? "ring-2 ring-primary" : ""}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    {/* 厂商和模型 */}
                    <div className="flex items-center gap-3 mb-3">
                      <span className="text-2xl">
                        {plan.vendor.country === "CN"
                          ? "🇨🇳"
                          : plan.vendor.country === "US"
                          ? "🇺🇸"
                          : "🇪🇺"}
                      </span>
                      <div>
                        <h3 className="font-semibold text-lg">
                          {plan.vendor.name} {plan.model.name}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          {plan.name}
                        </p>
                      </div>
                    </div>

                    {/* 价格 */}
                    <div className="mb-3">
                      <span className="text-2xl font-bold text-primary">
                        {displayCurrency === "CNY"
                          ? `¥${plan.pricing.cny}`
                          : `${plan.pricing.currency === "USD" ? "$" : "€"}${plan.pricing.original}`}
                      </span>
                      <span className="text-muted-foreground ml-2">
                        /{plan.pricing.billingCycle === "monthly" ? "月" : plan.pricing.billingCycle === "quarterly" ? "季" : "年"}
                      </span>
                      {displayCurrency === "CNY" && plan.pricing.currency !== "CNY" && (
                        <span className="text-sm text-muted-foreground ml-2">
                          (≈{plan.pricing.currency === "USD" ? "$" : "€"}{plan.pricing.original})
                        </span>
                      )}
                    </div>

                    {/* 限额信息 */}
                    <div className="flex flex-wrap gap-4 text-sm text-muted-foreground mb-3">
                      <span>
                        {plan.limits.type === "token" && `📊 ${plan.limits.tokenAmount}万Token`}
                        {plan.limits.type === "conversation" && `💬 ${plan.limits.conversationCount}次/${plan.limits.conversationWindow}小时`}
                        {plan.limits.type === "unlimited" && "♾️ 无限制"}
                      </span>
                      {plan.model.contextLength && (
                        <span>🧵 {plan.model.contextLength >= 10000 ? `${plan.model.contextLength / 1000}K` : plan.model.contextLength}</span>
                      )}
                    </div>

                    {/* 特殊标签 */}
                    <div className="flex gap-2">
                      {plan.tags.isNewUser && (
                        <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">
                          新用户专享
                        </span>
                      )}
                      {plan.tags.isStudent && (
                        <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">
                          学生优惠
                        </span>
                      )}
                    </div>
                  </div>

                  {/* 操作按钮 */}
                  <div className="flex gap-2">
                    <Button
                      variant={isSelected ? "default" : "outline"}
                      size="sm"
                      onClick={() => toggleCompare(plan)}
                      disabled={compareItems.length >= 4 && !isSelected}
                    >
                      {isSelected ? "已选" : "对比+"}
                    </Button>
                    {plan.officialUrl && (
                      <Button variant="ghost" size="sm" asChild>
                        <a href={plan.officialUrl} target="_blank" rel="noopener noreferrer">
                          详情
                        </a>
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* 统计 */}
      <div className="text-center text-sm text-muted-foreground">
        共 {plans.length} 个套餐
      </div>
    </div>
  );
}
