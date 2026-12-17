import { timeStamp } from "console";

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

export interface LatestYahooPrice {
    symbol: string;
    price: number;
    previousClose: number;
    change: number;
    changePercent: number;
    date: Date;
}

export async function getLatestPrice(
    yahooSymbol: string
): Promise<LatestYahooPrice> {
    const url = new URL(
        `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(yahooSymbol)}`
    );

    url.searchParams.set("range", "5d");
    url.searchParams.set("interval", "1d");

    const response = await fetch(url.toString(), {
        headers: {
            "User-Agent": "Mozilla/5.0",
        },
        cache: "no-store",
        signal: AbortSignal.timeout(15000),
    });

    if (!response.ok) {
        throw new Error(
            `Yahoo Finance request failed: HTTP ${response.status}`
        );
    }

    const data = await response.json();
    const result = data.chart?.result?.[0];

    if (!result?.timestamp?.length) {
        throw new Error(`No price data found for ${yahooSymbol}`);
    }

    const quotes = result.indicators?.quote?.[0];
    const closes = quotes?.close ?? [];

    const validPrices = closes
        .map((close: number | null, index: number) => ({
            close,
            timestamp: result.timestamp[index],
        }))
        .filter(
            (item: { close: number | null; timestamp: number }) =>
                item.close !== null &&
                Number.isFinite(item.close)
        );

    if (validPrices.length === 0) {
        throw new Error(`No valid closing prices for ${yahooSymbol}`);
    }

    const latest = validPrices[validPrices.length - 1];
    const previous = validPrices[validPrices.length - 2];

    const price = latest.close as number;
    const previousClose = previous?.close as number | undefined;

    const change = previousClose !== undefined
        ? price - previousClose
        : 0;

    const changePercent = previousClose
        ? (change / previousClose) * 100
        : 0;

    return {
        symbol: yahooSymbol,
        price,
        previousClose: previousClose ?? price,
        change,
        changePercent,
        date: new Date(latest.timestamp * 1000),
    };
}