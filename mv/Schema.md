# MV Schemas

Documenting the Schema of the Materialized Views. Endpoints are generally `SELECT` statements from these MVs, so their schemas can be inferred from these MVs.

## Dimensional MVs

### `backing_v3`

| Column Name | Type | Description |
| :-------------------- | :--- | :---------- |
| `timestamp` | datetime | Timestamp of the data snapshot (UTC-4 hours offset) |
| `hype_rate` | number | HYPE token exchange rate |
| `vault_identifier` | string | Unique identifier for the vault (protocol_id) |
| `vault_exchange_rate` | number | Exchange rate of the vault's shares to underlying assets |
| `vault_apr_30d` | number | 30-day APR for the vault |
| `vault_apr_7d` | number | 7-day APR for the vault |
| `vault_last_supply` | number | Last recorded supply of vault shares |
| `vault_last_supply_usd` | number | Last recorded supply value in USD |
| `adjusted_vault_last_supply_usd` | number | Vault supply adjusted by exchange rate and HYPE rate (vault_last_supply × vault_exchange_rate × hype_rate) |
| `pos_protocol_id` | string | Protocol identifier for the position (backing asset) |
| `pos_exchange_rate` | number | Exchange rate for the position asset (adjusted for Morpho vaults and native tokens, 1 for Uni v3 LP) |
| `pos_apr_7d` | number | 7-day APR for the position |
| `pos_apr_30d` | number | 30-day APR for the position |
| `pos_weight` | number | Weight of position in vault (balance_usd / vault_last_supply_usd), aggregated sum |
| `balance` | number | Aggregated balance of the position |
| `balance_usd` | number | Aggregated balance value in USD |
| `component_apr` | number | Weighted average APR of position components (sum(apr × balance_usd) / sum(balance_usd)) |
| `pos_weighted_apr` | number | Position APR weighted by position weight, aggregated sum |
| `vault_total_indexed_tvl` | number | Total indexed TVL for vault (excludes hypercore_perp and hypercore_spot_usdc positions) |
| `vault_total_backing_apr` | number | Sum of all weighted APRs for the vault's backing positions |
| `vault_unbacked_tvl` | number | Unbacked TVL (vault_last_supply_usd - vault_total_indexed_tvl) |
| `hype_backing` | number | HYPE-denominated backing (vault_total_indexed_tvl / hype_rate) |
| `tvl_ratio` | number | Ratio of underlying backing to vault supply (vault_total_indexed_tvl / vault_last_supply_usd) |
| `prev_pos_exchange_rate` | number | Previous position exchange rate (lagged by 1 period) |
| `pos_growth` | number | Position growth (pos_weight × (pos_exchange_rate - prev_pos_exchange_rate)) |
| `total_pos_growth` | number | Sum of position growth across all positions for the vault at this timestamp |
| `sim_rate` | number | Simulated cumulative rate (exp(sum(log(1 + total_pos_growth)))) |

### `dimensional_stats`

