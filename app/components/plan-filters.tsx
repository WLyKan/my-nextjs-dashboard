"use client";

import { useFilterStore } from "@/lib/store";
import { Country, LimitType } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/app/components/ui/card";
import { Input } from "@/app/components/ui/input";
import { Select } from "@/app/components/ui/select";
import { Button } from "@/app/components/ui/button";

const COUNTRIES = [
  { value: Country.CHINA, label: "🇨🇳 国内" },
  { value: Country.USA, label: "🇺🇸 美国" },
  { value: Country.EUROPE, label: "🇪🇺 欧洲" },
];

const LIMIT_TYPES = [
  { value: LimitType.TOKEN, label: "Token额度" },
  { value: LimitType.CONVERSATION, label: "对话次数" },
  { value: LimitType.UNLIMITED, label: "无限制" },
];

export function PlanFilters() {
  const { filters, setFilters, resetFilters } = useFilterStore();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">筛选条件</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* 搜索 */}
        <div>
          <label className="text-sm font-medium mb-2 block">搜索</label>
          <Input
            placeholder="厂商或模型名称..."
            value={filters.searchQuery || ""}
            onChange={(e) => setFilters({ searchQuery: e.target.value })}
          />
        </div>

        {/* 厂商地区 */}
        <div>
          <label className="text-sm font-medium mb-2 block">厂商地区</label>
          <Select
            value={filters.countries?.join(",")}
            onChange={(e) =>
              setFilters({ countries: e.target.value.split(",") as Country[] })
            }
          >
            <option value="CN,US">全部</option>
            <option value="CN">仅国内</option>
            <option value="US">仅国外</option>
          </Select>
        </div>

        {/* 限额方式 */}
        <div>
          <label className="text-sm font-medium mb-2 block">限额方式</label>
          <Select
            value={filters.limitTypes?.[0] || ""}
            onChange={(e) =>
              setFilters({ limitTypes: e.target.value ? [e.target.value as LimitType] : undefined })
            }
          >
            <option value="">全部</option>
            {LIMIT_TYPES.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </Select>
        </div>

        {/* 价格范围 */}
        <div>
          <label className="text-sm font-medium mb-2 block">价格区间 (¥/月)</label>
          <div className="flex gap-2">
            <Input
              type="number"
              placeholder="最低"
              value={filters.priceRange?.[0] || ""}
              onChange={(e) =>
                setFilters({
                  priceRange: [
                    parseFloat(e.target.value) || 0,
                    filters.priceRange?.[1] || 1000,
                  ],
                })
              }
            />
            <Input
              type="number"
              placeholder="最高"
              value={filters.priceRange?.[1] || ""}
              onChange={(e) =>
                setFilters({
                  priceRange: [
                    filters.priceRange?.[0] || 0,
                    parseFloat(e.target.value) || 1000,
                  ],
                })
              }
            />
          </div>
        </div>

        {/* 重置按钮 */}
        <Button variant="outline" className="w-full" onClick={resetFilters}>
          重置筛选
        </Button>
      </CardContent>
    </Card>
  );
}
