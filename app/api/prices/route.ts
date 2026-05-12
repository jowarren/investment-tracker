import { NextRequest } from 'next/server';

// Yahoo Finance v8 chart endpoint — no auth required, one request per symbol.
// We fire them all in parallel so the total time is ~1 request's latency.

async function fetchPrice(symbol: string): Promise<number | null> {
  try {
    const url = `https://query2.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?interval=1d&range=1d`;
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36',
        Accept: 'application/json',
      },
      next: { revalidate: 0 },
    });
    if (!res.ok) return null;
    const data = await res.json();
    const price =
      data?.chart?.result?.[0]?.meta?.regularMarketPrice ??
      data?.chart?.result?.[0]?.meta?.chartPreviousClose ??
      null;
    return typeof price === 'number' ? price : null;
  } catch {
    return null;
  }
}

export async function GET(req: NextRequest) {
  const tickers = req.nextUrl.searchParams.get('tickers') ?? '';
  if (!tickers.trim()) {
    return Response.json({ prices: {} });
  }

  const symbols = tickers
    .split(',')
    .map((t) => t.trim().toUpperCase())
    .filter(Boolean);

  // Fire all requests in parallel
  const results = await Promise.all(symbols.map((sym) => fetchPrice(sym)));

  const prices: Record<string, number | null> = {};
  for (let i = 0; i < symbols.length; i++) {
    prices[symbols[i]] = results[i];
  }

  return Response.json({ prices, timestamp: new Date().toISOString() });
}
