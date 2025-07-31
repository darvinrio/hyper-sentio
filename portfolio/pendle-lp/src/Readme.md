# Pendle Utils

## Historical Market Data - `getHistoricalMarketData`

```ts
// Example of how to call the function and handle the response or any errors.
async function main() {
  // Define the parameters for the API request.
  const chainId = 1;
  const address = "0xC5ECdAfBEDe3c8436C9C09E60bFFaC3731A9B28E";
  const queryParams = {
    time_frame: "hour",
    timestamp_start: "2025-06-12 00:00:00",
    timestamp_end: "2025-07-17 00:00:00",
  };

  try {
    const marketData = await getHistoricalMarketData(
      chainId,
      address,
      queryParams,
    );
    console.log("API Response:", marketData);
  } catch (error) {
    console.error("Failed to fetch market data:", error);
  }
}

// Run the main function.
main();
```
