#!/usr/bin/env tsx
/**
 * 开发环境手动执行爬虫
 * 用法: npm run scraper:dev
 */

import { scrapers } from './index';

async function main() {
  console.log('🚀 开始执行爬虫...\n');

  const allResults = [];

  for (const scraper of scrapers) {
    try {
      console.log(`\n📌 爬取厂商: ${scraper.vendorName}`);
      console.log(`🔗 URL: ${scraper.pricingUrl}`);

      const plans = await scraper.scrape();
      allResults.push(...plans);

      console.log(`📦 获取到 ${plans.length} 个套餐:`);
      plans.forEach((plan, index) => {
        console.log(`   ${index + 1}. ${plan.modelName} - ${plan.planName}`);
        console.log(`      价格: ${plan.originalPrice} ${plan.currency}/${plan.billingCycle}`);
        console.log(`      限额: ${plan.limitType}`);
        if (plan.tokenAmount) console.log(`      Token: ${plan.tokenAmount}万`);
        if (plan.conversationCount) console.log(`      对话: ${plan.conversationCount}次/${plan.conversationWindow}小时`);
      });
    } catch (error) {
      console.error(`❌ ${scraper.vendorName} 爬取失败:`, error);
    }
  }

  console.log(`\n✅ 全部完成! 共获取 ${allResults.length} 个套餐数据`);
}

main().catch(console.error);