| Column Name | Type | Description |
| :-------------------- | :--- | :---------- |
| `date` | datetime | Start of the 4-hour interval for the data snapshot (data bucketed into 4-hour intervals) |
| `protocol_id` | string | Unique identifier for the protocol/vault |
| `last_exchange_rate` | number | Most recent exchange rate for the protocol |
| `last_supply` | number | Most recent supply of protocol shares |
| `last_supply_usd` | number | Most recent supply value in USD |
| `last_annualized_apr` | number | Most recent annualized APR |
| `entries_in_day` | number | Number of data entries recorded in the day |
| `rate_close` | number | Closing exchange rate for the period |
| `rate_high` | number | Highest exchange rate in the period |
| `rate_low` | number | Lowest exchange rate in the period |
| `rate_open` | number | Opening exchange rate for the period |
| `date_prev` | datetime | Previous date/timestamp |
| `hour_1_day_ago` | datetime | Timestamp exactly 1 day ago |
| `hour_7_days_ago` | datetime | Timestamp exactly 7 days ago |
| `hour_30_days_ago` | datetime | Timestamp exactly 30 days ago |
| `last_exchange_rate_prev` | number | Exchange rate from previous period |
| `last_exchange_rate_1_day_ago` | number | Exchange rate from 1 day ago |
| `last_exchange_rate_7_days_ago` | number | Exchange rate from 7 days ago |
| `last_exchange_rate_30_days_ago` | number | Exchange rate from 30 days ago |
| `last_supply_usd_prev` | number | Supply USD value from previous period |
| `last_supply_usd_1_day_ago` | number | Supply USD value from 1 day ago |
| `last_supply_usd_7_days_ago` | number | Supply USD value from 7 days ago |
| `last_supply_usd_30_days_ago` | number | Supply USD value from 30 days ago |
| `max_rate_all_time` | number | Maximum exchange rate ever recorded |
| `max_rate_7d` | number | Maximum exchange rate in the last 7 days |
| `max_rate_30d` | number | Maximum exchange rate in the last 30 days |
| `rate_change_1d` | number | Rate change over 1 day (last_exchange_rate - last_exchange_rate_1_day_ago) |
| `rate_change_7d` | number | Rate change over 7 days (last_exchange_rate - last_exchange_rate_7_days_ago) |
| `rate_change_30d` | number | Rate change over 30 days (last_exchange_rate - last_exchange_rate_30_days_ago) |
| `apr_1d` | number | Annualized APR based on 1-day rate change |
| `apr_7d` | number | Annualized APR based on 7-day rate change |
| `apr_30d` | number | Annualized APR based on 30-day rate change |
| `log_return` | number | Log return for the current period (ln(last_exchange_rate / last_exchange_rate_prev)) |
| `log_return_1d` | number | Log return over 1 day (ln(last_exchange_rate / last_exchange_rate_1_day_ago)) |
| `drawdown_v_alltime` | number | Drawdown vs all-time high (last_exchange_rate - max_rate_all_time) |
| `drawdown_7d` | number | Drawdown vs 7-day high (last_exchange_rate - max_rate_7d) |
| `drawdown_30d` | number | Drawdown vs 30-day high (last_exchange_rate - max_rate_30d) |
| `drawdown_pct_alltime` | number | Drawdown percentage vs all-time high |
| `drawdown_pct_7d` | number | Drawdown percentage vs 7-day high |
| `drawdown_pct_30d` | number | Drawdown percentage vs 30-day high |
| `stddev_7d` | number | Standard deviation of log returns over 7 days |
| `annualized_7d_volatility` | number | Annualized volatility based on 7-day standard deviation (stddev_7d × sqrt(365)) |
| `stddev_30d` | number | Standard deviation of log returns over 30 days |
| `annualized_30d_volatility` | number | Annualized volatility based on 30-day standard deviation (stddev_30d × sqrt(365)) |
| `max_draw_down_all_time` | number | Maximum drawdown amount ever recorded |
| `max_draw_down_7d` | number | Maximum drawdown amount in the last 7 days |
| `max_draw_down_30d` | number | Maximum drawdown amount in the last 30 days |
| `max_draw_down_pct_all_time` | number | Maximum drawdown percentage ever recorded |
| `max_draw_down_pct_7d` | number | Maximum drawdown percentage in the last 7 days |
| `max_draw_down_pct_30d` | number | Maximum drawdown percentage in the last 30 days |

### `yield_balances`

| Column Name | Type | Description |
| :-------------------- | :--- | :---------- |
| `timestamp` | datetime | Timestamp of the balance snapshot |
| `protocol_id` | string | Protocol identifier for the position (e.g., morpho, aave, compound) |
| `sub_protocol_id` | string | Sub-protocol or market identifier within the protocol |
| `vault_name` | string | Name of the vault holding the position |
| `account` | string | Account address holding the balance |
| `apr_breakdown` | `APR_BREAKDOWN` | JSON/structured breakdown of APR components |
| `apr_total` | `APR_TOTAL` | JSON/structured total APR for the position |
| `balance` | number | Balance amount in native token units |
| `balance_usd` | number | Balance value in USD |
| `last_rate` | number | Last recorded exchange rate for the position |
| `last_apr` | number | Last recorded APR for the position |
| `vault_identifier` | string | Unique identifier for the vault (protocol_id) |
| `underlying` | string | Underlying asset type (e.g., 'hype', 'usdc') |

