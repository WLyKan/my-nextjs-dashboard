"use client";

import { useExchangeRateStore } from "@/lib/store";
import { Button } from "@/app/components/ui/button";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/app/components/ui/dialog";
import { cn } from "@/lib/utils";
import { RefreshCw } from "lucide-react";
import { useEffect } from "react";

const RATE_ROWS = [
  { label: "USD → CNY", key: "USD_TO_CNY", precision: 4 },
  { label: "EUR → CNY", key: "EUR_TO_CNY", precision: 4 },
  { label: "JPY → CNY", key: "JPY_TO_CNY", precision: 6 },
] as const;

const DISPLAY_MODES = [
  { value: "CNY" as const, label: "统一显示为人民币" },
  { value: "both" as const, label: "原币种 + 人民币换算" },
  { value: "original" as const, label: "仅显示原币种" },
];

export function ExchangeRateDisplay() {
  const { rates, lastUpdated, displayCurrency, setRates, setDisplayCurrency } =
    useExchangeRateStore();

  useEffect(() => {
    fetch("/api/exchange-rate")
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setRates(data.data);
      })
      .catch(console.error);
  }, [setRates]);

  const handleRefresh = async () => {
    const res = await fetch("/api/exchange-rate");
    const data = await res.json();
    if (data.success) setRates(data.data);
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <button className="flex items-center gap-2 rounded-lg border border-border/50 bg-card/50 px-3 py-1.5 text-sm backdrop-blur transition-colors hover:bg-card/80">
          <span className="text-muted-foreground">USD/CNY</span>
          <span className="font-mono font-medium">
            {rates.USD_TO_CNY?.toFixed(2)}
          </span>
        </button>
      </DialogTrigger>

      <DialogContent className="border-border/70 bg-card/95 backdrop-blur-xl">
        <DialogHeader>
          <DialogTitle>汇率设置</DialogTitle>
        </DialogHeader>

        <div className="space-y-5 pt-2">
          {/* Rates */}
          <div>
            <div className="mb-2 text-xs text-muted-foreground">
              当前汇率（更新于{" "}
              {lastUpdated
                ? new Date(lastUpdated).toLocaleString("zh-CN")
                : "未知"}
              ）
            </div>
            <div className="space-y-2">
              {RATE_ROWS.map((row) => (
                <div
                  key={row.key}
                  className="flex items-center justify-between rounded-lg border border-border/50 bg-background/50 px-4 py-2.5"
                >
                  <span className="text-sm text-muted-foreground">
                    {row.label}
                  </span>
                  <span className="font-mono text-sm font-medium">
                    {(rates[row.key] as number)?.toFixed(row.precision)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Display Settings */}
          <div>
            <div className="mb-2 text-xs font-medium text-muted-foreground">
              显示设置
            </div>
            <div className="space-y-1.5">
              {DISPLAY_MODES.map((mode) => (
                <button
                  key={mode.value}
                  onClick={() => setDisplayCurrency(mode.value)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-lg border px-4 py-2.5 text-left text-sm transition-colors",
                    displayCurrency === mode.value
                      ? "border-primary/50 bg-primary/10 text-foreground"
                      : "border-border/50 bg-background/50 text-muted-foreground hover:border-border hover:text-foreground"
                  )}
                >
                  <span
                    className={cn(
                      "flex h-4 w-4 shrink-0 items-center justify-center rounded-full border",
                      displayCurrency === mode.value
                        ? "border-primary bg-primary"
                        : "border-muted-foreground/40"
                    )}
                  >
                    {displayCurrency === mode.value && (
                      <span className="h-1.5 w-1.5 rounded-full bg-primary-foreground" />
                    )}
                  </span>
                  {mode.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button onClick={handleRefresh} className="w-full sm:w-auto">
            <RefreshCw className="mr-2 h-4 w-4" />
            刷新汇率
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
