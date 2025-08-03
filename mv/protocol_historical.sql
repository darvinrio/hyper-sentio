with 
hypurr_data as (
    select        
        toStartOfInterval(timestamp, INTERVAL 4 HOUR) as date, 
        'hypurr_hwhlp_usdt0_999' as protocol_id,
        sub_protocol_id,
        max(timestamp) as last_update_timestamp,
        argMax(supply, (block_number, log_index)) as last_updated_total_supply,
        argMax(exchangeRate, (block_number, log_index)) as last_updated_exchange_rate,
        argMax(supplyUsd, (block_number, log_index)) as last_updated_supply_usd,
        argMax(supplyBreakdown, (block_number, log_index)) as supply_breakdown,
        argMax(fromUnixTimestamp(toUInt128(rateLastUpdatedAt/1000)), (block_number, log_index)) as last_rate_update_timestamp,
        toJSONString([map(
            'apr', 
            toString(
                argMax(
                    JSONExtractFloat(aprTotal, 'apr'), 
                    (block_number, log_index)
                )
            )
        )]) as last_updated_apr,
        argMax(aprTotal, (block_number, log_index)) as apr_total,
        argMax(aprBreakdown, (block_number, log_index)) as apr_breakdown
    from `swell_network_hypurr_hwhlp_usdt0_999.protocol_state`
    group by 1,2,3

    union all
    select        
        toStartOfInterval(timestamp, INTERVAL 4 HOUR) as date, 
        'hypurr_hwhlp_usdhl_999' as protocol_id,
        sub_protocol_id,
        max(timestamp) as last_update_timestamp,
        argMax(supply, (block_number, log_index)) as last_updated_total_supply,
        argMax(exchangeRate, (block_number, log_index)) as last_updated_exchange_rate,
        argMax(supplyUsd, (block_number, log_index)) as last_updated_supply_usd,
        argMax(supplyBreakdown, (block_number, log_index)) as supply_breakdown,
        argMax(fromUnixTimestamp(toUInt128(rateLastUpdatedAt/1000)), (block_number, log_index)) as last_rate_update_timestamp,
        toJSONString([map(
            'apr', 
            toString(
                argMax(
                    JSONExtractFloat(aprTotal, 'apr'), 
                    (block_number, log_index)
                )
            )
        )]) as last_updated_apr,
        argMax(aprTotal, (block_number, log_index)) as apr_total,
        argMax(aprBreakdown, (block_number, log_index)) as apr_breakdown
    from `swell_network_hypurr_hwhlp_usdhl_999.protocol_state`
    group by 1,2,3

    union all
    select        
        toStartOfInterval(timestamp, INTERVAL 4 HOUR) as date, 
        'timeswap_hwhlp_usdt0_999' as protocol_id,
        sub_protocol_id,
        max(timestamp) as last_update_timestamp,
        argMax(supply, (block_number, log_index)) as last_updated_total_supply,
        argMax(exchangeRate, (block_number, log_index)) as last_updated_exchange_rate,
        argMax(supplyUsd, (block_number, log_index)) as last_updated_supply_usd,
        argMax(supplyBreakdown, (block_number, log_index)) as supply_breakdown,
        argMax(fromUnixTimestamp(toUInt128(rateLastUpdatedAt/1000)), (block_number, log_index)) as last_rate_update_timestamp,
        toJSONString([map(
            'apr', 
            toString(
                argMax(
                    JSONExtractFloat(aprTotal, 'apr'), 
                    (block_number, log_index)
                )
            )
        )]) as last_updated_apr,
        argMax(aprTotal, (block_number, log_index)) as apr_total,
        argMax(aprBreakdown, (block_number, log_index)) as apr_breakdown
    from `swell_network_timeswap_hwhlp_usdt0_999.protocol_state`
    group by 1,2,3

    union all
    select        
        toStartOfInterval(timestamp, INTERVAL 4 HOUR) as date, 
        'felix_hwhlp_usdhl_999' as protocol_id,
        sub_protocol_id,
        max(timestamp) as last_update_timestamp,
        argMax(supply, (block_number, log_index)) as last_updated_total_supply,
        argMax(exchangeRate, (block_number, log_index)) as last_updated_exchange_rate,
        argMax(supplyUsd, (block_number, log_index)) as last_updated_supply_usd,
        argMax(supplyBreakdown, (block_number, log_index)) as supply_breakdown,
        argMax(fromUnixTimestamp(toUInt128(rateLastUpdatedAt/1000)), (block_number, log_index)) as last_rate_update_timestamp,
        toJSONString([map(
            'apr', 
            toString(
                argMax(
                    JSONExtractFloat(aprTotal, 'apr'), 
                    (block_number, log_index)
                )
            )
        )]) as last_updated_apr,
        argMax(aprTotal, (block_number, log_index)) as apr_total,
        argMax(aprBreakdown, (block_number, log_index)) as apr_breakdown
    from `swell_network_felix_hwhlp_usdhl_999.protocol_state`
    group by 1,2,3
),
bunni_data as (
    select        
        toStartOfInterval(timestamp, INTERVAL 4 HOUR) as date, 
        'bunni_hwhlp_usdt_1' as protocol_id,
        sub_protocol_id,
        max(timestamp) as last_update_timestamp,
        argMax(supply, (block_number, log_index)) as last_updated_total_supply,
        argMax(exchangeRate, (block_number, log_index)) as last_updated_exchange_rate,
        argMax(supplyUsd, (block_number, log_index)) as last_updated_supply_usd,
        argMax(supplyBreakdown, (block_number, log_index)) as supply_breakdown,
        argMax(fromUnixTimestamp(toUInt128(rateLastUpdatedAt)), (block_number, log_index)) as last_rate_update_timestamp,
        toJSONString([map(
            'apr', 
            toString(
                argMax(
                    JSONExtractFloat(apr, 'apr'), 
                    (block_number, log_index)
                )
            )
        )]) as last_updated_apr,
        argMax(apr, (block_number, log_index)) as apr_total,
        argMax(aprBreakdown, (block_number, log_index)) as apr_breakdown
    from `swell_network_bunni_hwhlp_usdt_1.protocol_state`
    group by 1,2,3
),
hw_data as (
    select        
        toStartOfInterval(timestamp, INTERVAL 4 HOUR) as date, 
        'hwhlp_999' as protocol_id,
        '' as sub_protocol_id,
        max(timestamp) as last_update_timestamp,
        argMax(newTotalSupply, (block_number, log_index)) as last_updated_total_supply,
        argMax(newExchangeRate, (block_number, log_index)) as last_updated_exchange_rate,
        argMax(supplyUsd, (block_number, log_index)) as last_updated_supply_usd,
        toJSONString([]) as supply_breakdown,
        argMax(fromUnixTimestamp(toUInt128(newUpdatedAt/1000)), (block_number, log_index)) as last_rate_update_timestamp,
        toJSONString([map(
            'apr', 
            toString(
                argMax(
                    JSONExtractFloat(totalApr, 'apr'), 
                    (block_number, log_index)
                )
            )
        )]) as last_updated_apr,
        argMax(totalApr, (block_number, log_index)) as apr_total,
        toJSONString([]) as apr_breakdown
    from `swell_network_hwhlp_999.protocol_state`
    group by 1,2,3

    union all
    select        
        toStartOfInterval(timestamp, INTERVAL 4 HOUR) as date, 
        'hwhlp_1' as protocol_id,
        '' as sub_protocol_id,
        max(timestamp) as last_update_timestamp,
        argMax(newTotalSupply, (block_number, log_index)) as last_updated_total_supply,
        argMax(newExchangeRate, (block_number, log_index)) as last_updated_exchange_rate,
        argMax(supplyUsd, (block_number, log_index)) as last_updated_supply_usd,
        toJSONString([]) as supply_breakdown,
        argMax(fromUnixTimestamp(toUInt128(newUpdatedAt/1000)), (block_number, log_index)) as last_rate_update_timestamp,
        toJSONString([map(
            'apr', 
            toString(
                argMax(
                    JSONExtractFloat(totalApr, 'apr'), 
                    (block_number, log_index)
                )
            )
        )]) as last_updated_apr,
        argMax(totalApr, (block_number, log_index)) as apr_total,
        toJSONString([]) as apr_breakdown
    from `swell_network_hwhlp_1.protocol_state`
    group by 1,2,3
),
erc_data as (
    select        
        toStartOfInterval(timestamp, INTERVAL 4 HOUR) as date, 
        'felix_vault_usdhl_999' as protocol_id,
        '' as sub_protocol_id,
        max(timestamp) as last_update_timestamp,
        argMax(supply, (block_number, log_index)) as last_updated_total_supply,
        argMax(exchangeRate, (block_number, log_index)) as last_updated_exchange_rate,
        argMax(supplyUsd, (block_number, log_index)) as last_updated_supply_usd,
        argMax(supplyBreakdown, (block_number, log_index)) as supply_breakdown,
        argMax(fromUnixTimestamp(toUInt128(rateLastUpdatedAt/1000)), (block_number, log_index)) as last_rate_update_timestamp,
        toJSONString([map(
            'apr', 
            toString(
                argMax(
                    JSONExtractFloat(aprTotal, 'apr'), 
                    (block_number, log_index)
                )
            )
        )]) as last_updated_apr,
        argMax(aprTotal, (block_number, log_index)) as apr_total,
        argMax(aprBreakdown, (block_number, log_index)) as apr_breakdown
    from `swell_network_felix_vault_usdhl_999.protocol_state`
    group by 1,2,3

    union all
    select        
        toStartOfInterval(timestamp, INTERVAL 4 HOUR) as date, 
        'pendlesy_hwhlp_1' as protocol_id,
        '' as sub_protocol_id,
        max(timestamp) as last_update_timestamp,
        argMax(supply, (block_number, log_index)) as last_updated_total_supply,
        argMax(exchangeRate, (block_number, log_index)) as last_updated_exchange_rate,
        argMax(supplyUsd, (block_number, log_index)) as last_updated_supply_usd,
        argMax(supplyBreakdown, (block_number, log_index)) as supply_breakdown,
        argMax(fromUnixTimestamp(toUInt128(rateLastUpdatedAt/1000)), (block_number, log_index)) as last_rate_update_timestamp,
        toJSONString([map(
            'apr', 
            toString(
                argMax(
                    JSONExtractFloat(aprTotal, 'apr'), 
                    (block_number, log_index)
                )
            )
        )]) as last_updated_apr,
        argMax(aprTotal, (block_number, log_index)) as apr_total,
        argMax(aprBreakdown, (block_number, log_index)) as apr_breakdown
    from `swell_network_pendlesy_hwhlp_1.protocol_state`
    group by 1,2,3

    union all
    select        
        toStartOfInterval(timestamp, INTERVAL 4 HOUR) as date, 
        'pendlept_hwhlp_20260925_1' as protocol_id,
        '' as sub_protocol_id,
        max(timestamp) as last_update_timestamp,
        argMax(supply, (block_number, log_index)) as last_updated_total_supply,
        argMax(exchangeRate, (block_number, log_index)) as last_updated_exchange_rate,
        argMax(supplyUsd, (block_number, log_index)) as last_updated_supply_usd,
        argMax(supplyBreakdown, (block_number, log_index)) as supply_breakdown,
        argMax(fromUnixTimestamp(toUInt128(rateLastUpdatedAt/1000)), (block_number, log_index)) as last_rate_update_timestamp,
        toJSONString([map(
            'apr', 
            toString(
                argMax(
                    JSONExtractFloat(aprTotal, 'apr'), 
                    (block_number, log_index)
                )
            )
        )]) as last_updated_apr,
        argMax(aprTotal, (block_number, log_index)) as apr_total,
        argMax(aprBreakdown, (block_number, log_index)) as apr_breakdown
    from `swell_network_pendlept_hwhlp_20260925_1.protocol_state`
    group by 1,2,3

    union all
    select        
        toStartOfInterval(timestamp, INTERVAL 4 HOUR) as date, 
        'pendleyt_hwhlp_20260925_1' as protocol_id,
        '' as sub_protocol_id,
        max(timestamp) as last_update_timestamp,
        argMax(supply, (block_number, log_index)) as last_updated_total_supply,
        argMax(exchangeRate, (block_number, log_index)) as last_updated_exchange_rate,
        argMax(supplyUsd, (block_number, log_index)) as last_updated_supply_usd,
        argMax(supplyBreakdown, (block_number, log_index)) as supply_breakdown,
        argMax(fromUnixTimestamp(toUInt128(rateLastUpdatedAt/1000)), (block_number, log_index)) as last_rate_update_timestamp,
        toJSONString([map(
            'apr', 
            toString(
                argMax(
                    JSONExtractFloat(apr, 'apr'), 
                    (block_number, log_index)
                )
            )
        )]) as last_updated_apr,
        argMax(apr, (block_number, log_index)) as apr_total,
        argMax(aprBreakdown, (block_number, log_index)) as apr_breakdown
    from `swell_network_pendleyt_hwhlp_20260925_1.protocol_state`
    group by 1,2,3
),
pendle_lp_data as (
    select        
        toStartOfInterval(timestamp, INTERVAL 4 HOUR) as date, 
        'pendlelp_hwhlp_20260925_1' as protocol_id,
        sub_protocol_id,
        max(timestamp) as last_update_timestamp,
        argMax(supply, (block_number, log_index)) as last_updated_total_supply,
        argMax(exchangeRate, (block_number, log_index)) as last_updated_exchange_rate,
        argMax(supplyUsd, (block_number, log_index)) as last_updated_supply_usd,
        argMax(supplyBreakdown, (block_number, log_index)) as supply_breakdown,
        argMax(fromUnixTimestamp(toUInt128(rateLastUpdatedAt/1000)), (block_number, log_index)) as last_rate_update_timestamp,
        toJSONString([map(
            'apr', 
                case when sub_protocol_id = 'LP'
                then
                toString(
                    argMax(
                        JSONExtractArrayRaw(apr, 'apr')[1], 
                        (block_number, log_index)
                    ))
                else
                toString(
                    argMax(
                        JSONExtractFloat(apr, 'apr'), 
                        (block_number, log_index)
                    ))
                end
            )
        ]) as last_updated_apr,
        argMax(apr, (block_number, log_index)) as apr_total,
        argMax(aprBreakdown, (block_number, log_index)) as apr_breakdown
    from `swell_network_pendlelp_hwhlp_20260925_1.protocol_state`
    group by 1,2,3
),
curve_data as (
    select        
        toStartOfInterval(timestamp, INTERVAL 4 HOUR) as date, 
        'curve_usde_usdt0_hwhlp_999' as protocol_id,
        sub_protocol_id,
        max(timestamp) as last_update_timestamp,
        argMax(supply, (block_number, log_index)) as last_updated_total_supply,
        argMax(exchangeRate, (block_number, log_index)) as last_updated_exchange_rate,
        argMax(supplyUsd, (block_number, log_index)) as last_updated_supply_usd,
        argMax(supplyBreakdown, (block_number, log_index)) as supply_breakdown,
        argMax(fromUnixTimestamp(toUInt128(rateLastUpdatedAt/1000)), (block_number, log_index)) as last_rate_update_timestamp,
        toJSONString([map(
            'apr', 
            toString(
                argMax(
                    JSONExtractFloat(apr, 'apr'), 
                    (block_number, log_index)
                )
            )
        )]) as last_updated_apr,
        argMax(apr, (block_number, log_index)) as apr_total,
        argMax(aprBreakdown, (block_number, log_index)) as apr_breakdown
    from `swell_network_curve_usde_usdt0_hwhlp_999.protocol_state`
    group by 1,2,3

    union all
    select        
        toStartOfInterval(timestamp, INTERVAL 4 HOUR) as date, 
        'curve_hwhlp_usdhl_999' as protocol_id,
        sub_protocol_id,
        max(timestamp) as last_update_timestamp,
        argMax(supply, (block_number, log_index)) as last_updated_total_supply,
        argMax(exchangeRate, (block_number, log_index)) as last_updated_exchange_rate,
        argMax(supplyUsd, (block_number, log_index)) as last_updated_supply_usd,
        argMax(supplyBreakdown, (block_number, log_index)) as supply_breakdown,
        argMax(fromUnixTimestamp(toUInt128(rateLastUpdatedAt/1000)), (block_number, log_index)) as last_rate_update_timestamp,
        toJSONString([map(
            'apr', 
            toString(
                argMax(
                    JSONExtractFloat(apr, 'apr'), 
                    (block_number, log_index)
                )
            )
        )]) as last_updated_apr,
        argMax(apr, (block_number, log_index)) as apr_total,
        argMax(aprBreakdown, (block_number, log_index)) as apr_breakdown
    from `swell_network_curve_hwhlp_usdhl_999.protocol_state`
    group by 1,2,3

    union all
    select        
        toStartOfInterval(timestamp, INTERVAL 4 HOUR) as date, 
        'curve_usdxl_usdhl_hwhlp_999' as protocol_id,
        sub_protocol_id,
        max(timestamp) as last_update_timestamp,
        argMax(supply, (block_number, log_index)) as last_updated_total_supply,
        argMax(exchangeRate, (block_number, log_index)) as last_updated_exchange_rate,
        argMax(supplyUsd, (block_number, log_index)) as last_updated_supply_usd,
        argMax(supplyBreakdown, (block_number, log_index)) as supply_breakdown,
        argMax(fromUnixTimestamp(toUInt128(rateLastUpdatedAt/1000)), (block_number, log_index)) as last_rate_update_timestamp,
        toJSONString([map(
            'apr', 
            toString(
                argMax(
                    JSONExtractFloat(apr, 'apr'), 
                    (block_number, log_index)
                )
            )
        )]) as last_updated_apr,
        argMax(apr, (block_number, log_index)) as apr_total,
        argMax(aprBreakdown, (block_number, log_index)) as apr_breakdown
    from `swell_network_curve_usdxl_usdhl_hwhlp_999.protocol_state`
    group by 1,2,3

    union all
    select        
        toStartOfInterval(timestamp, INTERVAL 4 HOUR) as date, 
        'bal_usdt0_hwhlp_999' as protocol_id,
        sub_protocol_id,
        max(timestamp) as last_update_timestamp,
        argMax(supply, (block_number, log_index)) as last_updated_total_supply,
        argMax(exchangeRate, (block_number, log_index)) as last_updated_exchange_rate,
        argMax(supplyUsd, (block_number, log_index)) as last_updated_supply_usd,
        argMax(supplyBreakdown, (block_number, log_index)) as supply_breakdown,
        argMax(fromUnixTimestamp(toUInt128(rateLastUpdatedAt/1000)), (block_number, log_index)) as last_rate_update_timestamp,
        toJSONString([map(
            'apr', 
            toString(
                argMax(
                    JSONExtractFloat(apr, 'apr'), 
                    (block_number, log_index)
                )
            )
        )]) as last_updated_apr,
        argMax(apr, (block_number, log_index)) as apr_total,
        argMax(aprBreakdown, (block_number, log_index)) as apr_breakdown
    from `swell_network_bal_usdt0_hwhlp_999.protocol_state`
    group by 1,2,3
),
kitten_data as (
    select        
        toStartOfInterval(timestamp, INTERVAL 4 HOUR) as date, 
        'kittenswap_hwhlp_usdt0_999' as protocol_id,
        '' as sub_protocol_id,
        max(timestamp) as last_update_timestamp,
        argMax(liquidity, (block_number, log_index)) as last_updated_total_supply,
        toDecimal128(1, 18) as last_updated_exchange_rate,
        argMax(supplyUsd, (block_number, log_index)) as last_updated_supply_usd,
        argMax(supplyBreakdown, (block_number, log_index)) as supply_breakdown,
        max(timestamp) as last_rate_update_timestamp,
        toJSONString([map(
            'apr', 
            toString(
                argMax(
                    JSONExtractFloat(aprTotal, 'apr'), 
                    (block_number, log_index)
                )
            )
        )]) as last_updated_apr,
        argMax(aprTotal, (block_number, log_index)) as apr_total,
        argMax(aprBreakdown, (block_number, log_index)) as apr_breakdown
    from `swell_network_kittenswap_hwhlp_usdt0_999.protocol_state`
    group by 1,2,3
)

select * from hypurr_data
union all
select * from bunni_data
union all
select * from hw_data
union all
select * from erc_data
union all
select * from pendle_lp_data
union all
select * from curve_data
union all
select * from kitten_data