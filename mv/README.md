# Materialized View (MV) and Endpoint Documentation

This is the documentation for the materialized views (MVs) and endpoints that are powering various data on Hyperwave and Dimensional dashboards, as well as Swell.
The `Processor` is the processor where the respective MV or Endpoint is stored.

## MVs

### Dimensional MVs

The following MVs power the Dimensional Dashboard

| MV Name               | Processor             | Description                                                                                       |
| :-------------------- | :-------------------- | :------------------------------------------------------------------------------------------------ |
| `backing_v3`          | `dimensional_dash_v2` | Breakdown of backing by each vault                                                                |
| `dimensional_stats`   | `dimensional_dash_v2` | KPIs of each vault. Utilized by Backing MV for vault's TVL and exchange rates to compare coverage |
| `yield_balances_v3`   | `dimensional_dash_v2` | Breakdown of DeFi positions on a wallet level for each of the vault                               |
| `dimensional_stats`   | `dimensional_dash`    | Copy of dimensional_stats, powers the landing page of dimensional dashboard                       |
| `dimensional_stats_2` | `dimensional_dash`    | 2nd Copy of dimensional_stats, backup and acts as staging to update the dimensional dashboard     |

### Hyperwave MVs

The following MVs power the Hyperwave Portfolio Page
Each asset has its own set of MVs
Only hwHLP will be covered, hwHYPE and hwUSD can be derived by simply replacing hwHLP in the respective processors

| MV Name                         | Processor        | Description                                                                                      |
| :------------------------------ | :--------------- | :----------------------------------------------------------------------------------------------- |
| `endpoint_account_latest_mv`    | `hwhlp_999`      | Latest state of each wallet address                                                              |
| `endpoint_account_latest_mv_2`  | `hwhlp_999`      | 2nd Copy of endpoint_account_latest_mv, backup and acts as staging to update the portfolio page  |
| `endpoint_protocol_latest_mv`   | `hwhlp_999`      | Latest state of the protocol integrations                                                        |
| `endpoint_protocol_latest_mv_2` | `hwhlp_999`      | 2nd Copy of endpoint_protocol_latest_mv, backup and acts as staging to update the portfolio page |
| `account_historical_mv_staging` | `hwhlp_999_dash` | Historical version of endpoint_account_latest_mv                                                 |

### Swell MVs

The following MVs power the miscellaneous metrics on the Swell

| MV Name              | Processor      | Description                            |
| :------------------- | :------------- | :------------------------------------- |
| `swellchain_tx_fees` | `swell_supply` | Aggregates daily tx fees on Swellchain |

## Endpoints

### Dimensional Endpoints

The following Endpoints power the Dimensional Dashboard

| Endpoint Name         | Processor             | Description                                                           |
| :-------------------- | :-------------------- | :-------------------------------------------------------------------- |
| `dim_vault_state`     | `dimensional_dash_v2` | Historical State of each vault, consisting of KPIs                    |
| `dim_vault_positions` | `dimensional_dash_v2` | Historical Underlying Positions of each vault                         |
| `dim_stats`           | `dimensional_dash`    | Landing page version of Dimensional Dashboard                         |
| `dim_stats_staging`   | `dimensional_dash`    | Staging endpoint for staging deployment of Dimensional Dashboard      |

### Hyperwave Endpoints

The following Endpoints power the Hyperwave Portfolio Page
Similar to MVs, each asset has its own set of endpoints
Only hwHLP will be covered, hwHYPE and hwUSD can be derived by simply replacing hwHLP in the respective processors

| Endpoint Name                         | Processor        | Description                                                                          |
| :------------------------------------ | :--------------- | :----------------------------------------------------------------------------------- |
| `protocol_latest_endpoint_staging`    | `hwhlp_999`      | Staging endpoint that returns protocol tvl and apr for portfolio integrations        |
| `account_latest_endpoint_staging`     | `hwhlp_999`      | Staging endpoint that returns user balances and points for portfolio integrations    |
| `protocol_latest_endpoint`            | `hwhlp_999`      | Production endpoint that returns protocol tvl and apr for portfolio integrations     |
| `account_latest_endpoint`             | `hwhlp_999`      | Production endpoint that returns user balances and points for portfolio integrations |
| `endpoint_account_historical_staging` | `hwhlp_999_dash` | Historical version of account_latest_endpoint                                        |

### Swell Endpoints

The following Endpoints are utilized for miscellaneous purposes in Swell

| Endpoint Name         | Processor      | Description                                                                |
| :-------------------- | :------------- | :------------------------------------------------------------------------- |
| `swellchain_tx_fees`  | `swell_supply` | Returns daily tx fees on Swellchain for swEconomics dashboard on Dune      |
| `dune_swell_balances` | `swell_supply` | Returns internal balances of SWELL tokens for TRS dashboard on Dune        |
| `swell_supply`        | `swell_supply` | Returns circulating supply of SWELL tokens routed to Coingecko via Backend |

## Architecture

### Dimensional

#### Dimensional Production

```mermaid
graph TD
    dim1[MV:dimensional_stats from dimensional_dash_v2] --> ba[MV:backing_v3]
    yie[MV:yield_balances_v3] --> ba
    ba --> end_state[ENDPOINT:dim_vault_state]
    ba --> end_pos[ENDPOINT:dim_vault_positions]
    end_state --> B[BACKEND]
    dim2[MV:dimensional_stats from dimensional_dash] --> dim2end[ENDPOINT:dim_stats]
    dim2end --> B
    end_pos --> B
    B --> F[FRONTEND]
```

#### Dimensional Staging

```mermaid
graph TD
    dim3[MV:dimensional_stats_2 from dimensional_dash] --> dim3end[ENDPOINT:dim_stats_staging]
    Bs --> Fs[FRONTEND Staging]
    dim3end --> Bs[BACKEND Staging]

```

### Hyperwave

#### Hyperwave Production

```mermaid
graph TD
   port[MV:endpoint_protocol_latest_mv] --> portEnd[ENDPOINT:protocol_latest_endpoint]
   portEnd --> B[BACKEND]
   acc[MV:endpoint_account_latest_mv] --> accEnd[ENDPOINT:account_latest_endpoint]
   accEnd --> B
   B --> F[FRONTEND]
```

#### Hyperwave Staging

```mermaid
graph TD
   port2[MV:endpoint_protocol_latest_mv_2] --> portEnd2[ENDPOINT:protocol_latest_endpoint_staging]
   portEnd2 --> B2[BACKEND Staging]
   acc2[MV:endpoint_account_latest_mv_2] --> accEnd2[ENDPOINT:account_latest_endpoint_staging]
   accEnd2 --> B2
   B2 --> F2[FRONTEND Staging]
```

### Swell

```mermaid
graph TD
    fees_mv[MV:swellchain_tx_fees] --> fee_end[ENDPOINT:swellchain_tx_fees]
    fee_end --> dune_sweco[DUNE:swEconomics Dashboard]
    dune_swell_balances[ENDPOINT:dune_swell_balances] --> dune_trs[DUNE:Swell TRS Dashboard]
    swell_supply[ENDPOINT:swell_supply] --> B[BACKEND]
    B --> Coingecko
