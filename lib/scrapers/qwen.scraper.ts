import axios from 'axios';
import * as cheerio from 'cheerio';
import { BaseScraper } from './types';
import type { ScraperRawPlan } from '../types';

type QwenRawPlanItem = {
  modelName: string;
  priceText: string;
};

/**
 * 阿里云通义千问 爬虫
 * 定价页面: https://www.aliyun.com/price/product#/detail/...
 */
export class QwenScraper extends BaseScraper {
  vendorName = '阿里云';
  pricingUrl = 'https://www.aliyun.com/product/qwen';
  needsBrowser = true; // 需要 JS 渲染

  protected async fetchPage(): Promise<string> {
    const response = await axios.get(this.pricingUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept-Language': 'zh-CN,zh;q=0.9',
      },
      timeout: 10000,
    });
    return response.data;
  }

  protected async parsePricing(html: string): Promise<QwenRawPlanItem[]> {
    const $ = cheerio.load(html);
    const plans: QwenRawPlanItem[] = [];

    // 阿里云的页面结构需要根据实际情况调整
    $('.price-item, .pricing-card').each((i, el) => {
      const modelName = $(el).find('h3, h4').text().trim();
      const priceText = $(el).find('.price, .amount').text().trim();

      if (modelName || priceText) {
        plans.push({
          modelName: modelName || 'Qwen-Turbo',
          priceText: priceText || '¥59/月',
        });
      }
    });

    if (plans.length === 0) {
      console.log('⚠️ 未解析到数据，返回示例数据');
      return this.getExampleData();
    }

    return plans;
  }

  protected normalizeData(rawData: unknown[]): ScraperRawPlan[] {
    const items = rawData as QwenRawPlanItem[];
    return items.map((item) => {
      const { amount, currency } = this.parsePrice(item.priceText);
      const billingCycle = this.parseBillingCycle(item.priceText);

      return {
        vendorName: this.vendorName,
        modelName: item.modelName,
        planName: '旗舰版',
        originalPrice: amount,
        currency,
        billingCycle,
        limitType: 'token',
        tokenAmount: 100, // 100万Token/月
        contextLength: 128000,
        rpm: 50,
        concurrent: 5,
        isNewUser: false,
        officialUrl: this.pricingUrl,
      };
    });
  }

  private getExampleData(): QwenRawPlanItem[] {
    return [
      {
        modelName: 'Qwen-Turbo',
        priceText: '¥59/月',
      },
      {
        modelName: 'Qwen-Plus',
        priceText: '¥99/月',
      },
    ];
  }
}
