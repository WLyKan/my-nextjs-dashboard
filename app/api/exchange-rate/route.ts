import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { exchangeRates } from '@/lib/db/schema';
import { desc } from 'drizzle-orm';

/**
 * 获取最新汇率
 * GET /api/exchange-rate
 */
export async function GET() {
  try {
    // 获取所有最新汇率
    const rates = await db
      .select()
      .from(exchangeRates)
      .orderBy(desc(exchangeRates.createdAt))
      .limit(10);

    // 按币种分组，只保留最新的
    const latestRates: Record<string, { rate: number; updatedAt: string }> = {};
    const seen = new Set<string>();

    for (const rate of rates) {
      const key = `${rate.fromCurrency}_TO_${rate.toCurrency}`;
      if (!seen.has(key)) {
        latestRates[key] = {
          rate: parseFloat(rate.rate),
          updatedAt: rate.createdAt.toISOString(),
        };
        seen.add(key);
      }
    }

    return NextResponse.json({
      success: true,
      data: latestRates,
    });
  } catch (error) {
    console.error('获取汇率失败:', error);
    return NextResponse.json(
      { success: false, error: '获取汇率失败' },
      { status: 500 }
    );
  }
}

/**
 * 更新汇率（管理员功能）
 * POST /api/exchange-rate
 * Body: { fromCurrency: string, toCurrency: string, rate: number }
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { fromCurrency, toCurrency, rate } = body;

    if (!fromCurrency || !toCurrency || !rate) {
      return NextResponse.json(
        { success: false, error: '缺少必要参数' },
        { status: 400 }
      );
    }

    await db.insert(exchangeRates).values({
      fromCurrency,
      toCurrency: toCurrency || 'CNY',
      rate: rate.toString(),
      source: 'manual',
    });

    return NextResponse.json({
      success: true,
      message: '汇率更新成功',
    });
  } catch (error) {
    console.error('更新汇率失败:', error);
    return NextResponse.json(
      { success: false, error: '更新汇率失败' },
      { status: 500 }
    );
  }
}
