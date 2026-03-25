import { pgTable, serial, text, decimal, integer, jsonb, timestamp, boolean, index } from 'drizzle-orm/pg-core';

// 厂商表
export const vendors = pgTable('vendors', {
  id: serial('id').primaryKey(),
  name: text('name').notNull().unique(),
  nameEn: text('name_en').notNull(),
  country: text('country').notNull(), // 'CN' | 'US' | 'EU'
  logoUrl: text('logo_url'),
  officialUrl: text('official_url').notNull(),
  description: text('description'),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
}, (table) => ({
  countryIdx: index('vendors_country_idx').on(table.country),
  isActiveIdx: index('vendors_is_active_idx').on(table.isActive),
}));

// 模型表
export const models = pgTable('models', {
  id: serial('id').primaryKey(),
  vendorId: integer('vendor_id').notNull().references(() => vendors.id),
  name: text('name').notNull(),
  version: text('version'), // e.g., '4.5', '4o'
  contextLength: integer('context_length'), // 上下文长度（tokens）
  capabilities: jsonb('capabilities'), // { text: true, code: true, vision: true, functionCalling: true }
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
}, (table) => ({
  vendorIdIdx: index('models_vendor_id_idx').on(table.vendorId),
}));

// 套餐表
export const plans = pgTable('plans', {
  id: serial('id').primaryKey(),
  modelId: integer('model_id').notNull().references(() => models.id),
  name: text('name').notNull(), // e.g., 'Pro', 'Plus', 'Standard'
  description: text('description'),

  // 定价信息
  originalPrice: decimal('original_price', { precision: 10, scale: 2 }).notNull(), // 原币种价格
  currency: text('currency').notNull(), // 'USD', 'CNY', 'EUR'
  priceInCNY: decimal('price_in_cny', { precision: 10, scale: 2 }), // 人民币价格
  billingCycle: text('billing_cycle').notNull(), // 'monthly', 'quarterly', 'yearly'

  // 限额信息
  limitType: text('limit_type').notNull(), // 'token' | 'conversation' | 'unlimited'
  tokenAmount: integer('token_amount'), // Token额度（万）
  conversationCount: integer('conversation_count'), // 对话次数
  conversationWindow: integer('conversation_window'), // 对话窗口（小时）
  rpm: integer('rpm'), // 每分钟请求限制
  concurrent: integer('concurrent'), // 并发数

  // 其他信息
  isNewUser: boolean('is_new_user').notNull().default(false), // 是否新用户专享
  isStudent: boolean('is_student').notNull().default(false), // 是否学生专享
  popularOrder: integer('popular_order'), // 热门排序

  officialUrl: text('official_url'),
  isActive: boolean('is_active').notNull().default(true),
  lastScrapedAt: timestamp('last_scraped_at'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
}, (table) => ({
  modelIdIdx: index('plans_model_id_idx').on(table.modelId),
  billingCycleIdx: index('plans_billing_cycle_idx').on(table.billingCycle),
  limitTypeIdx: index('plans_limit_type_idx').on(table.limitType),
  isActiveIdx: index('plans_is_active_idx').on(table.isActive),
}));

// 汇率表
export const exchangeRates = pgTable('exchange_rates', {
  id: serial('id').primaryKey(),
  fromCurrency: text('from_currency').notNull(), // 'USD', 'EUR', 'JPY'
  toCurrency: text('to_currency').notNull().default('CNY'),
  rate: decimal('rate', { precision: 10, scale: 4 }).notNull(),
  source: text('source').notNull(), // 'manual' | 'api'
  createdAt: timestamp('created_at').notNull().defaultNow(),
}, (table) => ({
  currencyPairIdx: index('exchange_rates_currency_pair_idx').on(table.fromCurrency, table.toCurrency),
}));

// 价格变动历史表
export const priceHistory = pgTable('price_history', {
  id: serial('id').primaryKey(),
  planId: integer('plan_id').notNull().references(() => plans.id),
  oldPrice: decimal('old_price', { precision: 10, scale: 2 }),
  newPrice: decimal('new_price', { precision: 10, scale: 2 }),
  changePercent: decimal('change_percent', { precision: 5, scale: 2 }),
  detectedAt: timestamp('detected_at').notNull().defaultNow(),
}, (table) => ({
  planIdIdx: index('price_history_plan_id_idx').on(table.planId),
  detectedAtIdx: index('price_history_detected_at_idx').on(table.detectedAt),
}));

// 爬虫日志表
export const scraperLogs = pgTable('scraper_logs', {
  id: serial('id').primaryKey(),
  vendorName: text('vendor_name').notNull(),
  status: text('status').notNull(), // 'success' | 'failure' | 'partial'
  plansFound: integer('plans_found').notNull().default(0),
  plansUpdated: integer('plans_updated').notNull().default(0),
  errorMessage: text('error_message'),
  duration: integer('duration'), // 执行时长（秒）
  startedAt: timestamp('started_at').notNull().defaultNow(),
  finishedAt: timestamp('finished_at'),
}, (table) => ({
  vendorNameIdx: index('scraper_logs_vendor_name_idx').on(table.vendorName),
  statusIdx: index('scraper_logs_status_idx').on(table.status),
  startedAtIdx: index('scraper_logs_started_at_idx').on(table.startedAt),
}));

// 类型导出
export type Vendor = typeof vendors.$inferSelect;
export type NewVendor = typeof vendors.$inferInsert;
export type Model = typeof models.$inferSelect;
export type NewModel = typeof models.$inferInsert;
export type Plan = typeof plans.$inferSelect;
export type NewPlan = typeof plans.$inferInsert;
export type ExchangeRate = typeof exchangeRates.$inferSelect;
export type NewExchangeRate = typeof exchangeRates.$inferInsert;
export type PriceHistory = typeof priceHistory.$inferSelect;
export type NewPriceHistory = typeof priceHistory.$inferInsert;
export type ScraperLog = typeof scraperLogs.$inferSelect;
export type NewScraperLog = typeof scraperLogs.$inferInsert;
