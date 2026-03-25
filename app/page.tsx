import { Suspense } from 'react';
import { PlanList } from './components/plan-list';
import { PlanFilters } from './components/plan-filters';
import { BillingCycleTabs } from './components/billing-cycle-tabs';
import { ExchangeRateDisplay } from './components/exchange-rate-display';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/app/components/ui/card';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">AI模型套餐价格对比</h1>
              <p className="text-sm text-muted-foreground">
                帮助开发者找到最适合的AI模型方案
              </p>
            </div>
            <ExchangeRateDisplay />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar Filters */}
          <aside className="lg:col-span-1">
            <PlanFilters />
          </aside>

          {/* Main Content Area */}
          <div className="lg:col-span-3 space-y-6">
            {/* Billing Cycle Tabs */}
            <BillingCycleTabs />

            {/* Info Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium">限额方式说明</CardTitle>
                </CardHeader>
                <CardContent className="text-xs text-muted-foreground">
                  <p><strong>Token额度：</strong>按实际Token消耗计费，适合API调用</p>
                  <p className="mt-2"><strong>对话次数：</strong>按时间窗口内对话次数计费，适合日常使用</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium">价格说明</CardTitle>
                </CardHeader>
                <CardContent className="text-xs text-muted-foreground">
                  <p>所有价格已统一转换为人民币(CNY)显示</p>
                  <p className="mt-2">原币种价格保留供参考</p>
                  <p className="mt-2">汇率更新时间见右上角</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium">数据来源</CardTitle>
                </CardHeader>
                <CardContent className="text-xs text-muted-foreground">
                  <p>价格数据来自各厂商官方页面</p>
                  <p className="mt-2">每日自动更新 + 人工审核</p>
                  <p className="mt-2">如发现错误欢迎反馈</p>
                </CardContent>
              </Card>
            </div>

            {/* Plan List */}
            <Suspense fallback={<div className="text-center py-12">加载中...</div>}>
              <PlanList />
            </Suspense>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t mt-12">
        <div className="container mx-auto px-4 py-6 text-center text-sm text-muted-foreground">
          <p>数据仅供参考，具体价格以各厂商官方页面为准</p>
          <p className="mt-2">© 2026 AI模型套餐价格对比平台</p>
        </div>
      </footer>
    </div>
  );
}
