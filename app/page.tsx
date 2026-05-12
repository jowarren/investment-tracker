'use client';

import { useEffect, useState, useCallback } from 'react';
import Nav from '@/components/Nav';
import KPICard from '@/components/KPICard';
import AllocationChart from '@/components/AllocationChart';
import type { Holding, PortfolioSummary } from '@/lib/types';
import {
  loadHoldings,
  saveHoldings,
  applyPrices,
  computeSummary,
  computeHoldingValue,
} from '@/lib/store';

function fmt(v: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency', currency: 'USD', maximumFractionDigits: 0,
  }).format(v);
}

function fmtPct(v: number) {
  return `${v >= 0 ? '+' : ''}${(v * 100).toFixed(1)}%`;
}

export default function DashboardPage() {
  const [holdings, setHoldings] = useState<Holding[]>([]);
  const [summary, setSummary] = useState<PortfolioSummary | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<string | null>(null);
  const [priceError, setPriceError] = useState<string | null>(null);

  useEffect(() => {
    const h = loadHoldings();
    setHoldings(h);
    setSummary(computeSummary(h));
    const last = h.find((x) => x.lastPriceUpdate)?.lastPriceUpdate ?? null;
    setLastUpdate(last);
  }, []);

  const refreshPrices = useCallback(async () => {
    setRefreshing(true);
    setPriceError(null);
    try {
      const tickers = [...new Set(holdings.filter((h) => h.ticker).map((h) => h.ticker!))];
      if (!tickers.length) return;
      const res = await fetch(`/api/prices?tickers=${tickers.join(',')}`);
      const data = await res.json();
      if (!res.ok || data.error) throw new Error(data.error ?? 'Failed to fetch prices');
      const updated = applyPrices(holdings, data.prices, data.timestamp);
      saveHoldings(updated);
      setHoldings(updated);
      setSummary(computeSummary(updated));
      setLastUpdate(data.timestamp);
    } catch (err) {
      setPriceError(String(err));
    } finally {
      setRefreshing(false);
    }
  }, [holdings]);

  const groupData = summary
    ? [
        { name: 'Brokerage', value: summary.brokerage.value },
        { name: 'Retirement', value: summary.retirement.value },
      ]
    : [];

  const accountMap: Record<string, number> = {};
  for (const h of holdings) {
    const v = computeHoldingValue(h);
    if (v > 0) accountMap[h.accountName] = (accountMap[h.accountName] ?? 0) + v;
  }
  const accountData = Object.entries(accountMap)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);

  const topHoldings = [...holdings]
    .filter((h) => computeHoldingValue(h) > 0)
    .sort((a, b) => computeHoldingValue(b) - computeHoldingValue(a))
    .slice(0, 10);

  const gl = summary?.totalGainLoss ?? 0;
  const glPct = summary?.gainLossPct ?? 0;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Nav />
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-6 flex flex-col gap-6">

        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Portfolio Dashboard</h1>
            {lastUpdate && (
              <p className="text-xs text-slate-400 mt-0.5">
                Prices updated {new Date(lastUpdate).toLocaleString()}
              </p>
            )}
          </div>
          <div className="flex items-center gap-3">
            {priceError && (
              <p className="text-xs text-red-500 max-w-xs truncate" title={priceError}>
                {priceError}
              </p>
            )}
            <button
              onClick={refreshPrices}
              disabled={refreshing || !holdings.length}
              className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-sm font-medium transition-colors"
            >
              {refreshing ? 'Refreshing…' : 'Refresh Prices'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <KPICard label="Total Portfolio Value" value={summary ? fmt(summary.totalValue) : '—'} positive={null} />
          <KPICard label="Total Cost Basis" value={summary ? fmt(summary.totalCostBasis) : '—'} positive={null} />
          <KPICard
            label="Total Gain / Loss"
            value={summary ? (gl >= 0 ? '+' : '') + fmt(gl) : '—'}
            sub={summary && summary.totalCostBasis > 0 ? fmtPct(glPct) : undefined}
            positive={summary ? gl >= 0 : null}
          />
          <KPICard label="Holdings" value={String(holdings.length)} positive={null} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {(['brokerage', 'retirement'] as const).map((key) => {
            const label = key === 'brokerage' ? 'Brokerage' : 'Retirement';
            const g = summary?.[key];
            const gl = g ? g.value - g.costBasis : 0;
            return (
              <div key={key} className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-3">{label}</p>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <p className="text-xs text-slate-400">Value</p>
                    <p className="text-xl font-bold text-slate-900 tabular-nums">{g ? fmt(g.value) : '—'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">Cost Basis</p>
                    <p className="text-xl font-bold text-slate-900 tabular-nums">{g ? fmt(g.costBasis) : '—'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">Gain / Loss</p>
                    <p className={`text-xl font-bold tabular-nums ${gl >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                      {g ? (gl >= 0 ? '+' : '') + fmt(gl) : '—'}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <AllocationChart data={groupData} title="Allocation by Account Type" />
          <AllocationChart data={accountData.slice(0, 8)} title="Top Accounts by Value" />
        </div>

        {topHoldings.length > 0 && (
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
            <p className="text-sm font-semibold text-slate-700 mb-3">Top Holdings by Value</p>
            <div className="flex flex-col gap-2">
              {topHoldings.map((h) => {
                const v = computeHoldingValue(h);
                const pct = summary && summary.totalValue > 0 ? v / summary.totalValue : 0;
                return (
                  <div key={h.id} className="flex items-center gap-3">
                    <span className="font-mono text-sm font-semibold text-slate-800 w-16 shrink-0">
                      {h.ticker ?? 'Fixed'}
                    </span>
                    <div className="flex-1 bg-slate-100 rounded-full h-2 overflow-hidden">
                      <div className="h-2 rounded-full bg-blue-500" style={{ width: `${(pct * 100).toFixed(1)}%` }} />
                    </div>
                    <span className="text-sm text-slate-600 tabular-nums w-20 text-right">{fmt(v)}</span>
                    <span className="text-xs text-slate-400 w-10 text-right">{(pct * 100).toFixed(1)}%</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
