'use client';

import { useState } from 'react';
import type { Holding } from '@/lib/types';
import { computeHoldingValue, computeHoldingCost } from '@/lib/store';

function fmt(v: number, decimals = 2) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency', currency: 'USD',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(v);
}

function fmtPct(v: number) {
  return `${v >= 0 ? '+' : ''}${(v * 100).toFixed(1)}%`;
}

type SortKey = 'ticker' | 'accountName' | 'value' | 'gainLoss' | 'gainLossPct';
type Dir = 'asc' | 'desc';

interface Props {
  holdings: Holding[];
  onEdit: (h: Holding) => void;
  onDelete: (id: string) => void;
}

export default function HoldingsTable({ holdings, onEdit, onDelete }: Props) {
  const [sortKey, setSortKey] = useState<SortKey>('value');
  const [sortDir, setSortDir] = useState<Dir>('desc');
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  function toggleSort(k: SortKey) {
    if (sortKey === k) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else { setSortKey(k); setSortDir('desc'); }
  }

  const sorted = [...holdings].sort((a, b) => {
    let av: number | string = 0, bv: number | string = 0;
    if (sortKey === 'ticker') { av = a.ticker ?? ''; bv = b.ticker ?? ''; }
    else if (sortKey === 'accountName') { av = a.accountName; bv = b.accountName; }
    else {
      const aVal = computeHoldingValue(a), aCost = computeHoldingCost(a);
      const bVal = computeHoldingValue(b), bCost = computeHoldingCost(b);
      if (sortKey === 'value') { av = aVal; bv = bVal; }
      else if (sortKey === 'gainLoss') { av = aVal - aCost; bv = bVal - bCost; }
      else { av = aCost > 0 ? (aVal - aCost) / aCost : 0; bv = bCost > 0 ? (bVal - bCost) / bCost : 0; }
    }
    const cmp = typeof av === 'string' ? av.localeCompare(bv as string) : (av as number) - (bv as number);
    return sortDir === 'asc' ? cmp : -cmp;
  });

  function ColHeader({ label, k }: { label: string; k: SortKey }) {
    const active = sortKey === k;
    return (
      <th
        onClick={() => toggleSort(k)}
        className="px-3 py-2.5 text-right text-xs font-semibold uppercase tracking-wide text-slate-500 cursor-pointer hover:text-slate-800 select-none whitespace-nowrap"
      >
        {label} {active ? (sortDir === 'asc' ? '↑' : '↓') : ''}
      </th>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 shadow-sm">
      <table className="w-full text-sm">
        <thead className="bg-slate-50 border-b border-slate-200">
          <tr>
            <th className="px-3 py-2.5 text-left text-xs font-semibold uppercase tracking-wide text-slate-500 cursor-pointer hover:text-slate-800 select-none" onClick={() => toggleSort('ticker')}>
              Ticker {sortKey === 'ticker' ? (sortDir === 'asc' ? '↑' : '↓') : ''}
            </th>
            <th className="px-3 py-2.5 text-left text-xs font-semibold uppercase tracking-wide text-slate-500 cursor-pointer hover:text-slate-800 select-none" onClick={() => toggleSort('accountName')}>
              Account {sortKey === 'accountName' ? (sortDir === 'asc' ? '↑' : '↓') : ''}
            </th>
            <th className="px-3 py-2.5 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">Shares</th>
            <th className="px-3 py-2.5 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">Price</th>
            <th className="px-3 py-2.5 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">Avg Cost</th>
            <ColHeader label="Value" k="value" />
            <ColHeader label="Gain / Loss" k="gainLoss" />
            <ColHeader label="%" k="gainLossPct" />
            <th className="px-3 py-2.5 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Type</th>
            <th className="px-3 py-2.5"></th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((h, i) => {
            const value = computeHoldingValue(h);
            const cost = computeHoldingCost(h);
            const isFixed = h.fixedValue !== null;
            const hasPrice = h.currentPrice !== null;
            // Only show gain/loss when a price is available or it's a fixed-value account
            const canShowGL = isFixed || hasPrice;
            const gainLoss = value - cost;
            const gainLossPct = canShowGL && cost > 0 ? gainLoss / cost : null;
            const gl = gainLoss;

            return (
              <tr
                key={h.id}
                className={`border-t border-slate-100 hover:bg-slate-50 transition-colors ${i % 2 === 0 ? '' : 'bg-slate-50/50'}`}
              >
                {/* Ticker */}
                <td className="px-3 py-2.5 font-mono font-semibold text-slate-900">
                  {h.ticker ?? <span className="text-slate-400 italic text-xs">fixed</span>}
                </td>

                {/* Account */}
                <td className="px-3 py-2.5 text-slate-600 max-w-[160px] truncate">{h.accountName}</td>

                {/* Shares */}
                <td className="px-3 py-2.5 text-right text-slate-700 tabular-nums">
                  {isFixed ? '—' : h.shares.toLocaleString(undefined, { maximumFractionDigits: 4 })}
                </td>

                {/* Price */}
                <td className="px-3 py-2.5 text-right tabular-nums text-slate-700">
                  {isFixed ? '—' : hasPrice ? fmt(h.currentPrice!) : <span className="text-amber-500 text-xs">no price</span>}
                </td>

                {/* Avg Cost */}
                <td className="px-3 py-2.5 text-right tabular-nums text-slate-500">
                  {isFixed ? '—' : fmt(h.avgCostPerShare)}
                </td>

                {/* Value */}
                <td className="px-3 py-2.5 text-right tabular-nums font-medium text-slate-900">
                  {value > 0 ? fmt(value) : <span className="text-slate-400">—</span>}
                </td>

                {/* Gain/Loss $ */}
                <td className={`px-3 py-2.5 text-right tabular-nums font-medium ${canShowGL && gl > 0 ? 'text-emerald-600' : canShowGL && gl < 0 ? 'text-red-600' : 'text-slate-400'}`}>
                  {canShowGL && cost > 0 ? (gl >= 0 ? '+' : '') + fmt(gl) : '—'}
                </td>

                {/* Gain/Loss % */}
                <td className={`px-3 py-2.5 text-right tabular-nums font-medium ${gainLossPct !== null && gainLossPct > 0 ? 'text-emerald-600' : gainLossPct !== null && gainLossPct < 0 ? 'text-red-600' : 'text-slate-400'}`}>
                  {gainLossPct !== null ? fmtPct(gainLossPct) : '—'}
                </td>

                {/* Type */}
                <td className="px-3 py-2.5 text-slate-500 text-xs whitespace-nowrap">{h.assetType}</td>

                {/* Actions */}
                <td className="px-3 py-2.5">
                  <div className="flex gap-1.5 justify-end">
                    <button
                      onClick={() => onEdit(h)}
                      className="text-xs px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors"
                    >
                      Edit
                    </button>
                    {confirmDelete === h.id ? (
                      <button
                        onClick={() => { onDelete(h.id); setConfirmDelete(null); }}
                        className="text-xs px-2 py-1 rounded bg-red-100 hover:bg-red-200 text-red-700 transition-colors"
                      >
                        Confirm
                      </button>
                    ) : (
                      <button
                        onClick={() => setConfirmDelete(h.id)}
                        className="text-xs px-2 py-1 rounded bg-slate-100 hover:bg-red-100 text-slate-400 hover:text-red-600 transition-colors"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {holdings.length === 0 && (
        <div className="text-center py-12 text-slate-400 text-sm">No holdings found.</div>
      )}
    </div>
  );
}
