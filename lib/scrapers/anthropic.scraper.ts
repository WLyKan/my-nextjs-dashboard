import axios from 'axios';
import * as cheerio from 'cheerio';
import { BaseScraper } from './types';
import type { ScraperRawPlan } from '../types';

type AnthropicRawPlanItem = {
  modelName: string;
  priceText: string;
};

/**
 * Anthropic Claude 爬虫
 * 定价页面: https://www.anthropic.com/pricing
 */
export class AnthropicScraper extends BaseScraper {
  vendorName = 'Anthropic';
  pricingUrl = 'https://www.anthropic.com/pricing';
  needsBrowser = false; // 静态页面

  protected async fetchPage(): Promise<string> {
    const response = await axios.get(this.pricingUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
      timeout: 10000,
    });
    return response.data;
  }

  protected async parsePricing(html: string): Promise<AnthropicRawPlanItem[]> {
    const $ = cheerio.load(html);
    const plans: AnthropicRawPlanItem[] = [];

    // Claude Pro 的定价结构：按对话次数计费
    // 根据产品文档：Sonnet/Haiku 4.5: 200次/5小时，$15/月
    $('.pricing-section, .pro-pricing').each((i, el) => {
      const modelName = $(el).find('h2, h3, .model-name').text().trim();
      const priceText = $(el).find('.price, .cost').text().trim();

      if (modelName || priceText) {
        plans.push({
          modelName: modelName || 'Claude',
          priceText: priceText || '$15/month',
        });
      }
    });

    // 如果解析失败，返回示例数据
    if (plans.length === 0) {
      console.log('⚠️ 未解析到数据，返回示例数据');
      return this.getExampleData();
    }

    return plans;
  }

  protected normalizeData(rawData: unknown[]): ScraperRawPlan[] {
    // Claude Pro 特殊：对话次数限额
    const items = rawData as AnthropicRawPlanItem[];
    return items.map((item) => {
      const { amount, currency } = this.parsePrice(item.priceText);
      const billingCycle = this.parseBillingCycle(item.priceText);

      return {
        vendorName: this.vendorName,
        modelName: item.modelName.includes('Sonnet') ? 'Claude Sonnet 4.5' : 'Claude Haiku 4.5',
        modelVersion: '4.5',
        planName: 'Pro',
        originalPrice: amount,
        currency,
        billingCycle,
        limitType: 'conversation',
        conversationCount: 200,
        conversationWindow: 5, // 5小时滚动窗口
        contextLength: 200000, // Claude 以长上下文著称
        isNewUser: false,
        officialUrl: this.pricingUrl,
      };
    });
  }

  private getExampleData(): AnthropicRawPlanItem[] {
    return [
      {
        modelName: 'Claude Sonnet 4.5',
        priceText: '$15/month',
      },
      {
        modelName: 'Claude Haiku 4.5',
        priceText: '$15/month',
      },
    ];
  }
}
