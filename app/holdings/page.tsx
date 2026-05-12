'use client';

import { useEffect, useState, useCallback } from 'react';
import Nav from '@/components/Nav';
import HoldingsTable from '@/components/HoldingsTable';
import HoldingModal from '@/components/HoldingModal';
import type { Holding, AccountGroup } from '@/lib/types';
import {
  loadHoldings,
  saveHoldings,
  applyPrices,
  updateHolding,
  deleteHolding,
  computeHoldingValue,
  computeHoldingCost,
} from '@/lib/store';

function fmt(v: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency', currency: 'USD', maximumFractionDigits: 0,
  }).format(v);
}

type Tab = 'all' | AccountGroup;

export default function HoldingsPage() {
  const [holdings, setHoldings] = useState<Holding[]>([]);
  const [tab, setTab] = useState<Tab>('all');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Holding | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [priceError, setPriceError] = useState<string | null>(null);

  useEffect(() => {
    setHoldings(loadHoldings());
  }, []);

  const refreshPrices = useCallback(async (current: Holding[]) => {
    setRefreshing(true);
    setPriceError(null);
    try {
      const tickers = [...new Set(current.filter((h) => h.ticker).map((h) => h.ticker!))];
      if (!tickers.length) return current;
      const res = await fetch(`/api/prices?tickers=${tickers.join(',')}`);
      const data = await res.json();
      if (!res.ok || data.error) throw new Error(data.error ?? 'Failed to fetch prices');
      const updated = applyPrices(current, data.prices, data.timestamp);
      saveHoldings(updated);
      return updated;
    } catch (err) {
      setPriceError(String(err));
      return current;
    } finally {
      setRefreshing(false);
    }
  }, []);

  function handleSave(h: Holding) {
    const updated = h.id && holdings.find((x) => x.id === h.id)
      ? updateHolding(h)
      : (() => { const list = [...holdings, h]; saveHoldings(list); return list; })();
    setHoldings(updated);
  }

  function handleDelete(id: string) {
    setHoldings(deleteHolding(id));
  }

  const filtered = holdings.filter((h) => {
    if (tab !== 'all' && h.accountGroup !== tab) return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        h.ticker?.toLowerCase().includes(q) ||
        h.accountName.toLowerCase().includes(q) ||
        h.assetType.toLowerCase().includes(q) ||
        h.notes.toLowerCase().includes(q)
      );
    }
    return true;
  });

  // Totals — only include a holding's cost in the denominator when it has a price
  const totalValue = filtered.reduce((s, h) => s + computeHoldingValue(h), 0);
  const totalCostPriced = filtered.reduce((s, h) => {
    if (h.fixedValue !== null || h.currentPrice !== null) return s + computeHoldingCost(h);
    return s;
  }, 0);
  const totalCost = filtered.reduce((s, h) => s + computeHoldingCost(h), 0);
  const totalGL = totalValue - totalCostPriced;
  const totalGLPct = totalCostPriced > 0 ? totalGL / totalCostPriced : 0;

  const TABS: { key: Tab; label: string }[] = [
    { key: 'all', label: `All (${holdings.length})` },
    { key: 'brokerage', label: `Brokerage (${holdings.filter((h) => h.accountGroup === 'brokerage').length})` },
    { key: 'retirement', label: `Retirement (${holdings.filter((h) => h.accountGroup === 'retirement').length})` },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Nav />
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-6 flex flex-col gap-5">

        {/* Page header */}
        <div className="flex items-center justify-between flex-wrap gap-3">
          <h1 className="text-2xl font-bold text-slate-900">Holdings</h1>
          <div className="flex gap-2">
            {priceError && (
              <p className="text-xs text-red-500 self-center max-w-xs truncate" title={priceError}>{priceError}</p>
            )}
            <button
              onClick={async () => { const updated = await refreshPrices(holdings); setHoldings(updated); }}
              disabled={refreshing}
              className="px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-sm font-medium text-slate-700 transition-colors disabled:opacity-50"
            >
              {refreshing ? 'Refreshing…' : 'Refresh Prices'}
            </button>
            <button
              onClick={() => { setEditing(null); setShowModal(true); }}
              className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors"
            >
              + Add Holding
            </button>
          </div>
        </div>

        {/* Tabs + Search */}
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex gap-1 bg-white border border-slate-200 rounded-lg p-1">
            {TABS.map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setTab(key)}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  tab === key
                    ? 'bg-slate-800 text-white'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <input
            type="text"
            placeholder="Search ticker, account, type…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-64"
          />
        </div>

        {/* Summary bar */}
        {filtered.length > 0 && (
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm px-5 py-3 flex flex-wrap gap-6 text-sm">
            <div>
              <span className="text-slate-400 mr-1.5">Value</span>
              <span className="font-semibold tabular-nums text-slate-900">{fmt(totalValue)}</span>
            </div>
            <div>
              <span className="text-slate-400 mr-1.5">Cost Basis</span>
              <span className="font-semibold tabular-nums text-slate-900">{fmt(totalCost)}</span>
            </div>
            <div>
              <span className="text-slate-400 mr-1.5">Gain / Loss</span>
              {totalCostPriced > 0 ? (
                <>
                  <span className={`font-semibold tabular-nums ${totalGL >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                    {(totalGL >= 0 ? '+' : '') + fmt(totalGL)}
                  </span>
                  <span className={`ml-1.5 text-xs ${totalGL >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                    {(totalGL >= 0 ? '+' : '') + (totalGLPct * 100).toFixed(1)}%
                  </span>
                </>
              ) : (
                <span className="text-slate-400 font-semibold">— (refresh prices)</span>
              )}
            </div>
            <div className="ml-auto text-slate-400">
              {filtered.length} holding{filtered.length !== 1 ? 's' : ''}
            </div>
          </div>
        )}

        {/* Table */}
        <HoldingsTable
          holdings={filtered}
          onEdit={(h) => { setEditing(h); setShowModal(true); }}
          onDelete={handleDelete}
        />
      </main>

      {showModal && (
        <HoldingModal
          holding={editing}
          onSave={handleSave}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  );
}
