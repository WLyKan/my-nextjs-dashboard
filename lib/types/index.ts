// 套餐类型枚举
export enum BillingCycle {
  MONTHLY = 'monthly',
  QUARTERLY = 'quarterly',
  YEARLY = 'yearly',
}

export enum LimitType {
  TOKEN = 'token',
  CONVERSATION = 'conversation',
  UNLIMITED = 'unlimited',
}

export enum Country {
  CHINA = 'CN',
  USA = 'US',
  EUROPE = 'EU',
}

// 前端展示用的套餐数据结构
export interface PlanDisplay {
  id: number;
  vendor: {
    id: number;
    name: string;
    nameEn: string;
    country: Country;
    logoUrl?: string;
  };
  model: {
    id: number;
    name: string;
    version?: string;
    contextLength?: number;
  };
  name: string;
  description?: string;
  pricing: {
    original: number;
    currency: string;
    cny: number;
    displayFormat: string;
    billingCycle: BillingCycle;
  };
  limits: {
    type: LimitType;
    tokenAmount?: number; // 万Token
    conversationCount?: number;
    conversationWindow?: number; // 小时
    rpm?: number;
    concurrent?: number;
  };
  tags: {
    isNewUser: boolean;
    isStudent: boolean;
  };
  officialUrl?: string;
}

// 筛选条件
export interface FilterOptions {
  billingCycle?: BillingCycle;
  countries?: Country[];
  priceRange?: [number, number];
  limitTypes?: LimitType[];
  isNewUser?: boolean;
  isStudent?: boolean;
  searchQuery?: string;
  minContextLength?: number;
}

// 对比数据
export interface CompareItem extends PlanDisplay {
  key: string; // 唯一标识用于对比
}

// 汇率信息
export interface ExchangeRateData {
  [key: string]: {
    rate: number;
    updatedAt: Date;
  };
}

// 爬虫原始数据结构
export interface ScraperRawPlan {
  vendorName: string;
  modelName: string;
  modelVersion?: string;
  planName: string;
  originalPrice: number;
  currency: string;
  billingCycle: BillingCycle;
  limitType: LimitType;
  tokenAmount?: number;
  conversationCount?: number;
  conversationWindow?: number;
  contextLength?: number;
  rpm?: number;
  concurrent?: number;
  isNewUser?: boolean;
  isStudent?: boolean;
  officialUrl?: string;
}

// 价格变动
export interface PriceChange {
  planId: number;
  vendor: string;
  model: string;
  planName: string;
  type: 'price_increase' | 'price_decrease' | 'new_plan' | 'plan_discontinued';
  oldPrice?: number;
  newPrice?: number;
  changePercent?: number;
}
