import YahooFinance from "yahoo-finance2";

const yahooFinance = new YahooFinance();

async function testYahooDirectly() {
    const symbol = "VOLV-B.ST";

    const period1 = Math.floor(
        new Date("2025-11-01").getTime() / 1000
    );

    const period2 = Math.floor(Date.now() / 1000);

    console.log("Start timestamp:", period1);
    console.log("End timestamp:", period2);
    console.log("Current date:", new Date().toISOString());

    const url = new URL(
        `https://query1.finance.yahoo.com/v8/finance/chart/${symbol}`
    );

    url.searchParams.set("period1", String(period1));
    url.searchParams.set("period2", String(period2));
    url.searchParams.set("interval", "1d");

    console.log("Request URL:", url.toString());

    try {
        const response = await fetch(url.toString());

        console.log("HTTP status:", response.status);

        const data = await response.json();

        if (!response.ok) {
            console.log("API error:", data);
            return;
        }

        const result = data.chart?.result?.[0];

        console.log("Company:", result?.meta?.longName);
        console.log("Currency:", result?.meta?.currency);
        console.log("Price records:", result?.timestamp?.length ?? 0);

    } catch (error) {
        console.error("Direct Yahoo Finance test failed:", error);
    }
}

testYahooDirectly();