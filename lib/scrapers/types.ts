import type { ScraperRawPlan } from '../types';

// 爬虫基类抽象接口
export abstract class BaseScraper {
  abstract vendorName: string;
  abstract pricingUrl: string;
  abstract needsBrowser: boolean;

  // 执行爬取
  async scrape(): Promise<ScraperRawPlan[]> {
    const startTime = Date.now();
    try {
      const html = await this.fetchPage();
      const rawData = await this.parsePricing(html);
      const plans = this.normalizeData(rawData);
      console.log(`✅ ${this.vendorName} 爬取成功: ${plans.length} 个套餐`);
      return plans;
    } catch (error) {
      console.error(`❌ ${this.vendorName} 爬取失败:`, error);
      throw error;
    }
  }

  // 获取页面内容
  protected async fetchPage(): Promise<string> {
    throw new Error('fetchPage must be implemented');
  }

  // 解析价格数据
  protected abstract parsePricing(html: string): Promise<any[]>;

  // 标准化数据格式
  protected abstract normalizeData(rawData: any[]): ScraperRawPlan[];

  // 解析价格字符串 "$20/month" -> { amount: 20, currency: 'USD' }
  protected parsePrice(priceText: string): { amount: number; currency: string } {
    // 匹配 $20, ¥59, €15 等格式
    const match = priceText.match(/[\$¥€£￡](\d+(?:\.\d+)?)/);
    if (match) {
      const amount = parseFloat(match[1]);
      let currency = 'USD';
      if (priceText.includes('¥') || priceText.includes('CNY')) {
        currency = 'CNY';
      } else if (priceText.includes('€')) {
        currency = 'EUR';
      } else if (priceText.includes('£')) {
        currency = 'GBP';
      } else if (priceText.includes('JPY') || priceText.includes('¥')) {
        currency = 'JPY';
      }
      return { amount, currency };
    }
    throw new Error(`无法解析价格: ${priceText}`);
  }

  // 解析计费周期
  protected parseBillingCycle(text: string): 'monthly' | 'quarterly' | 'yearly' {
    const lower = text.toLowerCase();
    if (lower.includes('month') || lower.includes('月')) {
      return 'monthly';
    } else if (lower.includes('quarter') || lower.includes('季')) {
      return 'quarterly';
    } else if (lower.includes('year') || lower.includes('年') || lower.includes('annual')) {
      return 'yearly';
    }
    return 'monthly'; // 默认月付
  }
}
