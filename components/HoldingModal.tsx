'use client';

import { useState, useEffect } from 'react';
import type { Holding, AccountGroup } from '@/lib/types';
import { nanoid } from 'nanoid';

interface Props {
  holding?: Holding | null;
  onSave: (h: Holding) => void;
  onClose: () => void;
}

const ASSET_TYPES = ['Stock', 'ETF', 'Mutual Fund', 'Crypto', 'State Pension', 'Deferred Comp', 'Other'];

const BLANK: Omit<Holding, 'id'> = {
  accountName: '',
  accountGroup: 'brokerage',
  owner: 'Joel',
  ticker: '',
  shares: 0,
  avgCostPerShare: 0,
  currentPrice: null,
  fixedValue: null,
  assetType: 'Stock',
  notes: '',
  lastPriceUpdate: null,
};

export default function HoldingModal({ holding, onSave, onClose }: Props) {
  const [form, setForm] = useState<Omit<Holding, 'id'>>(BLANK);
  const [noTicker, setNoTicker] = useState(false);

  useEffect(() => {
    if (holding) {
      setForm({ ...holding });
      setNoTicker(holding.ticker === null);
    } else {
      setForm(BLANK);
      setNoTicker(false);
    }
  }, [holding]);

  function set<K extends keyof typeof form>(k: K, v: (typeof form)[K]) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const saved: Holding = {
      id: holding?.id ?? nanoid(),
      ...form,
      ticker: noTicker ? null : (form.ticker || '').toUpperCase() || null,
      fixedValue: noTicker ? (form.fixedValue ?? 0) : null,
      shares: noTicker ? 0 : form.shares,
      avgCostPerShare: noTicker ? 0 : form.avgCostPerShare,
    };
    onSave(saved);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b border-slate-200">
          <h2 className="font-bold text-lg text-slate-900">
            {holding ? 'Edit Holding' : 'Add Holding'}
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-xl leading-none">✕</button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 flex flex-col gap-4">
          {/* Account Group */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Account Group</label>
              <select
                className="input"
                value={form.accountGroup}
                onChange={(e) => set('accountGroup', e.target.value as AccountGroup)}
                required
              >
                <option value="brokerage">Brokerage</option>
                <option value="retirement">Retirement</option>
              </select>
            </div>
            <div>
              <label className="label">Owner</label>
              <input
                className="input"
                value={form.owner}
                onChange={(e) => set('owner', e.target.value)}
                placeholder="Joel"
                required
              />
            </div>
          </div>

          {/* Account Name */}
          <div>
            <label className="label">Account Name</label>
            <input
              className="input"
              value={form.accountName}
              onChange={(e) => set('accountName', e.target.value)}
              placeholder="e.g. Joel (CS Brokerage)"
              required
            />
          </div>

          {/* No-ticker toggle */}
          <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={noTicker}
              onChange={(e) => setNoTicker(e.target.checked)}
              className="w-4 h-4 rounded"
            />
            Fixed-value account (no ticker — e.g. pension, deferred comp)
          </label>

          {noTicker ? (
            <div>
              <label className="label">Current Value ($)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                className="input"
                value={form.fixedValue ?? ''}
                onChange={(e) => set('fixedValue', parseFloat(e.target.value) || 0)}
                required
              />
            </div>
          ) : (
            <>
              <div>
                <label className="label">Ticker Symbol</label>
                <input
                  className="input uppercase"
                  value={form.ticker ?? ''}
                  onChange={(e) => set('ticker', e.target.value.toUpperCase())}
                  placeholder="e.g. AAPL"
                  required={!noTicker}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Shares / Units</label>
                  <input
                    type="number"
                    step="0.0001"
                    min="0"
                    className="input"
                    value={form.shares || ''}
                    onChange={(e) => set('shares', parseFloat(e.target.value) || 0)}
                    required
                  />
                </div>
                <div>
                  <label className="label">Avg Cost / Share ($)</label>
                  <input
                    type="number"
                    step="0.0001"
                    min="0"
                    className="input"
                    value={form.avgCostPerShare || ''}
                    onChange={(e) => set('avgCostPerShare', parseFloat(e.target.value) || 0)}
                    required
                  />
                </div>
              </div>
            </>
          )}

          {/* Asset Type */}
          <div>
            <label className="label">Asset Type</label>
            <select
              className="input"
              value={form.assetType}
              onChange={(e) => set('assetType', e.target.value)}
            >
              {ASSET_TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>

          {/* Notes */}
          <div>
            <label className="label">Notes</label>
            <input
              className="input"
              value={form.notes}
              onChange={(e) => set('notes', e.target.value)}
              placeholder="Optional notes"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">
              Cancel
            </button>
            <button type="submit" className="btn-primary flex-1">
              {holding ? 'Save Changes' : 'Add Holding'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
