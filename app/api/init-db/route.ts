import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { vendors, models, plans, exchangeRates } from '@/lib/db/schema';

/**
 * 初始化数据库：插入基础数据
 * POST /api/init-db
 */
export async function POST() {
  try {
    console.log('开始初始化数据库...');

    // 1. 插入厂商数据
    const vendorData = [
      { name: 'OpenAI', nameEn: 'OpenAI', country: 'US', officialUrl: 'https://openai.com', description: '行业标杆，生态成熟' },
      { name: 'Anthropic', nameEn: 'Anthropic', country: 'US', officialUrl: 'https://www.anthropic.com', description: '长文本、安全著称' },
      { name: '阿里云', nameEn: 'Alibaba Cloud', country: 'CN', officialUrl: 'https://www.aliyun.com', description: '通义千问，性价比高' },
      { name: '智谱AI', nameEn: 'Zhipu AI', country: 'CN', officialUrl: 'https://open.bigmodel.cn', description: 'GLM系列，学术背景强' },
      { name: '深度求索', nameEn: 'DeepSeek', country: 'CN', officialUrl: 'https://www.deepseek.com', description: '性价比之王' },
      { name: '百度', nameEn: 'Baidu', country: 'CN', officialUrl: 'https://cloud.baidu.com', description: '文心一言，中文能力强' },
      { name: '腾讯', nameEn: 'Tencent', country: 'CN', officialUrl: 'https://cloud.tencent.com', description: '混元系列，生态整合好' },
      { name: '字节跳动', nameEn: 'ByteDance', country: 'CN', officialUrl: 'https://www.volcengine.com', description: '豆包系列，价格亲民' },
      { name: 'Google', nameEn: 'Google', country: 'US', officialUrl: 'https://ai.google.dev', description: 'Gemini系列，多模态强' },
      { name: 'Mistral AI', nameEn: 'Mistral AI', country: 'EU', officialUrl: 'https://mistral.ai', description: '欧洲代表，开源活跃' },
    ];

    for (const vendor of vendorData) {
      await db.insert(vendors).values(vendor).onConflictDoNothing();
    }
    console.log(`✅ 插入 ${vendorData.length} 个厂商`);

    // 2. 插入初始汇率
    const rateData = [
      { fromCurrency: 'USD', toCurrency: 'CNY', rate: '7.20', source: 'manual' as const },
      { fromCurrency: 'EUR', toCurrency: 'CNY', rate: '7.85', source: 'manual' as const },
      { fromCurrency: 'JPY', toCurrency: 'CNY', rate: '0.048', source: 'manual' as const },
    ];

    for (const rate of rateData) {
      await db.insert(exchangeRates).values(rate).onConflictDoNothing();
    }
    console.log('✅ 插入初始汇率');

    // 3. 插入示例模型数据（从数据库获取刚插入的厂商ID）
    const allVendors = await db.select().from(vendors);
    const vendorMap = new Map(allVendors.map((v) => [v.nameEn, v.id]));

    const modelData = [
      { vendorId: vendorMap.get('OpenAI')!, name: 'GPT-4o', version: '4o', contextLength: 128000, capabilities: { text: true, code: true, vision: true, functionCalling: true } },
      { vendorId: vendorMap.get('OpenAI')!, name: 'GPT-4o mini', version: '4o', contextLength: 128000, capabilities: { text: true, code: true, vision: true, functionCalling: true } },
      { vendorId: vendorMap.get('Anthropic')!, name: 'Claude Sonnet', version: '4.5', contextLength: 200000, capabilities: { text: true, code: true, vision: true, functionCalling: true } },
      { vendorId: vendorMap.get('Anthropic')!, name: 'Claude Haiku', version: '4.5', contextLength: 200000, capabilities: { text: true, code: true, vision: true } },
      { vendorId: vendorMap.get('Alibaba Cloud')!, name: 'Qwen-Turbo', contextLength: 128000, capabilities: { text: true, code: true, vision: true, functionCalling: true } },
      { vendorId: vendorMap.get('Zhipu AI')!, name: 'GLM-4', contextLength: 128000, capabilities: { text: true, code: true, vision: true, functionCalling: true } },
      { vendorId: vendorMap.get('DeepSeek')!, name: 'DeepSeek-V3', contextLength: 64000, capabilities: { text: true, code: true, functionCalling: true } },
    ];

    for (const model of modelData) {
      await db.insert(models).values(model).onConflictDoNothing();
    }
    console.log(`✅ 插入 ${modelData.length} 个模型`);

    return NextResponse.json({
      success: true,
      message: '数据库初始化成功',
      data: {
        vendors: vendorData.length,
        models: modelData.length,
        rates: rateData.length,
      },
    });
  } catch (error) {
    console.error('初始化数据库失败:', error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : '初始化失败' },
      { status: 500 }
    );
  }
}
