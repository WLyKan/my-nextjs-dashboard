# CLAUDE.md

This file provides guidance to coding agent when working with code in this repository.

## 项目概述

AI模型套餐价格对比平台 - 一站式AI大模型套餐价格对比平台，帮助个人开发者和学生快速找到性价比最高的AI模型方案。

## 技术栈

- **Next.js 15** (App Router) + **React 19** + **TypeScript**
- **Tailwind CSS v4** + **shadcn/ui** (Radix UI)
- **Zustand** - 状态管理，带 localStorage 持久化
- **Drizzle ORM** + **PostgreSQL**
- **Bull Queue** + **Redis** - 爬虫任务调度
- **Puppeteer** + **Cheerio** + **Axios** - 网页爬虫

## 常用命令

```bash
# 开发
pnpm run dev              # 启动开发服务器 (localhost:3000)

# 数据库
pnpm run db:generate      # 生成 Drizzle 迁移文件
pnpm run db:migrate       # 推送数据库 schema
pnpm run db:studio        # 打开 Drizzle Studio GUI

# 爬虫
pnpm run scraper:dev      # 手动执行爬虫测试
pnpm run scraper:schedule # 启动定时爬虫调度

# 构建
pnpm run build            # 生产构建
pnpm run start            # 启动生产服务器
pnpm run lint             # ESLint 检查
```

## 核心架构

### 数据流向

```
Frontend (Zustand Stores) → API Routes → Drizzle ORM → PostgreSQL
                                           ↑
                                   Bull Queue + Redis
                                           ↑
                                Scrapers (Puppeteer/Cheerio)
```

### 目录结构

```
app/
├── api/
│   ├── plans/           # 套餐查询 (支持筛选: billingCycle, countries, limitType, search, minPrice, maxPrice)
│   ├── scrape/          # 爬虫触发 POST /api/scrape, 状态查询 GET /api/scrape?jobId=xxx
│   ├── scrape/logs/     # 爬虫日志 GET /api/scrape/logs
│   ├── exchange-rate/   # 汇率管理 GET/POST
│   └── init-db/         # 数据库初始化 POST
├── components/
│   ├── ui/              # shadcn/ui 基础组件
│   ├── plan-list.tsx    # 套餐列表 (带比较功能)
│   ├── plan-filters.tsx # 筛选侧边栏
│   └── billing-cycle-tabs.tsx
lib/
├── db/
│   ├── schema.ts        # 数据库表定义
│   └── index.ts         # db 连接
├── scrapers/
│   ├── types.ts         # BaseScraper 抽象类
│   ├── *.scraper.ts     # 厂商爬虫实现
│   ├── scheduler.ts     # Bull Queue 设置
│   ├── index.ts         # 导出所有爬虫
│   └── dev.ts           # 手动测试脚本
├── store/index.ts       # Zustand stores (filter, compare, favorite, exchangeRate)
└── types/index.ts       # TypeScript 类型定义
```

### 爬虫架构

所有爬虫继承 `BaseScraper` (`lib/scrapers/types.ts`):

```typescript
abstract class BaseScraper {
  abstract vendorName: string;
  abstract pricingUrl: string;
  abstract needsBrowser: boolean;

  async scrape(): Promise<ScraperRawPlan[]>
  protected abstract fetchPage(): Promise<string>
  protected abstract parsePricing(html: string): Promise<any[]>
  protected abstract normalizeData(rawData: any[]): ScraperRawPlan[]
}
```

流程: `fetchPage()` → `parsePricing()` → `normalizeData()`

### 数据库表

- `vendors` - 厂商信息 (name, nameEn, country, logoUrl, officialUrl)
- `models` - 模型信息 (vendorId, name, version, contextLength, capabilities)
- `plans` - 套餐信息 (modelId, 价格, 限制, 周期等)
- `exchange_rates` - 汇率记录
- `price_history` - 价格变动历史
- `scraper_logs` - 爬虫执行日志

### Zustand Stores

所有 store 使用 `zustand/middleware/persist` 持久化到 localStorage:

1. `useFilterStore` - 套餐筛选条件
2. `useCompareStore` - 最多4个对比项目
3. `useFavoriteStore` - 收藏的套餐
4. `useExchangeRateStore` - 汇率和显示货币

## 环境变量

```env
DATABASE_URL="postgresql://..."
REDIS_URL="redis://..."
NEXT_PUBLIC_APP_URL="http://localhost:3000"
EXCHANGE_RATE_API_KEY=...  # 可选
```

## 添加新爬虫

1. 在 `lib/scrapers/` 创建 `*.scraper.ts`
2. 继承 `BaseScraper`，实现抽象方法
3. 在 `lib/scrapers/index.ts` 导出

## 重要配置

- `next.config.ts` - 配置 `serverExternalPackages: ["puppeteer"]` 用于 Puppeteer 支持
- `drizzle.config.ts` - Drizzle ORM 配置，schema 位于 `./lib/db/schema`
- `tailwind.config.ts` - Tailwind v4，shadcn/ui 主题系统，`darkMode: ["class"]`
- `tsconfig.json` - 路径别名 `@/*` 映射到项目根目录
