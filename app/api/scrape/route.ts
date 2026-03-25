import { NextRequest, NextResponse } from 'next/server';
import { triggerAllScrapers, triggerVendorScraper } from '@/lib/scrapers/scheduler';

/**
 * 触发爬虫任务
 * POST /api/scrape
 * Body: { vendor?: string } - 不传则爬取全部，传 vendor 则爬取指定厂商
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { vendor } = body;

    if (vendor) {
      // 爬取指定厂商
      const job = await triggerVendorScraper(vendor);
      return NextResponse.json({
        success: true,
        message: `已添加 ${vendor} 爬虫任务`,
        jobId: job.id,
      });
    }

    // 爬取全部厂商
    const job = await triggerAllScrapers();
    return NextResponse.json({
      success: true,
      message: '已添加全部爬虫任务',
      jobId: job.id,
    });
  } catch (error) {
    console.error('触发爬虫任务失败:', error);
    return NextResponse.json(
      { success: false, error: '触发爬虫任务失败' },
      { status: 500 }
    );
  }
}

/**
 * 获取爬虫任务状态
 * GET /api/scrape?jobId=xxx
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const jobId = searchParams.get('jobId');

    if (!jobId) {
      return NextResponse.json({
        success: false,
        error: '缺少 jobId 参数',
      });
    }

    const { scrapeQueue } = await import('@/lib/scrapers/scheduler');
    const job = await scrapeQueue.getJob(jobId);

    if (!job) {
      return NextResponse.json({
        success: false,
        error: '任务不存在',
      });
    }

    const state = await job.getState();
    const progress = job.progress();

    return NextResponse.json({
      success: true,
      data: {
        jobId,
        state,
        progress,
      },
    });
  } catch (error) {
    console.error('获取任务状态失败:', error);
    return NextResponse.json(
      { success: false, error: '获取任务状态失败' },
      { status: 500 }
    );
  }
}
