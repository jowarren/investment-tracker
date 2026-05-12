'use client';

import type { Holding, PortfolioSummary } from './types';

const KEY = 'investment-tracker-holdings';

export function loadHoldings(): Holding[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    return JSON.parse(raw) as Holding[];
  } catch {
    return [];
  }
}

export function saveHoldings(holdings: Holding[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(KEY, JSON.stringify(holdings));
}

export function addHolding(holding: Holding): Holding[] {
  const holdings = loadHoldings();
  const updated = [...holdings, holding];
  saveHoldings(updated);
  return updated;
}

export function updateHolding(holding: Holding): Holding[] {
  const holdings = loadHoldings();
  const updated = holdings.map((h) => (h.id === holding.id ? holding : h));
  saveHoldings(updated);
  return updated;
}

export function deleteHolding(id: string): Holding[] {
  const holdings = loadHoldings();
  const updated = holdings.filter((h) => h.id !== id);
  saveHoldings(updated);
  return updated;
}

export function applyPrices(
  holdings: Holding[],
  prices: Record<string, number | null>,
  timestamp: string,
): Holding[] {
  return holdings.map((h) => {
    if (!h.ticker || !(h.ticker in prices)) return h;
    return { ...h, currentPrice: prices[h.ticker], lastPriceUpdate: timestamp };
  });
}

export function computeHoldingValue(h: Holding): number {
  if (h.fixedValue !== null) return h.fixedValue;
  if (h.currentPrice !== null) return h.shares * h.currentPrice;
  return 0;
}

export function computeHoldingCost(h: Holding): number {
  if (h.fixedValue !== null) return 0; // no cost basis for state pensions
  return h.shares * h.avgCostPerShare;
}

export function computeSummary(holdings: Holding[]): PortfolioSummary {
  let bValue = 0, bCost = 0;
  let rValue = 0, rCost = 0;

  for (const h of holdings) {
    const v = computeHoldingValue(h);
    const c = computeHoldingCost(h);
    if (h.accountGroup === 'brokerage') {
      bValue += v; bCost += c;
    } else {
      rValue += v; rCost += c;
    }
  }

  const totalValue = bValue + rValue;
  const totalCost = bCost + rCost;
  const totalGainLoss = totalValue - totalCost;

  return {
    totalValue,
    totalCostBasis: totalCost,
    totalGainLoss,
    gainLossPct: totalCost > 0 ? totalGainLoss / totalCost : 0,
    brokerage: { value: bValue, costBasis: bCost, gainLoss: bValue - bCost },
    retirement: { value: rValue, costBasis: rCost, gainLoss: rValue - rCost },
  };
}
