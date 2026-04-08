import { Suspense } from "react";
import Link from "next/link";
import { PlanList } from "./components/plan-list";
import { PlanFilters } from "./components/plan-filters";
import { ExchangeRateDisplay } from "./components/exchange-rate-display";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      {/* ─── Navbar ─── */}
      <header className="sticky top-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-xl">
        <div className="container mx-auto flex h-14 items-center justify-between px-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4"
              >
                <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
              </svg>
            </div>
            <span className="text-lg font-semibold tracking-tight">
              AI Pricing
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/calculator"
              className="hidden sm:flex items-center gap-1.5 rounded-lg border border-border/50 bg-card/50 px-3 py-1.5 text-sm text-muted-foreground backdrop-blur transition-colors hover:bg-card/80 hover:text-foreground"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5"><rect x="4" y="2" width="16" height="20" rx="2" /><line x1="8" x2="16" y1="6" y2="6" /><line x1="16" x2="16" y1="14" y2="18" /><line x1="16" x2="16" y1="10" y2="10" /><line x1="12" x2="12" y1="10" y2="10" /><line x1="8" x2="8" y1="10" y2="10" /><line x1="12" x2="12" y1="14" y2="14" /><line x1="8" x2="8" y1="14" y2="14" /><line x1="12" x2="12" y1="18" y2="18" /><line x1="8" x2="8" y1="18" y2="18" /></svg>
              计算器
            </Link>
            <ExchangeRateDisplay />
          </div>
        </div>
      </header>

      {/* ─── Hero ─── */}
      <section className="border-b border-border/50">
        <div className="container mx-auto px-4 py-14 md:py-20">
          <div className="max-w-2xl animate-fade-up">
            <div className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-card/60 px-3 py-1.5 text-xs text-muted-foreground backdrop-blur">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-primary" />
              </span>
              价格数据每日自动更新
            </div>
            <h1 className="mt-6 text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
              AI 模型价格
              <br />
              <span className="bg-linear-to-r from-primary via-cyan-400 to-blue-500 bg-clip-text text-transparent">
                一目了然。
              </span>
            </h1>
            <p className="mt-4 max-w-xl text-lg leading-relaxed text-muted-foreground">
              覆盖主流 AI 厂商套餐方案，实时追踪价格变动
              <br className="hidden sm:inline" />
              帮你快速找到性价比最高的方案
            </p>
          </div>

          {/* Stats */}
          <div className="mt-10 flex items-center gap-8 animate-fade-up stagger-1">
            <div>
              <div className="font-mono text-2xl font-bold">8+</div>
              <div className="text-sm text-muted-foreground">厂商覆盖</div>
            </div>
            <div className="h-8 w-px bg-border/70" />
            <div>
              <div className="font-mono text-2xl font-bold">25+</div>
              <div className="text-sm text-muted-foreground">模型方案</div>
            </div>
            <div className="h-8 w-px bg-border/70" />
            <div>
              <div className="font-mono text-2xl font-bold">24h</div>
              <div className="text-sm text-muted-foreground">更新频率</div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Filter Toolbar (sticky) ─── */}
      <div className="sticky top-14 z-40 border-b border-border/50 bg-background/80 backdrop-blur-xl">
        <div className="container mx-auto px-4 py-3">
          <PlanFilters />
        </div>
      </div>

      {/* ─── Main Content ─── */}
      <main className="container mx-auto flex-1 px-4 py-8">
        <Suspense
          fallback={
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-28 animate-pulse rounded-xl border border-border/30 bg-card/20"
                />
              ))}
            </div>
          }
        >
          <PlanList />
        </Suspense>
      </main>

      {/* ─── Footer ─── */}
      <footer className="border-t border-border/50">
        <div className="container mx-auto flex flex-col items-center gap-2 px-4 py-8 text-center text-sm text-muted-foreground md:flex-row md:justify-between">
          <p>数据仅供参考，具体价格以各厂商官方页面为准</p>
          <p>&copy; 2026 AI Pricing</p>
        </div>
      </footer>
    </div>
  );
}
