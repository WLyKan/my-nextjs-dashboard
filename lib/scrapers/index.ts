import { OpenAIScraper } from './openai.scraper';
import { AnthropicScraper } from './anthropic.scraper';
import { QwenScraper } from './qwen.scraper';

// 导出所有爬虫实例
export const scrapers = [
  new OpenAIScraper(),
  new AnthropicScraper(),
  new QwenScraper(),
  // 后续添加更多爬虫：
  // new DeepSeekScraper(),
  // new ZhipuScraper(),
  // new BaiduScraper(),
  // new TencentScraper(),
  // new ByteDanceScraper(),
];

export * from './types';
export * from './openai.scraper';
export * from './anthropic.scraper';
export * from './qwen.scraper';
