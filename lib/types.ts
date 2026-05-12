export type AccountGroup = 'brokerage' | 'retirement';

export interface Holding {
  id: string;
  accountName: string;
  accountGroup: AccountGroup;
  owner: string;
  ticker: string | null;         // null for fixed-value accounts (PERS 2, DCP)
  shares: number;
  avgCostPerShare: number;
  currentPrice: number | null;   // fetched from Yahoo Finance
  fixedValue: number | null;     // manual dollar value for no-ticker accounts
  assetType: string;
  notes: string;
  lastPriceUpdate: string | null;
}

export interface PriceMap {
  [ticker: string]: number | null;
}

export interface GroupSummary {
  value: number;
  costBasis: number;
  gainLoss: number;
}

export interface PortfolioSummary {
  totalValue: number;
  totalCostBasis: number;
  totalGainLoss: number;
  gainLossPct: number;
  brokerage: GroupSummary;
  retirement: GroupSummary;
}
