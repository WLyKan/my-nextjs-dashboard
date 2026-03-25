import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { scraperLogs } from '@/lib/db/schema';
import { desc, eq } from 'drizzle-orm';

/**
 * 获取爬虫日志
 * GET /api/scrape/logs?vendor=OpenAI&limit=20
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const vendor = searchParams.get('vendor');
    const limit = parseInt(searchParams.get('limit') || '50');
    const status = searchParams.get('status');

    const conditions = [];

    if (vendor) {
      conditions.push(eq(scraperLogs.vendorName, vendor));
    }

    if (status) {
      conditions.push(eq(scraperLogs.status, status));
    }

    const logs = await db
      .select()
      .from(scraperLogs)
      .where(conditions.length > 0 ? conditions : undefined)
      .orderBy(desc(scraperLogs.startedAt))
      .limit(limit);

    // 按厂商分组获取最新状态
    const vendorStatus = await db
      .selectDistinctOn([scraperLogs.vendorName], {
        vendorName: scraperLogs.vendorName,
        status: scraperLogs.status,
        startedAt: scraperLogs.startedAt,
        plansFound: scraperLogs.plansFound,
        errorMessage: scraperLogs.errorMessage,
      })
      .from(scraperLogs)
      .orderBy(desc(scraperLogs.startedAt));

    return NextResponse.json({
      success: true,
      data: {
        logs,
        vendorStatus,
      },
    });
  } catch (error) {
    console.error('获取爬虫日志失败:', error);
    return NextResponse.json(
      { success: false, error: '获取爬虫日志失败' },
      { status: 500 }
    );
  }
}
