import axios from 'axios';
import * as cheerio from 'cheerio';
import { BaseScraper } from './types';
import type { ScraperRawPlan } from '../types';

type OpenAIRawPlanItem = {
  modelName: string;
  priceText: string;
  description?: string;
};

/**
 * OpenAI 爬虫
 * 定价页面: https://openai.com/pricing
 */
export class OpenAIScraper extends BaseScraper {
  vendorName = 'OpenAI';
  pricingUrl = 'https://openai.com/pricing';
  needsBrowser = true; // 页面动态加载

  protected async fetchPage(): Promise<string> {
    // 先尝试直接API请求
    try {
      const response = await axios.get(this.pricingUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        },
        timeout: 10000,
      });
      return response.data;
    } catch {
      // 如果失败，后续可以用 Puppeteer
      console.log('直接请求失败，尝试使用浏览器...');
      throw new Error('需要实现 Puppeteer 爬取');
    }
  }

  protected async parsePricing(html: string): Promise<OpenAIRawPlanItem[]> {
    const $ = cheerio.load(html);
    const plans: OpenAIRawPlanItem[] = [];

    // OpenAI 的定价页面结构可能会变化，这里需要根据实际页面调整
    // 示例数据结构
    $('.pricing-table, .plan-card').each((i, el) => {
      const modelName = $(el).find('h3, .model-name').text().trim();
      const priceText = $(el).find('.price, .cost').text().trim();
      const description = $(el).find('.description').text().trim();

      if (modelName && priceText) {
        plans.push({
          modelName,
          priceText,
          description,
        });
      }
    });

    // 如果页面解析失败，返回示例数据
    if (plans.length === 0) {
      console.log('⚠️ 未解析到数据，返回示例数据');
      return this.getExampleData();
    }

    return plans;
  }

  protected normalizeData(rawData: unknown[]): ScraperRawPlan[] {
    const items = rawData as OpenAIRawPlanItem[];
    return items.map((item) => {
      const { amount, currency } = this.parsePrice(item.priceText);
      const billingCycle = this.parseBillingCycle(item.priceText);

      return {
        vendorName: this.vendorName,
        modelName: item.modelName,
        planName: 'Plus',
        originalPrice: amount,
        currency,
        billingCycle,
        limitType: 'unlimited',
        contextLength: 128000,
        isNewUser: false,
        officialUrl: this.pricingUrl,
      };
    });
  }

  // 示例数据（开发时使用）
  private getExampleData(): OpenAIRawPlanItem[] {
    return [
      {
        modelName: 'GPT-4o',
        priceText: '$20/month',
        description: 'Most capable model',
      },
      {
        modelName: 'GPT-4o mini',
        priceText: '$20/month',
        description: 'Affordable model',
      },
    ];
  }
}
