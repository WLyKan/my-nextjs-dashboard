import Queue from 'bull';
import Redis from 'ioredis';
import { scrapers } from './index';
import { db } from '../db';
import { scraperLogs, type NewScraperLog } from '../db/schema';

const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');

// 创建爬虫任务队列
export const scrapeQueue = new Queue('price-scraping', {
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379'),
  },
});

// 爬虫执行函数
async function runScraper(scraper: any) {
  const startTime = Date.now();
  const log: NewScraperLog = {
    vendorName: scraper.vendorName,
    status: 'success',
    plansFound: 0,
    plansUpdated: 0,
    duration: 0,
  };

  try {
    console.log(`🔍 开始爬取 ${scraper.vendorName}...`);
    const plans = await scraper.scrape();

    log.plansFound = plans.length;

    // TODO: 保存到数据库
    // for (const plan of plans) {
    //   await savePlanToDB(plan);
    //   log.plansUpdated++;
    // }

    log.status = 'success';
    console.log(`✅ ${scraper.vendorName} 完成: ${plans.length} 个套餐`);
  } catch (error) {
    log.status = 'failure';
    log.errorMessage = error instanceof Error ? error.message : String(error);
    console.error(`❌ ${scraper.vendorName} 失败:`, error);
  } finally {
    log.duration = Math.floor((Date.now() - startTime) / 1000);
    log.finishedAt = new Date();

    // 记录日志
    await db.insert(scraperLogs).values(log);
  }
}

// 任务处理器
scrapeQueue.process('scrape-all', async (job) => {
  console.log('📋 开始执行全部爬虫任务...');
  const results = [];

  for (const scraper of scrapers) {
    const result = await runScraper(scraper);
    results.push(result);
  }

  console.log('🎉 全部爬虫任务完成');
  return results;
});

scrapeQueue.process('scrape-vendor', async (job) => {
  const { vendorName } = job.data;
  const scraper = scrapers.find((s) => s.vendorName === vendorName);

  if (!scraper) {
    throw new Error(`未找到厂商爬虫: ${vendorName}`);
  }

  return await runScraper(scraper);
});

// 添加定时任务（每日凌晨2点执行）
export function setupScheduledJobs() {
  scrapeQueue.add('scrape-all', {}, {
    repeat: { pattern: '0 2 * * *' }, // cron 表达式
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 60000,
    },
  });

  console.log('✅ 定时任务已设置: 每日 02:00 执行');
}

// 手动触发全部爬取
export async function triggerAllScrapers() {
  const job = await scrapeQueue.add('scrape-all', {}, {
    attempts: 2,
  });
  return job;
}

// 手动触发单个厂商爬取
export async function triggerVendorScraper(vendorName: string) {
  const job = await scrapeQueue.add('scrape-vendor', { vendorName }, {
    attempts: 2,
  });
  return job;
}
