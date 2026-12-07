#!/usr/bin/env node
/**
 * Minimal zero-dependency Node 22 client querying WeightedShares' read-only
 * Streamable HTTP SEC EDGAR MCP endpoint (https://weightedshares.com/mcp).
 *
 * Usage:
 *   node examples/mcp_query.mjs AAPL
 */

const ticker = (process.argv[2] || "AAPL").toUpperCase();
const MCP_URL = "https://weightedshares.com/mcp";

async function main() {
  const res = await fetch(MCP_URL, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 1,
      method: "tools/call",
      params: {
        name: "get_company_buybacks_sbc",
        arguments: { ticker, period: "5y" },
      },
    }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} calling ${MCP_URL}`);
  const payload = await res.json();
  const text = payload?.result?.content?.[0]?.text;
  if (!text) throw new Error("Unexpected MCP response structure");
  const parsed = JSON.parse(text);
  console.log(`${parsed.ticker} (${parsed.name}) | CIK: ${parsed.cik} | As Of: ${parsed.asOf}`);
  console.log("Latest 10-K URL:", parsed?.freshness?.latestKnownAnnualFiling?.url || "N/A");
  console.log("Synced At:", parsed.syncedAt);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
