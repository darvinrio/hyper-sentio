# Function Glossary

This document provides a comprehensive reference for the functions available in `swentio-utils`.

## 💰 Price Functions (`price`)

| Function               | Location              | Description                                                  |
| :--------------------- | :-------------------- | :----------------------------------------------------------- |
| `getEthExchangeRate()` | `src/prices/price.ts` | Get token price in ETH (supports Token, string, TokenConfig) |
| `getUsdExchangeRate()` | `src/prices/price.ts` | Get token price in USD (supports Token, string, TokenConfig) |

## 💰 Price Helpers (`priceHelpers`)

| Function            | Location                | Description                  |
| :------------------ | :---------------------- | :--------------------------- |
| `getEthUsdPrice()`  | `src/prices/helpers.ts` | Get current ETH price in USD |
| `getBtcUsdPrice()`  | `src/prices/helpers.ts` | Get current BTC price in USD |
| `getBtcEthPrice()`  | `src/prices/helpers.ts` | Get BTC/ETH exchange rate    |
| `getHypeUsdPrice()` | `src/prices/helpers.ts` | Get HYPE token price in USD  |

## 💰 Price Utilities (`priceUtils`)

| Function                | Location              | Description                                               |
| :---------------------- | :-------------------- | :-------------------------------------------------------- |
| `getChainlinkPrice()`   | `src/prices/utils.ts` | Fetch price from Chainlink oracle with historical support |
| `getRedstonePrice()`    | `src/prices/utils.ts` | Fetch price from Redstone oracle with historical support  |
| `getSlot0Price()`       | `src/prices/utils.ts` | Get Uniswap V3 spot price from slot0                      |
| `getCurveOraclePrice()` | `src/prices/utils.ts` | Get oracle price from Curve stable swap pool              |
| `getRate()`             | `src/prices/utils.ts` | Generic rate provider function (Balancer, EarnAccountant) |
| `getBalancerRateApr()`  | `src/prices/utils.ts` | Calculate APR from Balancer rate provider                 |

## 📈 APR Functions (`apr`)

| Function   | Location         | Description                                                  |
| :--------- | :--------------- | :----------------------------------------------------------- |
| `getAPR()` | `src/apr/apr.ts` | Calculate APR (supports Token, string+decimals, TokenConfig) |

## 📈 APR Utilities (`aprUtils`)

| Function     | Location           | Description                                                |
| :----------- | :----------------- | :--------------------------------------------------------- |
| `bigD2Num()` | `src/apr/utils.ts` | Convert BigDecimal to number with specified decimal places |

## 📈 APR Helpers (`aprSum`)

| Function              | Location         | Description                                               |
| :-------------------- | :--------------- | :-------------------------------------------------------- |
| `sumAprOutputArray()` | `src/apr/sum.ts` | Sum multiple APR outputs (handles SINGLE and RANGE types) |

## 📈 APR Metadata (`aprMetadata`)

| Function          | Location              | Description                                                          |
| :---------------- | :-------------------- | :------------------------------------------------------------------- |
| `getMetadataId()` | `src/apr/metadata.ts` | Get APR metadata ID for tokens (supports Token, string, TokenConfig) |

## 🔄 Pendle Utilities (`pendleUtils`)

| Function         | Location              | Description                                              |
| :--------------- | :-------------------- | :------------------------------------------------------- |
| `getPTRate()`    | `src/pendle/utils.ts` | Calculate PT (Principal Token) to underlying asset ratio |
| `getYTPrice()`   | `src/pendle/utils.ts` | Calculate YT (Yield Token) price                         |
| `getPendleApr()` | `src/pendle/utils.ts` | Fetch historical Pendle market APR data from API         |

## 🛠️ Shared Utilities (`utils`)

| Function                     | Location              | Description                                            |
| :--------------------------- | :-------------------- | :----------------------------------------------------- |
| `getChainBlockAtTimestamp()` | `src/shared/utils.ts` | Get block number for any chain at specific timestamp   |
| `groupAndSumPoints()`        | `src/shared/utils.ts` | Group and aggregate point outputs by pointId           |
| `isTokenConfig()`            | `src/shared/utils.ts` | Type guard to check if object is TokenConfig           |
| `formatUnixTimestamp()`      | `src/shared/utils.ts` | Convert Unix timestamp to 'YYYY-MM-DD HH:mm:ss' format |
| `getStartOfHourTimestamp()`  | `src/shared/utils.ts` | Get timestamp for beginning of hour                    |

## 🎯 Points System (`points`)

| Function/Constant   | Location               | Description                                                |
| :------------------ | :--------------------- | :--------------------------------------------------------- |
| `HWHLP_INVARIANT`   | `src/shared/points.ts` | Default Hyperwave HLP point configuration                  |
| `HWHYPE_INVARIANT`  | `src/shared/points.ts` | Default Hyperwave HYPE point configuration                 |
| `HWHLP_CAMPAIGN()`  | `src/shared/points.ts` | Create customizable HWHLP campaign (rate: 1/24 per hour)   |
| `HWHYPE_CAMPAIGN()` | `src/shared/points.ts` | Create customizable HWHYPE campaign (rate: 50/24 per hour) |
