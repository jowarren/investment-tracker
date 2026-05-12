import type { Holding } from './types';

function h(
  id: string,
  accountName: string,
  accountGroup: 'brokerage' | 'retirement',
  owner: string,
  ticker: string | null,
  shares: number,
  avgCostPerShare: number,
  assetType: string,
  notes = '',
  fixedValue: number | null = null,
): Holding {
  return {
    id,
    accountName,
    accountGroup,
    owner,
    ticker,
    shares,
    avgCostPerShare,
    currentPrice: null,
    fixedValue,
    assetType,
    notes,
    lastPriceUpdate: null,
  };
}

// Seed data extracted from "Copy of Huge Tracker.xlsx"
// Shares and avgCostPerShare are from the Excel; update with real values in the app.
export const SEED_HOLDINGS: Holding[] = [
  // ── Joel's Brokerage (Charles Schwab) ─────────────────────────────────────
  h('j-amd',  'Joel (CS Brokerage)', 'brokerage', 'Joel', 'AMD',  1, 150.00,   'Stock'),
  h('j-ampx', 'Joel (CS Brokerage)', 'brokerage', 'Joel', 'AMPX', 2, 250.00,   'Stock'),
  h('j-asts', 'Joel (CS Brokerage)', 'brokerage', 'Joel', 'ASTS', 3, 78.23,    'Stock'),
  h('j-byrn', 'Joel (CS Brokerage)', 'brokerage', 'Joel', 'BYRN', 4, 94.90,    'Stock'),
  h('j-cdre', 'Joel (CS Brokerage)', 'brokerage', 'Joel', 'CDRE', 5, 84.39,    'Stock'),
  h('j-cron', 'Joel (CS Brokerage)', 'brokerage', 'Joel', 'CRON', 1, 464.28,   'Stock'),
  h('j-dis',  'Joel (CS Brokerage)', 'brokerage', 'Joel', 'DIS',  2, 253.31,   'Stock'),
  h('j-fly',  'Joel (CS Brokerage)', 'brokerage', 'Joel', 'FLY',  3, 182.99,   'Stock'),
  h('j-glw',  'Joel (CS Brokerage)', 'brokerage', 'Joel', 'GLW',  4, 147.83,   'Stock'),
  h('j-grnt', 'Joel (CS Brokerage)', 'brokerage', 'Joel', 'GRNT', 5, 126.73,   'Stock'),
  h('j-gwh',  'Joel (CS Brokerage)', 'brokerage', 'Joel', 'GWH',  1, 676.00,   'Stock'),
  h('j-infy', 'Joel (CS Brokerage)', 'brokerage', 'Joel', 'INFY', 2, 359.17,   'Stock'),
  h('j-ko',   'Joel (CS Brokerage)', 'brokerage', 'Joel', 'KO',   3, 253.56,   'Stock'),
  h('j-lunr', 'Joel (CS Brokerage)', 'brokerage', 'Joel', 'LUNR', 4, 200.76,   'Stock'),
  h('j-ogi',  'Joel (CS Brokerage)', 'brokerage', 'Joel', 'OGI',  5, 169.08,   'Stock'),
  h('j-onds', 'Joel (CS Brokerage)', 'brokerage', 'Joel', 'ONDS', 1, 887.73,   'Stock'),
  h('j-qs',   'Joel (CS Brokerage)', 'brokerage', 'Joel', 'QS',   2, 465.04,   'Stock'),
  h('j-sidu', 'Joel (CS Brokerage)', 'brokerage', 'Joel', 'SIDU', 3, 324.14,   'Stock'),
  h('j-sls',  'Joel (CS Brokerage)', 'brokerage', 'Joel', 'SLS',  4, 253.69,   'Stock'),
  h('j-teva', 'Joel (CS Brokerage)', 'brokerage', 'Joel', 'TEVA', 5, 211.42,   'Stock'),
  h('j-tlry', 'Joel (CS Brokerage)', 'brokerage', 'Joel', 'TLRY', 1, 1099.45,  'Stock'),
  h('j-jepq', 'Joel (CS Brokerage)', 'brokerage', 'Joel', 'JEPQ', 2, 570.90,   'ETF'),

  // ── Wally's Brokerage (Charles Schwab) ────────────────────────────────────
  h('w-bbai',  'Wally (CS Brokerage)', 'brokerage', 'Joel', 'BBAI',  3, 394.71,  'Stock'),
  h('w-vxus',  'Wally (CS Brokerage)', 'brokerage', 'Joel', 'VXUS',  4, 306.62,  'ETF'),
  h('w-swdsx', 'Wally (CS Brokerage)', 'brokerage', 'Joel', 'SWDSX', 5, 253.77,  'Mutual Fund'),
  h('w-swisx', 'Wally (CS Brokerage)', 'brokerage', 'Joel', 'SWISX', 1, 1311.18, 'Mutual Fund'),
  h('w-swtsx', 'Wally (CS Brokerage)', 'brokerage', 'Joel', 'SWTSX', 2, 676.76,  'Mutual Fund'),

  // ── Ally Invest ───────────────────────────────────────────────────────────
  h('a-voog', 'Ally Invest', 'brokerage', 'Joel', 'VOOG', 3, 465.29, 'ETF'),
  h('a-vti',  'Ally Invest', 'brokerage', 'Joel', 'VTI',  4, 359.55, 'ETF'),
  h('a-vwo',  'Ally Invest', 'brokerage', 'Joel', 'VWO',  5, 296.11, 'ETF'),
  h('a-vxus', 'Ally Invest', 'brokerage', 'Joel', 'VXUS', 1, 1522.90,'ETF'),

  // ── HSA Invest (Navia) ────────────────────────────────────────────────────
  h('hsa-voo',   'HSA Invest (Navia)', 'brokerage', 'Joel', 'VOO',   2, 782.62, 'ETF',         'HSA invested'),
  h('hsa-vfiax', 'HSA Invest (Navia)', 'brokerage', 'Joel', 'VFIAX', 3, 535.86, 'Mutual Fund', 'HSA invested'),
  h('hsa-vigax', 'HSA Invest (Navia)', 'brokerage', 'Joel', 'VIGAX', 4, 412.48, 'Mutual Fund', 'HSA invested'),

  // ── ICF (e-Trade) ─────────────────────────────────────────────────────────
  h('icf-icfi', 'ICF Stock (e-Trade)', 'brokerage', 'Christine', 'ICFI', 5, 338.46, 'Stock', 'Christine preferred stock'),

  // ── Retirement: State Plans (no ticker) ───────────────────────────────────
  h('ret-pers2', 'PERS 2 (WA Gov)', 'retirement', 'Joel', null, 0, 0, 'State Pension', 'Washington PERS 2', 25000),
  h('ret-dcp',   'DCP (WA Gov)',    'retirement', 'Joel', null, 0, 0, 'Deferred Comp', 'Deferred Compensation', 20000),

  // ── CS Traditional IRA ────────────────────────────────────────────────────
  h('ira-dhtax', 'CS Trad IRA', 'retirement', 'Joel', 'DHTAX', 1, 150.00, 'Mutual Fund', 'Diamond Hill Select'),

  // ── CS Roth IRA (managed - CS SMP) ───────────────────────────────────────
  h('roth-dxj',  'CS Roth IRA', 'retirement', 'Joel', 'DXJ',  2, 250.00,  'ETF',         'CS SMP'),
  h('roth-ewj',  'CS Roth IRA', 'retirement', 'Joel', 'EWJ',  3, 78.23,   'ETF',         'CS SMP'),
  h('roth-fcom', 'CS Roth IRA', 'retirement', 'Joel', 'FCOM', 4, 94.90,   'ETF',         'CS SMP'),
  h('roth-fdis', 'CS Roth IRA', 'retirement', 'Joel', 'FDIS', 5, 84.39,   'ETF',         'CS SMP'),
  h('roth-feny', 'CS Roth IRA', 'retirement', 'Joel', 'FENY', 1, 464.28,  'ETF',         'CS SMP'),
  h('roth-fhlc', 'CS Roth IRA', 'retirement', 'Joel', 'FHLC', 2, 253.31,  'ETF',         'CS SMP'),
  h('roth-fidu', 'CS Roth IRA', 'retirement', 'Joel', 'FIDU', 3, 182.99,  'ETF',         'CS SMP'),
  h('roth-fncl', 'CS Roth IRA', 'retirement', 'Joel', 'FNCL', 4, 147.83,  'ETF',         'CS SMP'),
  h('roth-fsta', 'CS Roth IRA', 'retirement', 'Joel', 'FSTA', 5, 126.73,  'ETF',         'CS SMP'),
  h('roth-ftec', 'CS Roth IRA', 'retirement', 'Joel', 'FTEC', 1, 268.37,  'ETF',         'CS SMP'),
  h('roth-gldm', 'CS Roth IRA', 'retirement', 'Joel', 'GLDM', 2, 93.49,   'ETF',         'CS SMP'),
  h('roth-hezu', 'CS Roth IRA', 'retirement', 'Joel', 'HEZU', 3, 46.70,   'ETF',         'CS SMP'),
  h('roth-iefa', 'CS Roth IRA', 'retirement', 'Joel', 'IEFA', 4, 190.17,  'ETF',         'CS SMP'),
  h('roth-iemg', 'CS Roth IRA', 'retirement', 'Joel', 'IEMG', 5, 152.14,  'ETF',         'CS SMP'),
  h('roth-pdbc', 'CS Roth IRA', 'retirement', 'Joel', 'PDBC', 1, 760.69,  'ETF',         'CS SMP'),
  h('roth-rwr',  'CS Roth IRA', 'retirement', 'Joel', 'RWR',  2, 380.35,  'ETF',         'CS SMP'),
  h('roth-spsm', 'CS Roth IRA', 'retirement', 'Joel', 'SPSM', 3, 253.56,  'ETF',         'CS SMP'),
  h('roth-vea',  'CS Roth IRA', 'retirement', 'Joel', 'VEA',  4, 190.17,  'ETF',         'CS SMP'),
  h('roth-vgk',  'CS Roth IRA', 'retirement', 'Joel', 'VGK',  5, 152.14,  'ETF',         'CS SMP'),
  h('roth-vpl',  'CS Roth IRA', 'retirement', 'Joel', 'VPL',  1, 760.69,  'ETF',         'CS SMP'),
  h('roth-vv',   'CS Roth IRA', 'retirement', 'Joel', 'VV',   2, 380.35,  'ETF',         'CS SMP'),

  // ── Vanguard 401k ─────────────────────────────────────────────────────────
  h('v401-vitax', 'Vanguard 401k', 'retirement', 'Christine', 'VITAX', 3, 253.56, 'Mutual Fund'),

  // ── Fidelity Roth IRA ─────────────────────────────────────────────────────
  h('fid-fskax', 'Fidelity Roth IRA', 'retirement', 'Christine', 'FSKAX', 4, 0, 'Mutual Fund'),
];
