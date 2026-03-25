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
import { RefreshCw } from "lucide-react";
import { useEffect } from "react";

export function ExchangeRateDisplay() {
  const { rates, lastUpdated, displayCurrency, setRates, setDisplayCurrency } =
    useExchangeRateStore();

  useEffect(() => {
    // 获取最新汇率
    fetch("/api/exchange-rate")
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setRates(data.data);
        }
      })
      .catch(console.error);
  }, [setRates]);

  const handleRefresh = async () => {
    const res = await fetch("/api/exchange-rate");
    const data = await res.json();
    if (data.success) {
      setRates(data.data);
    }
  };

  return (
    <Dialog>
      <div className="flex items-center gap-4">
        <div className="text-right">
          <div className="text-sm text-muted-foreground">汇率</div>
          <div className="font-medium">
            1 USD ≈ {rates.USD_TO_CNY?.toFixed(2)} CNY
          </div>
        </div>
        <DialogTrigger asChild>
          <Button variant="outline" size="icon">
            <RefreshCw className="h-4 w-4" />
          </Button>
        </DialogTrigger>
      </div>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>汇率设置</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="text-sm text-muted-foreground">
            更新时间: {lastUpdated ? new Date(lastUpdated).toLocaleString() : "未知"}
          </div>
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span>1 USD</span>
              <span>= {rates.USD_TO_CNY?.toFixed(2)} CNY</span>
            </div>
            <div className="flex justify-between items-center">
              <span>1 EUR</span>
              <span>= {rates.EUR_TO_CNY?.toFixed(2)} CNY</span>
            </div>
            <div className="flex justify-between items-center">
              <span>1 JPY</span>
              <span>= {rates.JPY_TO_CNY?.toFixed(4)} CNY</span>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button onClick={handleRefresh}>刷新汇率</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
