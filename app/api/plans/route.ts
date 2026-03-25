import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { plans, models, vendors } from '@/lib/db/schema';
import { sql, and, eq, gte, lte, inArray } from 'drizzle-orm';
import type { BillingCycle, Country, LimitType } from '@/lib/types';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    // 解析筛选参数
    const billingCycle = searchParams.get('billingCycle') as BillingCycle | null;
    const countries = searchParams.get('countries')?.split(',') as Country[] | null;
    const limitType = searchParams.get('limitType') as LimitType | null;
    const searchQuery = searchParams.get('search') || '';
    const minPrice = searchParams.get('minPrice');
    const maxPrice = searchParams.get('maxPrice');

    // 构建查询条件
    const conditions = [eq(plans.isActive, true)];

    if (billingCycle) {
      conditions.push(eq(plans.billingCycle, billingCycle));
    }

    if (limitType) {
      conditions.push(eq(plans.limitType, limitType));
    }

    // 价格范围筛选
    if (minPrice && maxPrice) {
      conditions.push(
        and(
          gte(plans.priceInCNY, parseFloat(minPrice)),
          lte(plans.priceInCNY, parseFloat(maxPrice))
        )
      );
    }

    // 查询数据
    const results = await db
      .select({
        id: plans.id,
        planName: plans.name,
        description: plans.description,
        originalPrice: plans.originalPrice,
        currency: plans.currency,
        priceInCNY: plans.priceInCNY,
        billingCycle: plans.billingCycle,
        limitType: plans.limitType,
        tokenAmount: plans.tokenAmount,
        conversationCount: plans.conversationCount,
        conversationWindow: plans.conversationWindow,
        rpm: plans.rpm,
        concurrent: plans.concurrent,
        isNewUser: plans.isNewUser,
        isStudent: plans.isStudent,
        officialUrl: plans.officialUrl,
        // Vendor 信息
        vendorId: vendors.id,
        vendorName: vendors.name,
        vendorNameEn: vendors.nameEn,
        vendorCountry: vendors.country,
        vendorLogoUrl: vendors.logoUrl,
        vendorOfficialUrl: vendors.officialUrl,
        // Model 信息
        modelId: models.id,
        modelName: models.name,
        modelVersion: models.version,
        contextLength: models.contextLength,
        capabilities: models.capabilities,
      })
      .from(plans)
      .innerJoin(models, eq(plans.modelId, models.id))
      .innerJoin(vendors, eq(models.vendorId, vendors.id))
      .where(and(...conditions));

    // 后处理：国家筛选和搜索
    let filteredResults = results;

    if (countries && countries.length > 0) {
      filteredResults = filteredResults.filter((r) =>
        countries.includes(r.vendorCountry as Country)
      );
    }

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filteredResults = filteredResults.filter(
        (r) =>
          r.vendorName.toLowerCase().includes(query) ||
          r.vendorNameEn.toLowerCase().includes(query) ||
          r.modelName.toLowerCase().includes(query)
      );
    }

    // 转换为前端格式
    const formattedResults = filteredResults.map((r) => ({
      id: r.id,
      vendor: {
        id: r.vendorId,
        name: r.vendorName,
        nameEn: r.vendorNameEn,
        country: r.vendorCountry,
        logoUrl: r.vendorLogoUrl,
      },
      model: {
        id: r.modelId,
        name: r.modelName,
        version: r.modelVersion,
        contextLength: r.contextLength,
      },
      name: r.planName,
      description: r.description,
      pricing: {
        original: parseFloat(r.originalPrice),
        currency: r.currency,
        cny: r.priceInCNY ? parseFloat(r.priceInCNY) : 0,
        displayFormat: `¥${r.priceInCNY} (≈${r.currency === 'USD' ? '$' : '€'}${r.originalPrice})`,
        billingCycle: r.billingCycle as BillingCycle,
      },
      limits: {
        type: r.limitType as LimitType,
        tokenAmount: r.tokenAmount,
        conversationCount: r.conversationCount,
        conversationWindow: r.conversationWindow,
        rpm: r.rpm,
        concurrent: r.concurrent,
      },
      tags: {
        isNewUser: r.isNewUser,
        isStudent: r.isStudent,
      },
      officialUrl: r.officialUrl,
      key: `${r.vendorNameEn}-${r.modelName}-${r.planName}-${r.billingCycle}`,
    }));

    return NextResponse.json({
      success: true,
      data: formattedResults,
      total: formattedResults.length,
    });
  } catch (error) {
    console.error('获取套餐列表失败:', error);
    return NextResponse.json(
      { success: false, error: '获取套餐列表失败' },
      { status: 500 }
    );
  }
}
