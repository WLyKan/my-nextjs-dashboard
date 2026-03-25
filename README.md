# AI模型套餐价格对比平台

一站式AI大模型套餐价格对比平台，帮助个人开发者和学生快速找到性价比最高的AI模型方案。

## 技术栈

### 前端
- **Next.js 15** - React 框架
- **TypeScript** - 类型安全
- **Tailwind CSS** - 样式框架
- **Zustand** - 状态管理

### 后端
- **Next.js API Routes** - API 路由
- **Drizzle ORM** - 数据库 ORM
- **PostgreSQL** - 数据库
- **Bull** - 任务队列（爬虫调度）

### 爬虫系统
- **Puppeteer** - 浏览器自动化
- **Cheerio** - HTML 解析
- **Axios** - HTTP 请求

## 项目结构

```
ai-pricing/
├── app/                      # Next.js App Router
│   ├── api/                  # API 路由
│   │   ├── plans/           # 套餐查询
│   │   ├── scrape/          # 爬虫控制
│   │   ├── exchange-rate/   # 汇率管理
│   │   └── init-db/         # 数据库初始化
│   ├── components/          # React 组件
│   │   └── ui/              # UI 基础组件
│   ├── page.tsx             # 首页
│   └── layout.tsx           # 根布局
├── lib/
│   ├── db/                  # 数据库
│   │   ├── schema.ts        # 数据库表定义
│   │   └── index.ts         # 数据库连接
│   ├── scrapers/            # 爬虫系统
│   │   ├── types.ts         # 爬虫基类
│   │   ├── *.scraper.ts     # 各厂商爬虫
│   │   ├── scheduler.ts     # 任务调度
│   │   └── dev.ts           # 开发调试脚本
│   ├── store/               # Zustand 状态管理
│   ├── types/               # TypeScript 类型定义
│   └── utils.ts             # 工具函数
├── drizzle.config.ts        # Drizzle 配置
├── tailwind.config.ts       # Tailwind 配置
└── tsconfig.json            # TypeScript 配置
```

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

复制 `.env.example` 为 `.env`：

```bash
cp .env.example .env
```

编辑 `.env` 文件：

```env
# Database
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/ai_pricing"

# Redis (for Bull Queue)
REDIS_URL="redis://localhost:6379"

# App
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

### 3. 启动数据库

#### 使用 Docker（推荐）

```bash
docker run -d \
  --name ai-pricing-postgres \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=ai_pricing \
  -p 5432:5432 \
  postgres:16

docker run -d \
  --name ai-pricing-redis \
  -p 6379:6379 \
  redis:alpine
```

#### 或本地安装 PostgreSQL 和 Redis

确保 PostgreSQL 和 Redis 服务正在运行。

### 4. 初始化数据库

```bash
# 生成并执行迁移
npm run db:generate
npm run db:migrate

# 插入初始数据
npm run dev  # 启动开发服务器后
curl -X POST http://localhost:3000/api/init-db
```

### 5. 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:3000

## 开发命令

```bash
# 开发服务器
npm run dev

# 构建生产版本
npm run build

# 启动生产服务器
npm run start

# 数据库相关
npm run db:generate    # 生成迁移文件
npm run db:migrate     # 执行迁移
npm run db:studio      # 打开 Drizzle Studio

# 爬虫相关
npm run scraper:dev    # 手动执行爬虫（开发调试）
npm run scraper:schedule  # 启动定时调度
```

## API 接口

### 套餐查询
```
GET /api/plans
Query: billingCycle, countries, limitType, search, minPrice, maxPrice
```

### 爬虫控制
```
POST /api/scrape
Body: { vendor?: string }  # 不传则爬取全部
GET /api/scrape?jobId=xxx  # 查询任务状态
```

### 爬虫日志
```
GET /api/scrape/logs
Query: vendor, limit, status
```

### 汇率管理
```
GET /api/exchange-rate    # 获取最新汇率
POST /api/exchange-rate   # 更新汇率（管理员）
```

## 数据库表结构

- `vendors` - 厂商信息
- `models` - 模型信息
- `plans` - 套餐信息
- `exchange_rates` - 汇率记录
- `price_history` - 价格变动历史
- `scraper_logs` - 爬虫执行日志

## 扩展爬虫

在 `lib/scrapers/` 目录下创建新的爬虫文件，继承 `BaseScraper` 类：

```typescript
import { BaseScraper } from './types';
import type { ScraperRawPlan } from '../types';

export class NewVendorScraper extends BaseScraper {
  vendorName = '新厂商';
  pricingUrl = 'https://example.com/pricing';
  needsBrowser = false; // 是否需要浏览器

  protected async fetchPage(): Promise<string> {
    // 实现页面获取逻辑
  }

  protected async parsePricing(html: string): Promise<any[]> {
    // 实现数据解析逻辑
  }

  protected normalizeData(rawData: any[]): ScraperRawPlan[] {
    // 实现数据标准化逻辑
  }
}
```

然后在 `lib/scrapers/index.ts` 中导出。

## MVP 功能清单

### Phase 1：核心功能
- [x] 厂商套餐数据库搭建
- [x] 套餐列表展示页面
- [x] 基础筛选器（价格、地区）
- [ ] 2-3个套餐对比功能

### Phase 2：增强功能
- [ ] 价格计算器
- [ ] 高级筛选（Token量、场景）
- [ ] 收藏功能
- [ ] 响应式设计适配移动端

### Phase 3：完善功能
- [ ] 用户评价系统
- [ ] 价格变动提醒
- [ ] 分享功能
- [ ] SEO优化

## License

MIT
