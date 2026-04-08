"use client";

import { useCompareStore, useExchangeRateStore } from "@/lib/store";
import { Button } from "@/app/components/ui/button";
import { cn } from "@/lib/utils";
import { ArrowLeft, X, Layers } from "lucide-react";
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

interface CompareRow {
  label: string;
  key: string;
  render: (item: (typeof useCompareStore extends () => infer R ? R : never)["compareItems"][number]) => React.ReactNode;
  highlight?: boolean;
}

export default function ComparePage() {
  const { compareItems, removeFromCompare, clearCompare } = useCompareStore();
  const { displayCurrency } = useExchangeRateStore();

  const getCurrencySymbol = (c: string) => CURRENCY_SYMBOLS[c] ?? c;

  if (compareItems.length === 0) {
    return (
      <div className="flex min-h-screen flex-col">
        <header className="sticky top-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-xl">
          <div className="container mx-auto flex h-14 items-center px-4">
            <Link
              href="/"
              className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              返回首页
            </Link>
          </div>
        </header>
        <div className="flex flex-1 flex-col items-center justify-center py-24 text-center">
          <div className="rounded-2xl border border-border/50 bg-card/40 p-5">
            <Layers className="h-8 w-8 text-muted-foreground" />
          </div>
          <h2 className="mt-5 text-xl font-semibold">暂无对比项目</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            请先在首页选择 2-4 个套餐加入对比
          </p>
          <Button asChild className="mt-6">
            <Link href="/">去选择套餐</Link>
          </Button>
        </div>
      </div>
    );
  }

  const rows: CompareRow[] = [
    {
      label: "套餐名称",
      key: "planName",
      render: (item) => (
        <span className="font-medium">{item.name}</span>
      ),
    },
    {
      label: "月费价格",
      key: "price",
      highlight: true,
      render: (item) => {
        const sym = getCurrencySymbol(item.pricing.currency);
        return (
          <div>
            <div className="font-mono text-lg font-bold text-primary">
              {displayCurrency === "original"
                ? `${sym}${item.pricing.original}`
                : `¥${item.pricing.cny}`}
            </div>
            <div className="text-xs text-muted-foreground">
              / {CYCLE_LABELS[item.pricing.billingCycle] ?? ""}
            </div>
            {displayCurrency !== "original" && item.pricing.currency !== "CNY" && (
              <div className="mt-0.5 font-mono text-xs text-muted-foreground">
                ≈ {sym}{item.pricing.original}
              </div>
            )}
            {displayCurrency === "original" && item.pricing.currency !== "CNY" && (
              <div className="mt-0.5 font-mono text-xs text-muted-foreground">
                ≈ ¥{item.pricing.cny}
              </div>
            )}
          </div>
        );
      },
    },
    {
      label: "限额方式",
      key: "limitType",
      highlight: true,
      render: (item) => {
        const map: Record<string, string> = {
          token: "Token额度",
          conversation: "对话次数",
          unlimited: "无限制",
        };
        return <span>{map[item.limits.type] ?? item.limits.type}</span>;
      },
    },
    {
      label: "额度",
      key: "quota",
      highlight: true,
      render: (item) => {
        if (item.limits.type === "token") {
          return <span className="font-mono">{item.limits.tokenAmount}万 Token</span>;
        }
        if (item.limits.type === "conversation") {
          return (
            <span className="font-mono">
              {item.limits.conversationCount}次 / {item.limits.conversationWindow}h
            </span>
          );
        }
        return <span>无限制</span>;
      },
    },
    {
      label: "上下文长度",
      key: "context",
      highlight: true,
      render: (item) => {
        if (!item.model.contextLength) return <span className="text-muted-foreground">—</span>;
        const display =
          item.model.contextLength >= 10000
            ? `${item.model.contextLength / 1000}K`
            : String(item.model.contextLength);
        return <span className="font-mono">{display}</span>;
      },
    },
    {
      label: "RPM 限制",
      key: "rpm",
      render: (item) =>
        item.limits.rpm ? (
          <span className="font-mono">{item.limits.rpm}</span>
        ) : (
          <span className="text-muted-foreground">—</span>
        ),
    },
    {
      label: "并发数",
      key: "concurrent",
      render: (item) =>
        item.limits.concurrent ? (
          <span className="font-mono">{item.limits.concurrent}</span>
        ) : (
          <span className="text-muted-foreground">—</span>
        ),
    },
    {
      label: "新用户优惠",
      key: "newUser",
      render: (item) =>
        item.tags.isNewUser ? (
          <span className="text-primary">有</span>
        ) : (
          <span className="text-muted-foreground">无</span>
        ),
    },
    {
      label: "学生优惠",
      key: "student",
      render: (item) =>
        item.tags.isStudent ? (
          <span className="text-primary">有</span>
        ) : (
          <span className="text-muted-foreground">无</span>
        ),
    },
    {
      label: "厂商地区",
      key: "region",
      render: (item) => {
        const map: Record<string, string> = { CN: "国内", US: "国外", EU: "欧洲" };
        return <span>{map[item.vendor.country] ?? item.vendor.country}</span>;
      },
    },
    {
      label: "官方链接",
      key: "link",
      render: (item) =>
        item.officialUrl ? (
          <a
            href={item.officialUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-primary hover:underline"
          >
            查看官网
          </a>
        ) : (
          <span className="text-muted-foreground">—</span>
        ),
    },
  ];

  /** 判断某行各列值是否存在差异，用于高亮 */
  const hasDiff = (row: CompareRow): boolean => {
    if (!row.highlight || compareItems.length < 2) return false;
    const vals = compareItems.map((item) => {
      const node = row.render(item);
      return JSON.stringify(node);
    });
    return new Set(vals).size > 1;
  };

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
          <div className="text-sm text-muted-foreground">
            已选择{" "}
            <span className="font-mono font-medium text-foreground">
              {compareItems.length}
            </span>{" "}
            个套餐进行对比
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={clearCompare}
            className="text-muted-foreground"
          >
            清空全部
          </Button>
        </div>
      </header>

      {/* Compare Table */}
      <main className="container mx-auto flex-1 px-4 py-8">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            {/* Table Header - Vendor cards */}
            <thead>
              <tr>
                <th className="sticky left-0 z-10 w-36 bg-background p-0" />
                {compareItems.map((item) => (
                  <th
                    key={item.key}
                    className="min-w-[200px] border-b border-border/50 p-4 text-left align-top"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={cn(
                            "shrink-0 inline-flex h-8 w-8 items-center justify-center rounded-lg border text-[11px] font-bold",
                            COUNTRY_STYLES[item.vendor.country] ??
                              "border-border/70 bg-muted text-muted-foreground"
                          )}
                        >
                          {item.vendor.country}
                        </span>
                        <div className="min-w-0">
                          <div className="truncate font-semibold">
                            {item.vendor.name}
                          </div>
                          <div className="truncate text-sm font-normal text-muted-foreground">
                            {item.model.name}
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => removeFromCompare(item.key)}
                        className="shrink-0 rounded-md p-1 text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>

            {/* Table Body - Comparison rows */}
            <tbody>
              {rows.map((row) => {
                const diff = hasDiff(row);
                return (
                  <tr
                    key={row.key}
                    className={cn(
                      "border-b border-border/30 transition-colors",
                      diff && "bg-primary/5"
                    )}
                  >
                    <td className="sticky left-0 z-10 bg-background py-3 pr-4 text-sm font-medium text-muted-foreground whitespace-nowrap">
                      {row.label}
                      {diff && (
                        <span className="ml-1.5 inline-block h-1.5 w-1.5 rounded-full bg-primary" />
                      )}
                    </td>
                    {compareItems.map((item) => (
                      <td key={item.key} className="py-3 px-4 text-sm">
                        {row.render(item)}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/50">
        <div className="container mx-auto px-4 py-6 text-center text-sm text-muted-foreground">
          数据仅供参考，具体价格以各厂商官方页面为准
        </div>
      </footer>
    </div>
  );
}
