export interface YahooPrice {
    date: Date;
    open: number;
    high: number;
    low: number;
    close: number;
    volume: number;
}

export async function getHistoricalPrices(
    yahooSymbol: string,
    startDate = "2025-11-01"
): Promise<YahooPrice[]> {
    const period1 = Math.floor(
        new Date(startDate).getTime() / 1000
    );

    const period2 = Math.floor(Date.now() / 1000);

    const url = new URL(
        `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(yahooSymbol)}`
    );

    url.searchParams.set("period1", String(period1));
    url.searchParams.set("period2", String(period2));
    url.searchParams.set("interval", "1d");

    const response = await fetch(url.toString(), {
        headers: {
            "User-Agent": "Mozilla/5.0",
        },
        signal: AbortSignal.timeout(15000),
    });

    if (!response.ok) {
        throw new Error(
            `Yahoo Finance request failed: HTTP ${response.status}`
        );
    }

    const data = await response.json();
    
    const result = data.chart?.result?.[0];

    if (!result || !result.timestamp) {
        throw new Error(
            `No historical data returned fo ${yahooSymbol}`
        );
    }

    const quotes = result.indicators?.quote?.[0];

    if (!quotes) {
        throw new Error("Yahoo Finance returned no price quotes");
    }

    const prices: YahooPrice[] = [];

    for (let i = 0; i < result.timestamp.length; i++) {
        const open = quotes.open?.[i];
        const high = quotes.high?.[i];
        const low = quotes.low?.[i];
        const close = quotes.close?.[i];
        const volume = quotes.volume?.[i];


        if (
            open == null ||
            high == null ||
            low == null ||
            close == null ||
            volume == null
        ) {
            continue;
        }

        const values = [open, high, low, close, volume];

        if (!values.every(Number.isFinite)) {
            continue;
        }

        prices.push({
            date: new Date(result.timestamp[i] * 1000),
            open,
            high,
            low,
            close,
            volume,
        });
    }

    return prices;
}