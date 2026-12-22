"use client";

import { useEffect, useMemo, useState } from "react";

type Stock = {
    symbol: string;
    companyName: string;
    market: string;
    currency: string;
    score: number;
    label: string;
    fundamentalsScore: number;
    valuationScore: number;
    technicalScore: number;
    analysisStatus: string;
    missingData: string[];
    currentPrice: number | null;
    previousClose: number | null;
    dailyChange: number | null;
    dailyChangePercent: number | null;
    pricesUpdatedAt: string | null;
    technical: {
      close: number;
      sma20: number | null;
      sma50: number | null;
      sma200: number | null;
      rsi14: number | null;
      macd: number | null;
      macdSignal: number | null;
    } | null;
    historicalPriceCount: number;
};

type ScreenerResponse = {
  count: number;
  results: Stock[];
};

export default function Home() {
  const [stocks, setStocks] = useState<Stock[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    async function fetchStocks() {
      try {
        const response = await fetch("/api/screener?limit=100");

        if (!response.ok) {
          throw new Error("Failed to load stock data");
        }

        const data: ScreenerResponse = await response.json();

        setStocks(data.results);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong"
        );
      } finally {
        setLoading(false);
      }
    }

    fetchStocks();
  }, []);

  const filteredStocks = useMemo(() => {
    return stocks.filter((stock) =>
      `${stock.symbol} ${stock.companyName}`
          .toLowerCase()
          .includes(search.toLowerCase())
    );
  }, [stocks, search]);

  const averageScore =
    stocks.length > 0
      ? Math.round(
          stocks.reduce((total, stock) => total + stock.score, 0) /
              stocks.length
      )
    : 0;

  const partialCount = stocks.filter(
      (stock) => stock.analysisStatus === "partial"
  ).length;

  function formatPrice(price: number | undefined, currency = "SEK") {
    if (price === undefined || !Number.isFinite(price)) return "-";

    return new Intl.NumberFormat("sv-SE", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(price);
  }

  function formatChange(value: number | null) {
    if (value === null || !Number.isFinite(value)) return "-";

    const formatted = Math.abs(value).toFixed(2);

    if (value > 0) return `+${formatted}`;
    if (value < 0) return `-${formatted}`;

    return "0.00";
  }

  function formatUpdateDate(value: string | null) {
    if (!value) return "Not available";

    return new Date(value).toLocaleDateString("sv-SE");
  }

  function getScoreColor(score: number) {
    if (score >= 80) return "text-emerald-600 bg-emerald-50";
    if (score >= 65) return "text-green-600 bg-green-50";
    if (score >= 50) return "text-amber-600 bg-amber-50";
    return "text-red-500 bg-red-50";
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">

      {/* Sidebare */}
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 border-r border-slate-200 bg-white lg:block">

        <div className="flex h-20 items-center gap-3 border-b border-slate-100 px-7">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-lg font-bold text-white">
            I
          </div>

          <div>
            <h1 className="text-xl font-bold tracking-tight">
              InvestAI
            </h1>
            <p className="text-xs text-slate-400">
              Smart stock analysis
            </p>
          </div>
        </div>

        <nav className="space-y-2 p-5">

          <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Workspace
          </p>

          <a 
            href="#overview"
            className="flex items-center gap-3 rounded-xl bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-700"
          >
            <span>▦</span>
            Overview
          </a>

          <a 
            href="#screener"
            className="flex items-center gap-3 rounded-xl px-4 py-3 text-slate-600 transition hover:bg-slate-50"
          >
            <span>⌕</span>
            Stock Screener
          </a>

          <a 
            href="#market"
            className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-600 transition hover:bg-slate-50"
          >
            <span>◷</span>
            Market Analysis
          </a>

          <div className="my-6 border-t border-slate-100" />

          <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            System
          </p>

          <a 
            href="#data"
            className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-600 transition hover:bg-slate-50"
          >
            <span>⚙</span>
            Data Status
          </a>
        </nav>

        <div className="absolute bottom-5 left-5 right-5 rounded-xl bg-slate-50 p-4">
          <p className="text-sm font-semibold">
            InvestAI Platform
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Swedish stock market
          </p>
        </div>

      </aside>

      {/* Main content */}
      <main className="lg:ml-64">

        {/* Header */}
        <header className="flex h-20 items-center justify-between border-b border-slate-200 bg-white px-5 sm:px-8">

          <div>
            <h2 className="text-lg font-bold">
              Dashboard
            </h2>
            <p className="text-xs text-slate-500">
              Your investment overview
            </p>
          </div>

          <div className="flex items-center gap-3">
            ● System online
          </div>

          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
            IA
          </div>

        </header>

        <div className="space-y-8 p-5 sm:p-8">

          {/** Welcome */}
          <section id="overview">
            <p className="text-sm font-medium text-blue-600">
              STOCK MARKET INTELLIGENCE
            </p>

            <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
              Welcome to InvestAI
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Analyze Swedish stocks using technical and fundamental indicators.
            </p>
          </section>

          {/** KPI Cards */}
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">
                Stocks analyzed
              </p>

              <p className="mt-3 text-3xl font-bold">
                {loading ? "-" : stocks.length}
              </p>

              <p className="mt-2 text-xs text-slate-400">
                Swedish listed stocks
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">
                Average InvestAI score
              </p>

              <p className="mt-3 text-3xl font-bold text-blue-600">
                {loading ? "-" : `${averageScore}/100`}
              </p>

              <p className="mt-2 text-xs text-slate-400">
                Based on available indicators
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">
                Historical price records
              </p>

              <p className="mt-3 text-3xl font-bold">
                {loading
                  ? "-"
                  : stocks.reduce(
                    (total, stock) =>
                      total + stock.historicalPriceCount,
                    0
                  )}
              </p>

              <p className="mt-2 text-xs text-slate-400">
                Stored in database
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">
                Partial analyses
              </p>

              <p className="mt-3 text-3xl font-bold text-amber-600">
                {loading ? "-" : partialCount}
              </p>

              <p className="mt-2 text-xs text-slate-400">
                Missing fundamental data
              </p>
            </div>

          </section>

          {/** Screener */}
          <section id="screener" className="rounded-2xl border border-slate-200 bg-white shadow-sm">

            <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center">

              <div>
                <h2 className="text-lg font-bold">
                  Stock Screener
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Ranked by InvestAI score
                </p>
              </div>

              <input 
                type="text"
                placeholder="Search stocks..."
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none transition focus:border-blue-500 focus-ring-2 focus:ring-blue-100 sm:w-64"
              />

            </div>

            {error && (
              <div className="m-5 rounded-xl bg-red-50 p-4 text-sm text-red-600">
                {error}
              </div>
            )}

            <div className="overflow-x-auto">

              <table className="w-full text-left text-sm">

                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-4">Company</th>
                    <th className="px-5 py-4">Latest price</th>
                    <th className="px-5 py-4">Daily change</th>
                    <th className="px-5 py-4">Score</th>
                    <th className="px-5 py-4">RSI</th>
                    <th className="px-5 py-4">MACD</th>
                    <th className="px-5 py-4">Analysis</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">

                  {loading && (
                    <tr>
                      <td
                        colSpan={7}
                        className="px-5 py-10 text-center text-slate-500"
                      >
                        Loading stock data...
                      </td>
                    </tr>
                  )}

                  {!loading &&
                    !error &&
                    filteredStocks.map((stock) => (

                      <tr
                        key={stock.symbol}
                        className="transition hover:bg-slate-50"
                      >

                        <td className="px-5 py-4">
                          <a 
                            href={`/stocks/${encodeURIComponent(stock.symbol)}`}
                            className="font-semibold text-blue-600 hover:text-blue-800 hover:undeline"
                          >
                            {stock.symbol}
                          </a>

                          <p className="mt-1 text-xs text-slate-500">
                            {stock.companyName}
                          </p>
                        </td>

                        <td className="px-5 py-4 font-medium">
                          <p className="font-semibold">
                            {formatPrice(
                              stock.currentPrice ?? stock.technical?.close ?? undefined,
                              stock.currency
                            )}
                          </p>

                          <p className="mt-1 text-xs text-slate-400">
                            Updated: {formatUpdateDate(stock.pricesUpdatedAt)}
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          {stock.dailyChangePercent !== null ? (
                            <div>
                              <span
                                className={`font-semibold ${
                                  stock.dailyChangePercent > 0
                                    ? "text-emerald-600"
                                    : stock.dailyChangePercent < 0
                                      ? "text-red-600"
                                      : "text-slate-500"
                                }`}
                              >
                                {formatChange(stock.dailyChange)} SEK
                              </span>

                              <p
                                className={`mt-1 text-xs font-medium ${
                                  stock.dailyChangePercent > 0
                                    ? "text-emerald-600"
                                    : stock.dailyChangePercent < 0
                                      ? "text-red-600"
                                      : "text-slate-500"
                                }`}
                              >
                                {formatChange(stock.dailyChangePercent)}%
                              </p>
                            </div>
                          ) : (
                            "-"
                          )}
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`rounded-lg px-3 py-1.5 font-bold ${getScoreColor(stock.score)}`}
                          >
                            {stock.score}/100
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          {stock.technical?.rsi14?.toFixed(1) ?? "-"}
                        </td>

                        <td className="px-5 py-4">
                          {stock.technical?.macd?.toFixed(2) ?? "-"}
                        </td>

                        <td className="px-5 py-4">
                          <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                            Partial
                          </span>
                        </td>

                      </tr>

                    ))
                  }

                  {!loading &&
                    !error &&
                    filteredStocks.length === 0 && (
                      <tr>
                        <td
                          colSpan={7}
                          className="px-5 py-10 text-center text-slate-500"
                        >
                          No stocks found.
                        </td>
                      </tr>
                    )
                  }

                </tbody>

              </table>

            </div>

            <div className="border-t border-slate-100 px-5 py-4 text-xs text-slate-400">
              Showing {filteredStocks.length} of {stocks.length} stocks
            </div>

          </section>

          {/** Data status */}
          <section id="data" className="grid gap-4 md:grid-cols-2">

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

              <h3 className="font-bold">
                Dada availablity
              </h3>

              <div className="mt-5 space-y-4">

                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-600">
                    Historical prices
                  </span>
                  <span className="font-semibold text-emerald-600">
                    Available
                  </span>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-600">
                    Technical indicators
                  </span>
                  <span className="font-semibold text-emerald-600">
                    Available
                  </span>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-600">
                    Fundamental metrics
                  </span>
                  <span className="font-semibold text-amber-600">
                    Missing
                  </span>
                </div>

              </div>

            </div>

            <div id="market" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

              <h3 className="font-bold">
                Market information
              </h3>

              <p className="mt-4 text-sm text-slate-500">
                Market: NASDAQ Stockholm
              </p>

              <p className="mt-2 text-sm text-slate-500">
                Currency: SEK
              </p>

              <p className="mt-2 text-sm text-slate-500">
                Data source: Yahoo Finance historical prices
              </p>

            </div>

          </section>

          <footer className="border-t border-slate-200 py-5 text-center text-xs text-slate-400">
            InvestAI © 2026 · Stock analysis platform
          </footer>

        </div>

      </main>
    </div>
  );
}