## Hyperwave MVs

### `<asset>_portfolio_account_latest`

| Column Name | Type | Description |
| :-------------------- | :--- | :---------- |
| `protocol_id` | string | Protocol identifier for the position |
| `sub_protocol_id` | string | Sub-protocol or market identifier within the protocol |
| `account` | string | Account address holding the portfolio |
| `latest_usd_balance` | number | Most recent total USD balance across all positions |
| `latest_balance` | number | Most recent balance in native token units |
| `latest_balance_breakdown` | `SUPPLY_BREAKDOWN` | JSON breakdown of balances by position type |
| `points` | `POINTS_BREAKDOWN` | JSON breakdown of points by point type |
| `last_update_timestamps` | datetime | Timestamps of the last balance update |

### `<asset>_portfolio_protocol_latest`

| Column Name | Type | Description |
| :-------------------- | :--- | :---------- |
| `protocol_id` | string | Protocol identifier for the position |
| `sub_protocol_id` | string | Sub-protocol or market identifier within the protocol |
| `last_update_timestamp` | datetime | Timestamp of the last protocol state update |
| `last_updated_total_supply` | number | Most recent total supply of the protocol token |
| `last_updated_exchange_rate` | number | Most recent exchange rate for the protocol |
| `last_updated_supply_usd` | number | Most recent total supply value in USD |
| `supply_breakdown` | `SUPPLY_BREAKDOWN` | JSON breakdown of supply by component |
| `last_rate_update_timestamp` | datetime | Timestamp of the last exchange rate update |
| `last_updated_apr` | number | Most recent APR value for the protocol |
| `apr_total` | `APR_TOTAL` | JSON/structured total APR including all components |
| `apr_breakdown` | `APR_BREAKDOWN` | JSON breakdown of APR by component |

Note:

Historical MVs follow the same schema as their `_latest` counterparts, with the addition of a `date` column for time-based aggregation. Within each date period:

- **Points**: Aggregated (summed) across the period
- **Other columns**: Last recorded values within the period

## Column Types

### `APR_BREAKDOWN`

```json
[
  {
    "aprType": "SINGLE",
    "apr": "number",
    "aprMetadata": "string"
  }
]
```

sample:

```json
[
  {
    "aprType": "SINGLE",
    "apr": 6.5288,
    "aprMetadata": "0xb5b575e402c7c19def8661069c39464c8bf3297b638e64d841b09a4eb2807de5"
  }
]
```

### `APR_TOTAL`

```json
{
  "apr": "number",
  "aprType": "string"
}
```

sample:

```json
{
  "apr": 6.5288,
  "aprType": "SINGLE"
}
```

### `SUPPLY_BREAKDOWN`

```json
[
  {
    "token": "string",
    "symbol": "string",
    "native": "number",
    "usd": "number"
  }
]
```

sample:

```json
[
  {
    "token": "0x2c910F67DbF81099e6f8e126E7265d7595DC20aD",
    "symbol": "hyUSDT",
    "native": "243.725072",
    "usd": "258.511628393168"
  },
  {
    "token": "0x9FD7466f987Fd4C45a5BBDe22ED8aba5BC8D72d1",
    "symbol": "hwHLP",
    "native": "528.809926",
    "usd": "605.090229015574"
  }
]
```

### `POINTS_BREAKDOWN`

```json
[
  {
    "point_id": "string",
    "points": "number"
  }
]
```

sample:

```json
[
  {"point_id":"wave_s2","points":"261.094124320416666666"},
  {"point_id":"wave_s3","points":"0"}
]
```
