import React from 'react';
import { motion } from 'framer-motion';
import { Activity, BarChart3, Leaf, Recycle, Sparkles, TrendingUp } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEMO_ENVIRONMENTAL_STATS } from '../data/impactAndPortfolio';

export const EnvironmentalImpactPage: React.FC = () => {
  const { envStats, impactLogs } = useApp();

  const totalCollected = Math.round(envStats.reduce((s, r) => s + r.flowersCollectedKg, 0));
  const totalReused = Math.round(envStats.reduce((s, r) => s + r.flowersReusedKg, 0));
  const totalProducts = envStats.reduce((s, r) => s + r.productsCreated, 0);
  const totalEvents = envStats.reduce((s, r) => s + r.eventsDecorated, 0);
  const totalCustomers = envStats.reduce((s, r) => s + r.customersServed, 0);
  const reuseRate = totalCollected > 0 ? Math.round((totalReused / totalCollected) * 100) : 0;

  // Use multi-quarter series for graphs (fall back to 4-quarter breakdown if single live row)
  const graphSeries = envStats.length >= 2 ? envStats : DEMO_ENVIRONMENTAL_STATS;
  const maxBarKg = Math.max(
    100,
    ...graphSeries.map((r) => Math.max(r.flowersCollectedKg, r.flowersReusedKg))
  );
  const maxProducts = Math.max(100, ...graphSeries.map((r) => r.productsCreated));

  // Aggregate category-wise flower reuse
  const categoryTotals: Record<string, number> = {};
  envStats.forEach((row) => {
    Object.entries(row.categoryBreakdown).forEach(([cat, kg]) => {
      categoryTotals[cat] = (categoryTotals[cat] || 0) + kg;
    });
  });

  const categoryEntries = Object.entries(categoryTotals);
  const categorySum = categoryEntries.reduce((s, [, kg]) => s + kg, 0) || totalReused || 1;
  const DONUT_COLORS = ['#3B1237', '#9E1F63', '#F06449', '#2D6A4F', '#C23882'];

  // Build SVG Donut segments
  let cumulativePct = 0;
  const donutSegments = categoryEntries.map(([cat, kg], idx) => {
    const pct = (kg / categorySum) * 100;
    const startPct = cumulativePct;
    cumulativePct += pct;
    return {
      cat,
      kg,
      pct: Math.round(pct),
      startPct,
      dashArray: `${pct} ${100 - pct}`,
      dashOffset: 25 - startPct,
      color: DONUT_COLORS[idx % DONUT_COLORS.length],
    };
  });

  // Build SVG Line Chart points for Products Crafted
  const chartW = 460;
  const chartH = 180;
  const padX = 48;
  const padY = 26;
  const linePoints = graphSeries.map((row, idx) => {
    const x =
      graphSeries.length === 1
        ? chartW / 2
        : padX + (idx * (chartW - padX * 2)) / (graphSeries.length - 1);
    const y = chartH - padY - (row.productsCreated / maxProducts) * (chartH - padY * 2);
    return { x, y, row };
  });
  const polylineStr = linePoints.map((p) => `${p.x},${p.y}`).join(' ');

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="border-b border-plum/10 pb-8">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-magenta">
          Impact &amp; Circular Analytics
        </span>
        <h1 className="mt-2 font-display text-4xl font-semibold text-plum sm:text-5xl">
          Environmental Impact Dashboard
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-plum/75">
          1-Year completed circular floral metrics plus live updates when recycled products are
          purchased or sustainable event decorations are booked.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {[
          { label: 'Total Flowers Collected', value: `${totalCollected.toLocaleString('en-IN')} kg`, icon: Leaf },
          { label: 'Total Flowers Reused', value: `${totalReused.toLocaleString('en-IN')} kg`, icon: Recycle },
          { label: 'Waste Diversion Rate', value: `${reuseRate}%`, icon: TrendingUp },
          { label: 'Upcycled Products Crafted', value: totalProducts.toLocaleString('en-IN'), icon: Sparkles },
          { label: 'Events Decorated', value: totalEvents.toLocaleString('en-IN'), icon: Leaf },
          { label: 'Customers Served', value: totalCustomers.toLocaleString('en-IN'), icon: Sparkles },
        ].map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <motion.div
              key={kpi.label}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.05 }}
              className="rounded-2xl border border-plum/10 bg-white p-6 shadow-soft"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-plum/65">
                  {kpi.label}
                </span>
                <Icon className="h-5 w-5 text-magenta" />
              </div>
              <p className="mt-3 font-display text-4xl font-bold text-plum">{kpi.value}</p>
            </motion.div>
          );
        })}
      </div>

      {/* VERTICAL BAR GRAPH: FLOWERS COLLECTED VS REUSED WITH VALUES */}
      <div className="mt-10 grid gap-8 lg:grid-cols-2">
        <div className="rounded-3xl border border-plum/10 bg-white p-6 shadow-soft sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="flex items-center gap-2 font-display text-2xl font-semibold text-plum">
                <BarChart3 className="h-5 w-5 text-magenta" />
                Flowers Collected vs. Reused (kg)
              </h2>
              <p className="mt-1 text-xs text-plum/65">
                1-Year quarterly comparison with exact weights
              </p>
            </div>
            <div className="flex items-center gap-4 text-[11px] font-semibold">
              <span className="inline-flex items-center gap-1.5 text-plum">
                <span className="h-2.5 w-2.5 rounded-sm bg-plum" /> Collected (kg)
              </span>
              <span className="inline-flex items-center gap-1.5 text-magenta">
                <span className="h-2.5 w-2.5 rounded-sm bg-coral" /> Reused (kg)
              </span>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-4 items-end gap-4 border-b border-plum/15 pb-3 pt-6">
            {graphSeries.map((row) => {
              const collectedH = Math.max(12, Math.round((row.flowersCollectedKg / maxBarKg) * 165));
              const reusedH = Math.max(12, Math.round((row.flowersReusedKg / maxBarKg) * 165));
              return (
                <div key={row.id} className="flex flex-col items-center">
                  <div className="flex items-end gap-2">
                    <div className="flex flex-col items-center">
                      <span className="mb-1 text-[10px] font-bold text-plum">
                        {row.flowersCollectedKg.toLocaleString('en-IN')}
                      </span>
                      <div
                        className="w-6 rounded-t-lg bg-plum transition-all duration-700 sm:w-8"
                        style={{ height: `${collectedH}px` }}
                        title={`Collected: ${row.flowersCollectedKg} kg`}
                      />
                    </div>
                    <div className="flex flex-col items-center">
                      <span className="mb-1 text-[10px] font-bold text-coral-dark">
                        {row.flowersReusedKg.toLocaleString('en-IN')}
                      </span>
                      <div
                        className="w-6 rounded-t-lg bg-coral transition-all duration-700 sm:w-8"
                        style={{ height: `${reusedH}px` }}
                        title={`Reused: ${row.flowersReusedKg} kg`}
                      />
                    </div>
                  </div>
                  <p className="mt-2.5 text-center text-[11px] font-semibold text-plum/80">
                    {row.month.split(' ')[0]} {row.year}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* SVG LINE GRAPH: UPCYCLED PRODUCTS & EVENTS GROWTH */}
        <div className="rounded-3xl border border-plum/10 bg-white p-6 shadow-soft sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="flex items-center gap-2 font-display text-2xl font-semibold text-plum">
                <TrendingUp className="h-5 w-5 text-leaf" />
                Upcycled Products Crafted Trend
              </h2>
              <p className="mt-1 text-xs text-plum/65">
                Quarterly growth across 18,650 products &amp; 148 events
              </p>
            </div>
          </div>

          <div className="mt-4 overflow-x-auto">
            <svg
              viewBox={`0 0 ${chartW} ${chartH}`}
              className="w-full min-w-[320px]"
              role="img"
              aria-label="Upcycled products crafted quarterly line graph"
            >
              {/* Horizontal grid lines */}
              {[0.25, 0.5, 0.75, 1].map((t) => {
                const y = chartH - padY - t * (chartH - padY * 2);
                return (
                  <line
                    key={t}
                    x1={padX - 10}
                    y1={y}
                    x2={chartW - padX + 10}
                    y2={y}
                    stroke="#E7C8E3"
                    strokeDasharray="4 4"
                    strokeWidth="1"
                  />
                );
              })}

              {/* Line path */}
              <polyline
                fill="none"
                stroke="#9E1F63"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={polylineStr}
              />

              {/* Data points with values */}
              {linePoints.map(({ x, y, row }) => (
                <g key={row.id}>
                  <circle cx={x} cy={y} r="6" fill="#F06449" stroke="#FFFFFF" strokeWidth="2" />
                  <text
                    x={x}
                    y={y - 12}
                    textAnchor="middle"
                    className="fill-plum text-[11px] font-bold"
                  >
                    {row.productsCreated.toLocaleString('en-IN')}
                  </text>
                  <text
                    x={x}
                    y={chartH - 6}
                    textAnchor="middle"
                    className="fill-plum/70 text-[10px] font-semibold"
                  >
                    {row.month.split(' ')[0]} ({row.eventsDecorated} evts)
                  </text>
                </g>
              ))}
            </svg>
          </div>
        </div>
      </div>

      {/* CATEGORY-WISE DONUT GRAPH + BREAKDOWN BARS */}
      <div className="mt-10 rounded-3xl border border-plum/10 bg-white p-6 shadow-soft sm:p-8">
        <h2 className="font-display text-2xl font-semibold text-plum">
          Category-Wise Flower Reuse Breakdown ({totalReused.toLocaleString('en-IN')} kg)
        </h2>
        <div className="mt-6 grid items-center gap-8 md:grid-cols-12">
          <div className="flex justify-center md:col-span-4">
            <div className="relative h-52 w-52">
              <svg viewBox="0 0 36 36" className="h-full w-full -rotate-90">
                {donutSegments.map((seg) => (
                  <circle
                    key={seg.cat}
                    cx="18"
                    cy="18"
                    r="15.915"
                    fill="transparent"
                    stroke={seg.color}
                    strokeWidth="4.2"
                    strokeDasharray={seg.dashArray}
                    strokeDashoffset={seg.dashOffset}
                  />
                ))}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-display text-2xl font-bold text-plum">
                  {totalReused.toLocaleString('en-IN')} kg
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-plum/60">
                  Total Reused
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-4 md:col-span-8">
            {donutSegments.map((seg) => (
              <div key={seg.cat} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-2 font-semibold text-plum">
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: seg.color }}
                    />
                    {seg.cat}
                  </span>
                  <span className="font-semibold text-plum/80">
                    {seg.kg.toLocaleString('en-IN')} kg ({seg.pct}%)
                  </span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-blush">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${seg.pct}%`, backgroundColor: seg.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Live Order & Booking Impact Feed */}
      <div className="mt-10 rounded-3xl border border-plum/10 bg-white p-6 shadow-soft sm:p-8">
        <div className="flex items-center gap-2">
          <Activity className="h-5 w-5 text-magenta" />
          <h2 className="font-display text-2xl font-semibold text-plum">
            Live Purchase &amp; Event Booking Impact Feed
          </h2>
        </div>
        {impactLogs.length === 0 ? (
          <p className="mt-3 text-xs text-plum/65">
            Purchase a recycled floral product or book an event decoration package to see live
            flower reuse &amp; collection updates appear here immediately.
          </p>
        ) : (
          <div className="mt-4 space-y-2.5">
            {impactLogs.map((log) => (
              <div
                key={log.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-ivory p-3.5 text-xs"
              >
                <div>
                  <span className="rounded-full bg-plum px-2.5 py-0.5 text-[10px] font-semibold text-white">
                    {log.type === 'PRODUCT_PURCHASE' ? 'Product Order' : 'Event Booking'}
                  </span>
                  <span className="ml-2 font-semibold text-plum">{log.title}</span>
                </div>
                <div className="font-semibold text-magenta">
                  +{log.flowersReusedKg} kg reused · +{log.flowerWastePreventedKg} kg collected
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Your Purchase Makes a Difference */}
      <div className="mt-10 rounded-3xl bg-gradient-to-br from-plum to-magenta p-8 text-white sm:p-12">
        <h2 className="font-display text-3xl font-semibold text-coral-light">
          Your purchase makes a difference.
        </h2>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-white/85">
          Each Bloom Cycle product and zero-waste decoration replaces synthetic plastics, chemical
          incense, and landfill-bound floral waste with circular botanical craftsmanship.
        </p>
      </div>
    </div>
  );
};
