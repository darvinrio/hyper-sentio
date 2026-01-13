with 
hypurr_data as (
    select 
        'hypurr_hwhlp_usdt0_999' as protocol_id,
        sub_protocol_id,
        max(timestamp) as last_update_timestamp,
        argMax(supply, (meta.block_number, meta.log_index)) as last_updated_total_supply,
        argMax(exchangeRate, (meta.block_number, meta.log_index)) as last_updated_exchange_rate,
        argMax(supplyUsd, (meta.block_number, meta.log_index)) as last_updated_supply_usd,
        argMax(supplyBreakdown, (meta.block_number, meta.log_index)) as supply_breakdown,
        argMax(fromUnixTimestamp(toUInt128(rateLastUpdatedAt/1000)), (meta.block_number, meta.log_index)) as last_rate_update_timestamp,
        toJSONString([map(
            'apr', 
            toString(
                argMax(
                    JSONExtractFloat(aprTotal, 'apr'), 
                    (meta.block_number, meta.log_index)
                )
            )
        )]) as last_updated_apr,
        argMax(aprTotal, (meta.block_number, meta.log_index)) as apr_total,
        argMax(aprBreakdown, (meta.block_number, meta.log_index)) as apr_breakdown
    from `swell_network_hypurr_hwhlp_usdt0_999.protocol_state`
    group by 1,2

    union all
    select 
        'hypurr_hwhlp_usdhl_999' as protocol_id,
        sub_protocol_id,
        max(timestamp) as last_update_timestamp,
        argMax(supply, (meta.block_number, meta.log_index)) as last_updated_total_supply,
        argMax(exchangeRate, (meta.block_number, meta.log_index)) as last_updated_exchange_rate,
        argMax(supplyUsd, (meta.block_number, meta.log_index)) as last_updated_supply_usd,
        argMax(supplyBreakdown, (meta.block_number, meta.log_index)) as supply_breakdown,
        argMax(fromUnixTimestamp(toUInt128(rateLastUpdatedAt/1000)), (meta.block_number, meta.log_index)) as last_rate_update_timestamp,
        toJSONString([map(
            'apr', 
            toString(
                argMax(
                    JSONExtractFloat(aprTotal, 'apr'), 
                    (meta.block_number, meta.log_index)
                )
            )
        )]) as last_updated_apr,
        argMax(aprTotal, (meta.block_number, meta.log_index)) as apr_total,
        argMax(aprBreakdown, (meta.block_number, meta.log_index)) as apr_breakdown
    from `swell_network_hypurr_hwhlp_usdhl_999.protocol_state`
    group by 1,2

    union all
    select 
        'hypurr_pthwhlp_usdt0_999' as protocol_id,
        sub_protocol_id,
        max(timestamp) as last_update_timestamp,
        argMax(supply, (meta.block_number, meta.log_index)) as last_updated_total_supply,
        argMax(exchangeRate, (meta.block_number, meta.log_index)) as last_updated_exchange_rate,
        argMax(supplyUsd, (meta.block_number, meta.log_index)) as last_updated_supply_usd,
        argMax(supplyBreakdown, (meta.block_number, meta.log_index)) as supply_breakdown,
        argMax(fromUnixTimestamp(toUInt128(rateLastUpdatedAt/1000)), (meta.block_number, meta.log_index)) as last_rate_update_timestamp,
        toJSONString([map(
            'apr', 
            toString(
                argMax(
                    JSONExtractFloat(aprTotal, 'apr'), 
                    (meta.block_number, meta.log_index)
                )
            )
        )]) as last_updated_apr,
        argMax(aprTotal, (meta.block_number, meta.log_index)) as apr_total,
        argMax(aprBreakdown, (meta.block_number, meta.log_index)) as apr_breakdown
    from `swell_network_hypurr_pthwhlp_usdt0_999.protocol_state`
    group by 1,2

    union all
    select 
        'timeswap_hwhlp_usdt0_999' as protocol_id,
        sub_protocol_id,
        max(timestamp) as last_update_timestamp,
        argMax(supply, (meta.block_number, meta.log_index)) as last_updated_total_supply,
        argMax(exchangeRate, (meta.block_number, meta.log_index)) as last_updated_exchange_rate,
        argMax(supplyUsd, (meta.block_number, meta.log_index)) as last_updated_supply_usd,
        argMax(supplyBreakdown, (meta.block_number, meta.log_index)) as supply_breakdown,
        argMax(fromUnixTimestamp(toUInt128(rateLastUpdatedAt/1000)), (meta.block_number, meta.log_index)) as last_rate_update_timestamp,
        toJSONString([map(
            'apr', 
            toString(
                argMax(
                    JSONExtractFloat(aprTotal, 'apr'), 
                    (meta.block_number, meta.log_index)
                )
            )
        )]) as last_updated_apr,
        argMax(aprTotal, (meta.block_number, meta.log_index)) as apr_total,
        argMax(aprBreakdown, (meta.block_number, meta.log_index)) as apr_breakdown
    from `swell_network_timeswap_hwhlp_usdt0_999.protocol_state`
    group by 1,2

    union all
    select 
        'felix_hwhlp_usdhl_999' as protocol_id,
        sub_protocol_id,
        max(timestamp) as last_update_timestamp,
        argMax(supply, (meta.block_number, meta.log_index)) as last_updated_total_supply,
        argMax(exchangeRate, (meta.block_number, meta.log_index)) as last_updated_exchange_rate,
        argMax(supplyUsd, (meta.block_number, meta.log_index)) as last_updated_supply_usd,
        argMax(supplyBreakdown, (meta.block_number, meta.log_index)) as supply_breakdown,
        argMax(fromUnixTimestamp(toUInt128(rateLastUpdatedAt/1000)), (meta.block_number, meta.log_index)) as last_rate_update_timestamp,
        toJSONString([map(
            'apr', 
            toString(
                argMax(
                    JSONExtractFloat(aprTotal, 'apr'), 
                    (meta.block_number, meta.log_index)
                )
            )
        )]) as last_updated_apr,
        argMax(aprTotal, (meta.block_number, meta.log_index)) as apr_total,
        argMax(aprBreakdown, (meta.block_number, meta.log_index)) as apr_breakdown
    from `swell_network_felix_hwhlp_usdhl_999.protocol_state`
    group by 1,2

    union all
    select 
        'felix_hwhlp_usdt0_999' as protocol_id,
        sub_protocol_id,
        max(timestamp) as last_update_timestamp,
        argMax(supply, (meta.block_number, meta.log_index)) as last_updated_total_supply,
        argMax(exchangeRate, (meta.block_number, meta.log_index)) as last_updated_exchange_rate,
        argMax(supplyUsd, (meta.block_number, meta.log_index)) as last_updated_supply_usd,
        argMax(supplyBreakdown, (meta.block_number, meta.log_index)) as supply_breakdown,
        argMax(fromUnixTimestamp(toUInt128(rateLastUpdatedAt/1000)), (meta.block_number, meta.log_index)) as last_rate_update_timestamp,
        toJSONString([map(
            'apr', 
            toString(
                argMax(
                    JSONExtractFloat(aprTotal, 'apr'), 
                    (meta.block_number, meta.log_index)
                )
            )
        )]) as last_updated_apr,
        argMax(aprTotal, (meta.block_number, meta.log_index)) as apr_total,
        argMax(aprBreakdown, (meta.block_number, meta.log_index)) as apr_breakdown
    from `swell_network_felix_hwhlp_usdt0_999.protocol_state`
    group by 1,2

    union all
    select 
        'hystable_hwhlp_usde_999' as protocol_id,
        sub_protocol_id,
        max(timestamp) as last_update_timestamp,
        argMax(supply, (meta.block_number, meta.log_index)) as last_updated_total_supply,
        argMax(exchangeRate, (meta.block_number, meta.log_index)) as last_updated_exchange_rate,
        argMax(supplyUsd, (meta.block_number, meta.log_index)) as last_updated_supply_usd,
        argMax(supplyBreakdown, (meta.block_number, meta.log_index)) as supply_breakdown,
        argMax(fromUnixTimestamp(toUInt128(rateLastUpdatedAt/1000)), (meta.block_number, meta.log_index)) as last_rate_update_timestamp,
        toJSONString([map(
            'apr', 
            toString(
                argMax(
                    JSONExtractFloat(aprTotal, 'apr'), 
                    (meta.block_number, meta.log_index)
                )
            )
        )]) as last_updated_apr,
        argMax(aprTotal, (meta.block_number, meta.log_index)) as apr_total,
        argMax(aprBreakdown, (meta.block_number, meta.log_index)) as apr_breakdown
    from `swell_network_hystable_hwhlp_usde_999.protocol_state`
    group by 1,2

    union all
    select 
        'hystable_hwhlp_usdt0_999' as protocol_id,
        sub_protocol_id,
        max(timestamp) as last_update_timestamp,
        argMax(supply, (meta.block_number, meta.log_index)) as last_updated_total_supply,
        argMax(exchangeRate, (meta.block_number, meta.log_index)) as last_updated_exchange_rate,
        argMax(supplyUsd, (meta.block_number, meta.log_index)) as last_updated_supply_usd,
        argMax(supplyBreakdown, (meta.block_number, meta.log_index)) as supply_breakdown,
        argMax(fromUnixTimestamp(toUInt128(rateLastUpdatedAt/1000)), (meta.block_number, meta.log_index)) as last_rate_update_timestamp,
        toJSONString([map(
            'apr', 
            toString(
                argMax(
                    JSONExtractFloat(aprTotal, 'apr'), 
                    (meta.block_number, meta.log_index)
                )
            )
        )]) as last_updated_apr,
        argMax(aprTotal, (meta.block_number, meta.log_index)) as apr_total,
        argMax(aprBreakdown, (meta.block_number, meta.log_index)) as apr_breakdown
    from `swell_network_hystable_hwhlp_usdt0_999.protocol_state`
    group by 1,2

    union all
    select 
        'hystable_hwhlp_ush_999' as protocol_id,
        sub_protocol_id,
        max(timestamp) as last_update_timestamp,
        argMax(supply, (meta.block_number, meta.log_index)) as last_updated_total_supply,
        argMax(exchangeRate, (meta.block_number, meta.log_index)) as last_updated_exchange_rate,
        argMax(supplyUsd, (meta.block_number, meta.log_index)) as last_updated_supply_usd,
        argMax(supplyBreakdown, (meta.block_number, meta.log_index)) as supply_breakdown,
        argMax(fromUnixTimestamp(toUInt128(rateLastUpdatedAt/1000)), (meta.block_number, meta.log_index)) as last_rate_update_timestamp,
        toJSONString([map(
            'apr', 
            toString(
                argMax(
                    JSONExtractFloat(aprTotal, 'apr'), 
                    (meta.block_number, meta.log_index)
                )
            )
        )]) as last_updated_apr,
        argMax(aprTotal, (meta.block_number, meta.log_index)) as apr_total,
        argMax(aprBreakdown, (meta.block_number, meta.log_index)) as apr_breakdown
    from `swell_network_hystable_hwhlp_ush_999.protocol_state`
    group by 1,2
),
bunni_data as (
    select 
        'bunni_hwhlp_usdt_1' as protocol_id,
        sub_protocol_id,
        max(timestamp) as last_update_timestamp,
        argMax(supply, (meta.block_number, meta.log_index)) as last_updated_total_supply,
        argMax(exchangeRate, (meta.block_number, meta.log_index)) as last_updated_exchange_rate,
        argMax(supplyUsd, (meta.block_number, meta.log_index)) as last_updated_supply_usd,
        argMax(supplyBreakdown, (meta.block_number, meta.log_index)) as supply_breakdown,
        argMax(fromUnixTimestamp(toUInt128(rateLastUpdatedAt)), (meta.block_number, meta.log_index)) as last_rate_update_timestamp,
        toJSONString([map(
            'apr', 
            toString(
                argMax(
                    JSONExtractFloat(apr, 'apr'), 
                    (meta.block_number, meta.log_index)
                )
            )
        )]) as last_updated_apr,
        argMax(apr, (meta.block_number, meta.log_index)) as apr_total,
        argMax(aprBreakdown, (meta.block_number, meta.log_index)) as apr_breakdown
    from `swell_network_bunni_hwhlp_usdt_1.protocol_state`
    group by 1,2
),
hw_data as (
    select 
        'hwhlp_999' as protocol_id,
        '' as sub_protocol_id,
        max(timestamp) as last_update_timestamp,
        argMax(newTotalSupply, (meta.block_number, meta.log_index)) as last_updated_total_supply,
        argMax(newExchangeRate, (meta.block_number, meta.log_index)) as last_updated_exchange_rate,
        argMax(supplyUsd, (meta.block_number, meta.log_index)) as last_updated_supply_usd,
        toJSONString([]) as supply_breakdown,
        argMax(fromUnixTimestamp(toUInt128(newUpdatedAt/1000)), (meta.block_number, meta.log_index)) as last_rate_update_timestamp,
        toJSONString([map(
            'apr', 
            toString(
                argMax(
                    JSONExtractFloat(totalApr, 'apr'), 
                    (meta.block_number, meta.log_index)
                )
            )
        )]) as last_updated_apr,
        argMax(totalApr, (meta.block_number, meta.log_index)) as apr_total,
        toJSONString([]) as apr_breakdown
    from `protocol_state`
    group by 1,2

    union all
    select 
        'hwhlp_1' as protocol_id,
        '' as sub_protocol_id,
        max(timestamp) as last_update_timestamp,
        argMax(newTotalSupply, (meta.block_number, meta.log_index)) as last_updated_total_supply,
        argMax(newExchangeRate, (meta.block_number, meta.log_index)) as last_updated_exchange_rate,
        argMax(supplyUsd, (meta.block_number, meta.log_index)) as last_updated_supply_usd,
        toJSONString([]) as supply_breakdown,
        argMax(fromUnixTimestamp(toUInt128(newUpdatedAt/1000)), (meta.block_number, meta.log_index)) as last_rate_update_timestamp,
        toJSONString([map(
            'apr', 
            toString(
                argMax(
                    JSONExtractFloat(totalApr, 'apr'), 
                    (meta.block_number, meta.log_index)
                )
            )
        )]) as last_updated_apr,
        argMax(totalApr, (meta.block_number, meta.log_index)) as apr_total,
        toJSONString([]) as apr_breakdown
    from `swell_network_hwhlp_1.protocol_state`
    group by 1,2
),
erc_data as (
    select 
        'felix_vault_usdhl_999' as protocol_id,
        '' as sub_protocol_id,
        max(timestamp) as last_update_timestamp,
        argMax(supply, (meta.block_number, meta.log_index)) as last_updated_total_supply,
        argMax(exchangeRate, (meta.block_number, meta.log_index)) as last_updated_exchange_rate,
        argMax(supplyUsd, (meta.block_number, meta.log_index)) as last_updated_supply_usd,
        argMax(supplyBreakdown, (meta.block_number, meta.log_index)) as supply_breakdown,
        argMax(fromUnixTimestamp(toUInt128(rateLastUpdatedAt/1000)), (meta.block_number, meta.log_index)) as last_rate_update_timestamp,
        toJSONString([map(
            'apr', 
            toString(
                argMax(
                    JSONExtractFloat(aprTotal, 'apr'), 
                    (meta.block_number, meta.log_index)
                )
            )
        )]) as last_updated_apr,
        argMax(aprTotal, (meta.block_number, meta.log_index)) as apr_total,
        argMax(aprBreakdown, (meta.block_number, meta.log_index)) as apr_breakdown
    from `swell_network_felix_vault_usdhl_999.protocol_state`
    group by 1,2

    union all
    select 
        'felix_vault_usdt0_999' as protocol_id,
        '' as sub_protocol_id,
        max(timestamp) as last_update_timestamp,
        argMax(supply, (meta.block_number, meta.log_index)) as last_updated_total_supply,
        argMax(exchangeRate, (meta.block_number, meta.log_index)) as last_updated_exchange_rate,
        argMax(supplyUsd, (meta.block_number, meta.log_index)) as last_updated_supply_usd,
        argMax(supplyBreakdown, (meta.block_number, meta.log_index)) as supply_breakdown,
        argMax(fromUnixTimestamp(toUInt128(rateLastUpdatedAt/1000)), (meta.block_number, meta.log_index)) as last_rate_update_timestamp,
        toJSONString([map(
            'apr', 
            toString(
                argMax(
                    JSONExtractFloat(aprTotal, 'apr'), 
                    (meta.block_number, meta.log_index)
                )
            )
        )]) as last_updated_apr,
        argMax(aprTotal, (meta.block_number, meta.log_index)) as apr_total,
        argMax(aprBreakdown, (meta.block_number, meta.log_index)) as apr_breakdown
    from `swell_network_felix_vault_usdt0_999.protocol_state`
    group by 1,2

    union all
    select 
        'hystable_vault_usde_999' as protocol_id,
        '' as sub_protocol_id,
        max(timestamp) as last_update_timestamp,
        argMax(supply, (meta.block_number, meta.log_index)) as last_updated_total_supply,
        argMax(exchangeRate, (meta.block_number, meta.log_index)) as last_updated_exchange_rate,
        argMax(supplyUsd, (meta.block_number, meta.log_index)) as last_updated_supply_usd,
        argMax(supplyBreakdown, (meta.block_number, meta.log_index)) as supply_breakdown,
        argMax(fromUnixTimestamp(toUInt128(rateLastUpdatedAt/1000)), (meta.block_number, meta.log_index)) as last_rate_update_timestamp,
        toJSONString([map(
            'apr', 
            toString(
                argMax(
                    JSONExtractFloat(aprTotal, 'apr'), 
                    (meta.block_number, meta.log_index)
                )
            )
        )]) as last_updated_apr,
        argMax(aprTotal, (meta.block_number, meta.log_index)) as apr_total,
        argMax(aprBreakdown, (meta.block_number, meta.log_index)) as apr_breakdown
    from `swell_network_hystable_vault_usde_999.protocol_state`
    group by 1,2

    union all
    select 
        'hystable_vault_usdt0_999' as protocol_id,
        '' as sub_protocol_id,
        max(timestamp) as last_update_timestamp,
        argMax(supply, (meta.block_number, meta.log_index)) as last_updated_total_supply,
        argMax(exchangeRate, (meta.block_number, meta.log_index)) as last_updated_exchange_rate,
        argMax(supplyUsd, (meta.block_number, meta.log_index)) as last_updated_supply_usd,
        argMax(supplyBreakdown, (meta.block_number, meta.log_index)) as supply_breakdown,
        argMax(fromUnixTimestamp(toUInt128(rateLastUpdatedAt/1000)), (meta.block_number, meta.log_index)) as last_rate_update_timestamp,
        toJSONString([map(
            'apr', 
            toString(
                argMax(
                    JSONExtractFloat(aprTotal, 'apr'), 
                    (meta.block_number, meta.log_index)
                )
            )
        )]) as last_updated_apr,
        argMax(aprTotal, (meta.block_number, meta.log_index)) as apr_total,
        argMax(aprBreakdown, (meta.block_number, meta.log_index)) as apr_breakdown
    from `swell_network_hystable_vault_usdt0_999.protocol_state`
    group by 1,2

    union all
    select 
        'hystable_vault_ush_999' as protocol_id,
        sub_protocol_id,
        max(timestamp) as last_update_timestamp,
        argMax(supply, (meta.block_number, meta.log_index)) as last_updated_total_supply,
        argMax(exchangeRate, (meta.block_number, meta.log_index)) as last_updated_exchange_rate,
        argMax(supplyUsd, (meta.block_number, meta.log_index)) as last_updated_supply_usd,
        argMax(supplyBreakdown, (meta.block_number, meta.log_index)) as supply_breakdown,
        argMax(fromUnixTimestamp(toUInt128(rateLastUpdatedAt/1000)), (meta.block_number, meta.log_index)) as last_rate_update_timestamp,
        toJSONString([map(
            'apr', 
            toString(
                argMax(
                    JSONExtractFloat(aprTotal, 'apr'), 
                    (meta.block_number, meta.log_index)
                )
            )
        )]) as last_updated_apr,
        argMax(aprTotal, (meta.block_number, meta.log_index)) as apr_total,
        argMax(aprBreakdown, (meta.block_number, meta.log_index)) as apr_breakdown
    from `swell_network_hystable_vault_ush_999.protocol_state`
    group by 1,2

    union all
    select 
        'pendlesy_hwhlp_1' as protocol_id,
        '' as sub_protocol_id,
        max(timestamp) as last_update_timestamp,
        argMax(supply, (meta.block_number, meta.log_index)) as last_updated_total_supply,
        argMax(exchangeRate, (meta.block_number, meta.log_index)) as last_updated_exchange_rate,
        argMax(supplyUsd, (meta.block_number, meta.log_index)) as last_updated_supply_usd,
        argMax(supplyBreakdown, (meta.block_number, meta.log_index)) as supply_breakdown,
        argMax(fromUnixTimestamp(toUInt128(rateLastUpdatedAt/1000)), (meta.block_number, meta.log_index)) as last_rate_update_timestamp,
        toJSONString([map(
            'apr', 
            toString(
                argMax(
                    JSONExtractFloat(aprTotal, 'apr'), 
                    (meta.block_number, meta.log_index)
                )
            )
        )]) as last_updated_apr,
        argMax(aprTotal, (meta.block_number, meta.log_index)) as apr_total,
        argMax(aprBreakdown, (meta.block_number, meta.log_index)) as apr_breakdown
    from `swell_network_pendlesy_hwhlp_1.protocol_state`
    group by 1,2

    union all
    select 
        'pendlesy_hwhlp_999' as protocol_id,
        '' as sub_protocol_id,
        max(timestamp) as last_update_timestamp,
        argMax(supply, (meta.block_number, meta.log_index)) as last_updated_total_supply,
        argMax(exchangeRate, (meta.block_number, meta.log_index)) as last_updated_exchange_rate,
        argMax(supplyUsd, (meta.block_number, meta.log_index)) as last_updated_supply_usd,
        argMax(supplyBreakdown, (meta.block_number, meta.log_index)) as supply_breakdown,
        argMax(fromUnixTimestamp(toUInt128(rateLastUpdatedAt/1000)), (meta.block_number, meta.log_index)) as last_rate_update_timestamp,
        toJSONString([map(
            'apr', 
            toString(
                argMax(
                    JSONExtractFloat(aprTotal, 'apr'), 
                    (meta.block_number, meta.log_index)
                )
            )
        )]) as last_updated_apr,
        argMax(aprTotal, (meta.block_number, meta.log_index)) as apr_total,
        argMax(aprBreakdown, (meta.block_number, meta.log_index)) as apr_breakdown
    from `swell_network_pendlesy_hwhlp_999.protocol_state`
    group by 1,2

    union all
    select 
        'pendlept_hwhlp_20260925_1' as protocol_id,
        '' as sub_protocol_id,
        max(timestamp) as last_update_timestamp,
        argMax(supply, (meta.block_number, meta.log_index)) as last_updated_total_supply,
        argMax(exchangeRate, (meta.block_number, meta.log_index)) as last_updated_exchange_rate,
        argMax(supplyUsd, (meta.block_number, meta.log_index)) as last_updated_supply_usd,
        argMax(supplyBreakdown, (meta.block_number, meta.log_index)) as supply_breakdown,
        argMax(fromUnixTimestamp(toUInt128(rateLastUpdatedAt/1000)), (meta.block_number, meta.log_index)) as last_rate_update_timestamp,
        toJSONString([map(
            'apr', 
            toString(
                argMax(
                    JSONExtractFloat(aprTotal, 'apr'), 
                    (meta.block_number, meta.log_index)
                )
            )
        )]) as last_updated_apr,
        argMax(aprTotal, (meta.block_number, meta.log_index)) as apr_total,
        argMax(aprBreakdown, (meta.block_number, meta.log_index)) as apr_breakdown
    from `swell_network_pendlept_hwhlp_20260925_1.protocol_state`
    group by 1,2

    union all
    select 
        'pendleyt_hwhlp_20260925_1' as protocol_id,
        '' as sub_protocol_id,
        max(timestamp) as last_update_timestamp,
        argMax(supply, (meta.block_number, meta.log_index)) as last_updated_total_supply,
        argMax(exchangeRate, (meta.block_number, meta.log_index)) as last_updated_exchange_rate,
        argMax(supplyUsd, (meta.block_number, meta.log_index)) as last_updated_supply_usd,
        argMax(supplyBreakdown, (meta.block_number, meta.log_index)) as supply_breakdown,
        argMax(fromUnixTimestamp(toUInt128(rateLastUpdatedAt/1000)), (meta.block_number, meta.log_index)) as last_rate_update_timestamp,
        toJSONString([map(
            'apr', 
            toString(
                argMax(
                    JSONExtractFloat(apr, 'apr'), 
                    (meta.block_number, meta.log_index)
                )
            )
        )]) as last_updated_apr,
        argMax(apr, (meta.block_number, meta.log_index)) as apr_total,
        argMax(aprBreakdown, (meta.block_number, meta.log_index)) as apr_breakdown
    from `swell_network_pendleyt_hwhlp_20260925_1.protocol_state`
    group by 1,2

    union all
    select 
        'pendlept_hwhlp_20251218_1' as protocol_id,
        '' as sub_protocol_id,
        max(timestamp) as last_update_timestamp,
        argMax(supply, (meta.block_number, meta.log_index)) as last_updated_total_supply,
        argMax(exchangeRate, (meta.block_number, meta.log_index)) as last_updated_exchange_rate,
        argMax(supplyUsd, (meta.block_number, meta.log_index)) as last_updated_supply_usd,
        argMax(supplyBreakdown, (meta.block_number, meta.log_index)) as supply_breakdown,
        argMax(fromUnixTimestamp(toUInt128(rateLastUpdatedAt/1000)), (meta.block_number, meta.log_index)) as last_rate_update_timestamp,
        toJSONString([map(
            'apr', 
            toString(
                argMax(
                    JSONExtractFloat(aprTotal, 'apr'), 
                    (meta.block_number, meta.log_index)
                )
            )
        )]) as last_updated_apr,
        argMax(aprTotal, (meta.block_number, meta.log_index)) as apr_total,
        argMax(aprBreakdown, (meta.block_number, meta.log_index)) as apr_breakdown
    from `swell_network_pendlept_hwhlp_20251218_1.protocol_state`
    group by 1,2

    union all
    select 
        'pendleyt_hwhlp_20251218_1' as protocol_id,
        '' as sub_protocol_id,
        max(timestamp) as last_update_timestamp,
        argMax(supply, (meta.block_number, meta.log_index)) as last_updated_total_supply,
        argMax(exchangeRate, (meta.block_number, meta.log_index)) as last_updated_exchange_rate,
        argMax(supplyUsd, (meta.block_number, meta.log_index)) as last_updated_supply_usd,
        argMax(supplyBreakdown, (meta.block_number, meta.log_index)) as supply_breakdown,
        argMax(fromUnixTimestamp(toUInt128(rateLastUpdatedAt/1000)), (meta.block_number, meta.log_index)) as last_rate_update_timestamp,
        toJSONString([map(
            'apr', 
            toString(
                argMax(
                    JSONExtractFloat(apr, 'apr'), 
                    (meta.block_number, meta.log_index)
                )
            )
        )]) as last_updated_apr,
        argMax(apr, (meta.block_number, meta.log_index)) as apr_total,
        argMax(aprBreakdown, (meta.block_number, meta.log_index)) as apr_breakdown
    from `swell_network_pendleyt_hwhlp_20251218_1.protocol_state`
    group by 1,2


    union all
    select 
        'pendlept_hwhlp_20261218_999' as protocol_id,
        '' as sub_protocol_id,
        max(timestamp) as last_update_timestamp,
        argMax(supply, (meta.block_number, meta.log_index)) as last_updated_total_supply,
        argMax(exchangeRate, (meta.block_number, meta.log_index)) as last_updated_exchange_rate,
        argMax(supplyUsd, (meta.block_number, meta.log_index)) as last_updated_supply_usd,
        argMax(supplyBreakdown, (meta.block_number, meta.log_index)) as supply_breakdown,
        argMax(fromUnixTimestamp(toUInt128(rateLastUpdatedAt/1000)), (meta.block_number, meta.log_index)) as last_rate_update_timestamp,
        toJSONString([map(
            'apr', 
            toString(
                argMax(
                    JSONExtractFloat(aprTotal, 'apr'), 
                    (meta.block_number, meta.log_index)
                )
            )
        )]) as last_updated_apr,
        argMax(aprTotal, (meta.block_number, meta.log_index)) as apr_total,
        argMax(aprBreakdown, (meta.block_number, meta.log_index)) as apr_breakdown
    from `swell_network_pendlept_hwhlp_20261218_999.protocol_state`
    group by 1,2

    union all
    select 
        'pendleyt_hwhlp_20261218_999' as protocol_id,
        '' as sub_protocol_id,
        max(timestamp) as last_update_timestamp,
        argMax(supply, (meta.block_number, meta.log_index)) as last_updated_total_supply,
        argMax(exchangeRate, (meta.block_number, meta.log_index)) as last_updated_exchange_rate,
        argMax(supplyUsd, (meta.block_number, meta.log_index)) as last_updated_supply_usd,
        argMax(supplyBreakdown, (meta.block_number, meta.log_index)) as supply_breakdown,
        argMax(fromUnixTimestamp(toUInt128(rateLastUpdatedAt/1000)), (meta.block_number, meta.log_index)) as last_rate_update_timestamp,
        toJSONString([map(
            'apr', 
            toString(
                argMax(
                    JSONExtractFloat(apr, 'apr'), 
                    (meta.block_number, meta.log_index)
                )
            )
        )]) as last_updated_apr,
        argMax(apr, (meta.block_number, meta.log_index)) as apr_total,
        argMax(aprBreakdown, (meta.block_number, meta.log_index)) as apr_breakdown
    from `swell_network_pendleyt_hwhlp_20261218_999.protocol_state`
    group by 1,2


    union all
    select 
        'pendlept_hwhlp_20260626_999' as protocol_id,
        '' as sub_protocol_id,
        max(timestamp) as last_update_timestamp,
        argMax(supply, (meta.block_number, meta.log_index)) as last_updated_total_supply,
        argMax(exchangeRate, (meta.block_number, meta.log_index)) as last_updated_exchange_rate,
        argMax(supplyUsd, (meta.block_number, meta.log_index)) as last_updated_supply_usd,
        argMax(supplyBreakdown, (meta.block_number, meta.log_index)) as supply_breakdown,
        argMax(fromUnixTimestamp(toUInt128(rateLastUpdatedAt/1000)), (meta.block_number, meta.log_index)) as last_rate_update_timestamp,
        toJSONString([map(
            'apr', 
            toString(
                argMax(
                    JSONExtractFloat(aprTotal, 'apr'), 
                    (meta.block_number, meta.log_index)
                )
            )
        )]) as last_updated_apr,
        argMax(aprTotal, (meta.block_number, meta.log_index)) as apr_total,
        argMax(aprBreakdown, (meta.block_number, meta.log_index)) as apr_breakdown
    from `swell_network_pendlept_hwhlp_20260626_999.protocol_state`
    group by 1,2

    union all
    select 
        'pendleyt_hwhlp_20260626_999' as protocol_id,
        '' as sub_protocol_id,
        max(timestamp) as last_update_timestamp,
        argMax(supply, (meta.block_number, meta.log_index)) as last_updated_total_supply,
        argMax(exchangeRate, (meta.block_number, meta.log_index)) as last_updated_exchange_rate,
        argMax(supplyUsd, (meta.block_number, meta.log_index)) as last_updated_supply_usd,
        argMax(supplyBreakdown, (meta.block_number, meta.log_index)) as supply_breakdown,
        argMax(fromUnixTimestamp(toUInt128(rateLastUpdatedAt/1000)), (meta.block_number, meta.log_index)) as last_rate_update_timestamp,
        toJSONString([map(
            'apr', 
            toString(
                argMax(
                    JSONExtractFloat(apr, 'apr'), 
                    (meta.block_number, meta.log_index)
                )
            )
        )]) as last_updated_apr,
        argMax(apr, (meta.block_number, meta.log_index)) as apr_total,
        argMax(aprBreakdown, (meta.block_number, meta.log_index)) as apr_breakdown
    from `swell_network_pendleyt_hwhlp_20260626_999.protocol_state`
    group by 1,2


    union all
    select 
        'pendlept_hwhlp_20260626_1' as protocol_id,
        '' as sub_protocol_id,
        max(timestamp) as last_update_timestamp,
        argMax(supply, (meta.block_number, meta.log_index)) as last_updated_total_supply,
        argMax(exchangeRate, (meta.block_number, meta.log_index)) as last_updated_exchange_rate,
        argMax(supplyUsd, (meta.block_number, meta.log_index)) as last_updated_supply_usd,
        argMax(supplyBreakdown, (meta.block_number, meta.log_index)) as supply_breakdown,
        argMax(fromUnixTimestamp(toUInt128(rateLastUpdatedAt/1000)), (meta.block_number, meta.log_index)) as last_rate_update_timestamp,
        toJSONString([map(
            'apr', 
            toString(
                argMax(
                    JSONExtractFloat(aprTotal, 'apr'), 
                    (meta.block_number, meta.log_index)
                )
            )
        )]) as last_updated_apr,
        argMax(aprTotal, (meta.block_number, meta.log_index)) as apr_total,
        argMax(aprBreakdown, (meta.block_number, meta.log_index)) as apr_breakdown
    from `swell_network_pendlept_hwhlp_20260626_1.protocol_state`
    group by 1,2

    union all
    select 
        'pendleyt_hwhlp_20260626_1' as protocol_id,
        '' as sub_protocol_id,
        max(timestamp) as last_update_timestamp,
        argMax(supply, (meta.block_number, meta.log_index)) as last_updated_total_supply,
        argMax(exchangeRate, (meta.block_number, meta.log_index)) as last_updated_exchange_rate,
        argMax(supplyUsd, (meta.block_number, meta.log_index)) as last_updated_supply_usd,
        argMax(supplyBreakdown, (meta.block_number, meta.log_index)) as supply_breakdown,
        argMax(fromUnixTimestamp(toUInt128(rateLastUpdatedAt/1000)), (meta.block_number, meta.log_index)) as last_rate_update_timestamp,
        toJSONString([map(
            'apr', 
            toString(
                argMax(
                    JSONExtractFloat(apr, 'apr'), 
                    (meta.block_number, meta.log_index)
                )
            )
        )]) as last_updated_apr,
        argMax(apr, (meta.block_number, meta.log_index)) as apr_total,
        argMax(aprBreakdown, (meta.block_number, meta.log_index)) as apr_breakdown
    from `swell_network_pendleyt_hwhlp_20260626_1.protocol_state`
    group by 1,2


    union all
    select 
        'euler_col_hwhlp_1' as protocol_id,
        '' as sub_protocol_id,
        max(timestamp) as last_update_timestamp,
        argMax(supply, (meta.block_number, meta.log_index)) as last_updated_total_supply,
        argMax(exchangeRate, (meta.block_number, meta.log_index)) as last_updated_exchange_rate,
        argMax(supplyUsd, (meta.block_number, meta.log_index)) as last_updated_supply_usd,
        argMax(supplyBreakdown, (meta.block_number, meta.log_index)) as supply_breakdown,
        argMax(fromUnixTimestamp(toUInt128(rateLastUpdatedAt/1000)), (meta.block_number, meta.log_index)) as last_rate_update_timestamp,
        toJSONString([map(
            'apr', 
            toString(
                argMax(
                    JSONExtractFloat(aprTotal, 'apr'), 
                    (meta.block_number, meta.log_index)
                )
            )
        )]) as last_updated_apr,
        argMax(aprTotal, (meta.block_number, meta.log_index)) as apr_total,
        argMax(aprBreakdown, (meta.block_number, meta.log_index)) as apr_breakdown
    from `swell_network_euler_col_hwhlp_1.protocol_state`
    group by 1,2

    union all
    select 
        'hydrive_col_hwhlp_999' as protocol_id,
        '' as sub_protocol_id,
        max(timestamp) as last_update_timestamp,
        argMax(supply, (meta.block_number, meta.log_index)) as last_updated_total_supply,
        argMax(exchangeRate, (meta.block_number, meta.log_index)) as last_updated_exchange_rate,
        argMax(supplyUsd, (meta.block_number, meta.log_index)) as last_updated_supply_usd,
        argMax(supplyBreakdown, (meta.block_number, meta.log_index)) as supply_breakdown,
        argMax(fromUnixTimestamp(toUInt128(rateLastUpdatedAt/1000)), (meta.block_number, meta.log_index)) as last_rate_update_timestamp,
        toJSONString([map(
            'apr', 
            toString(
                argMax(
                    JSONExtractFloat(aprTotal, 'apr'), 
                    (meta.block_number, meta.log_index)
                )
            )
        )]) as last_updated_apr,
        argMax(aprTotal, (meta.block_number, meta.log_index)) as apr_total,
        argMax(aprBreakdown, (meta.block_number, meta.log_index)) as apr_breakdown
    from `swell_network_hydrive_col_hwhlp_999.protocol_state`
    group by 1,2

    union all
    select 
        'hydrive_pioneer_usdt0_999' as protocol_id,
        sub_protocol_id,
        max(timestamp) as last_update_timestamp,
        argMax(supply, (meta.block_number, meta.log_index)) as last_updated_total_supply,
        argMax(exchangeRate, (meta.block_number, meta.log_index)) as last_updated_exchange_rate,
        argMax(supplyUsd, (meta.block_number, meta.log_index)) as last_updated_supply_usd,
        argMax(supplyBreakdown, (meta.block_number, meta.log_index)) as supply_breakdown,
        argMax(fromUnixTimestamp(toUInt128(rateLastUpdatedAt/1000)), (meta.block_number, meta.log_index)) as last_rate_update_timestamp,
        toJSONString([map(
            'apr', 
            toString(
                argMax(
                    JSONExtractFloat(aprTotal, 'apr'), 
                    (meta.block_number, meta.log_index)
                )
            )
        )]) as last_updated_apr,
        argMax(aprTotal, (meta.block_number, meta.log_index)) as apr_total,
        argMax(aprBreakdown, (meta.block_number, meta.log_index)) as apr_breakdown
    from `swell_network_hydrive_pioneer_usdt0_999.protocol_state`
    group by 1,2

    union all
    select 
        'euler_col_pthwhlp_1' as protocol_id,
        '' as sub_protocol_id,
        max(timestamp) as last_update_timestamp,
        argMax(supply, (meta.block_number, meta.log_index)) as last_updated_total_supply,
        argMax(exchangeRate, (meta.block_number, meta.log_index)) as last_updated_exchange_rate,
        argMax(supplyUsd, (meta.block_number, meta.log_index)) as last_updated_supply_usd,
        argMax(supplyBreakdown, (meta.block_number, meta.log_index)) as supply_breakdown,
        argMax(fromUnixTimestamp(toUInt128(rateLastUpdatedAt/1000)), (meta.block_number, meta.log_index)) as last_rate_update_timestamp,
        toJSONString([map(
            'apr', 
            toString(
                argMax(
                    JSONExtractFloat(aprTotal, 'apr'), 
                    (meta.block_number, meta.log_index)
                )
            )
        )]) as last_updated_apr,
        argMax(aprTotal, (meta.block_number, meta.log_index)) as apr_total,
        argMax(aprBreakdown, (meta.block_number, meta.log_index)) as apr_breakdown
    from `swell_network_euler_col_pthwhlp_1.protocol_state`
    group by 1,2

    union all
    select 
        'euler_frontier_usdc_' || sub_protocol_id || '_1'  as protocol_id,
        '' ,
        max(timestamp) as last_update_timestamp,
        argMax(supply, (meta.block_number, meta.log_index)) as last_updated_total_supply,
        argMax(exchangeRate, (meta.block_number, meta.log_index)) as last_updated_exchange_rate,
        argMax(supplyUsd, (meta.block_number, meta.log_index)) as last_updated_supply_usd,
        argMax(supplyBreakdown, (meta.block_number, meta.log_index)) as supply_breakdown,
        argMax(fromUnixTimestamp(toUInt128(rateLastUpdatedAt/1000)), (meta.block_number, meta.log_index)) as last_rate_update_timestamp,
        toJSONString([map(
            'apr', 
            toString(
                argMax(
                    JSONExtractFloat(aprTotal, 'apr'), 
                    (meta.block_number, meta.log_index)
                )
            )
        )]) as last_updated_apr,
        argMax(aprTotal, (meta.block_number, meta.log_index)) as apr_total,
        argMax(aprBreakdown, (meta.block_number, meta.log_index)) as apr_breakdown
    from `swell_network_euler_frontier_usdc_1.protocol_state`
    group by 1,2

    union all
    select 
        'euler_frontier_usdt_' || sub_protocol_id || '_1'  as protocol_id,
        '' ,
        max(timestamp) as last_update_timestamp,
        argMax(supply, (meta.block_number, meta.log_index)) as last_updated_total_supply,
        argMax(exchangeRate, (meta.block_number, meta.log_index)) as last_updated_exchange_rate,
        argMax(supplyUsd, (meta.block_number, meta.log_index)) as last_updated_supply_usd,
        argMax(supplyBreakdown, (meta.block_number, meta.log_index)) as supply_breakdown,
        argMax(fromUnixTimestamp(toUInt128(rateLastUpdatedAt/1000)), (meta.block_number, meta.log_index)) as last_rate_update_timestamp,
        toJSONString([map(
            'apr', 
            toString(
                argMax(
                    JSONExtractFloat(aprTotal, 'apr'), 
                    (meta.block_number, meta.log_index)
                )
            )
        )]) as last_updated_apr,
        argMax(aprTotal, (meta.block_number, meta.log_index)) as apr_total,
        argMax(aprBreakdown, (meta.block_number, meta.log_index)) as apr_breakdown
    from `swell_network_euler_frontier_usdt_1.protocol_state`
    group by 1,2
),
pendle_lp_data as (
    select 
        'pendlelp_hwhlp_20260925_1' as protocol_id,
        sub_protocol_id,
        max(timestamp) as last_update_timestamp,
        argMax(supply, (meta.block_number, meta.log_index)) as last_updated_total_supply,
        argMax(exchangeRate, (meta.block_number, meta.log_index)) as last_updated_exchange_rate,
        argMax(supplyUsd, (meta.block_number, meta.log_index)) as last_updated_supply_usd,
        argMax(supplyBreakdown, (meta.block_number, meta.log_index)) as supply_breakdown,
        argMax(fromUnixTimestamp(toUInt128(rateLastUpdatedAt/1000)), (meta.block_number, meta.log_index)) as last_rate_update_timestamp,
        toJSONString([map(
            'apr', 
                case when sub_protocol_id = 'LP'
                then
                toString(
                    argMax(
                        JSONExtractArrayRaw(apr, 'apr')[1], 
                        (meta.block_number, meta.log_index)
                    ))
                else
                toString(
                    argMax(
                        JSONExtractFloat(apr, 'apr'), 
                        (meta.block_number, meta.log_index)
                    ))
                end
            )
        ]) as last_updated_apr,
        argMax(apr, (meta.block_number, meta.log_index)) as apr_total,
        argMax(aprBreakdown, (meta.block_number, meta.log_index)) as apr_breakdown
    from `swell_network_pendlelp_hwhlp_20260925_1.protocol_state`
    group by 1,2

    union all
    select 
        'pendlelp_hwhlp_20251218_1' as protocol_id,
        sub_protocol_id,
        max(timestamp) as last_update_timestamp,
        argMax(supply, (meta.block_number, meta.log_index)) as last_updated_total_supply,
        argMax(exchangeRate, (meta.block_number, meta.log_index)) as last_updated_exchange_rate,
        argMax(supplyUsd, (meta.block_number, meta.log_index)) as last_updated_supply_usd,
        argMax(supplyBreakdown, (meta.block_number, meta.log_index)) as supply_breakdown,
        argMax(fromUnixTimestamp(toUInt128(rateLastUpdatedAt/1000)), (meta.block_number, meta.log_index)) as last_rate_update_timestamp,
        toJSONString([map(
            'apr', 
                case when sub_protocol_id = 'LP'
                then
                toString(
                    argMax(
                        JSONExtractArrayRaw(apr, 'apr')[1], 
                        (meta.block_number, meta.log_index)
                    ))
                else
                toString(
                    argMax(
                        JSONExtractFloat(apr, 'apr'), 
                        (meta.block_number, meta.log_index)
                    ))
                end
            )
        ]) as last_updated_apr,
        argMax(apr, (meta.block_number, meta.log_index)) as apr_total,
        argMax(aprBreakdown, (meta.block_number, meta.log_index)) as apr_breakdown
    from `swell_network_pendlelp_hwhlp_20251218_1.protocol_state`
    group by 1,2

    union all
    select 
        'pendlelp_hwhlp_20261218_999' as protocol_id,
        sub_protocol_id,
        max(timestamp) as last_update_timestamp,
        argMax(supply, (meta.block_number, meta.log_index)) as last_updated_total_supply,
        argMax(exchangeRate, (meta.block_number, meta.log_index)) as last_updated_exchange_rate,
        argMax(supplyUsd, (meta.block_number, meta.log_index)) as last_updated_supply_usd,
        argMax(supplyBreakdown, (meta.block_number, meta.log_index)) as supply_breakdown,
        argMax(fromUnixTimestamp(toUInt128(rateLastUpdatedAt/1000)), (meta.block_number, meta.log_index)) as last_rate_update_timestamp,
        toJSONString([map(
            'apr', 
                case when sub_protocol_id = 'LP'
                then
                toString(
                    argMax(
                        JSONExtractArrayRaw(apr, 'apr')[1], 
                        (meta.block_number, meta.log_index)
                    ))
                else
                toString(
                    argMax(
                        JSONExtractFloat(apr, 'apr'), 
                        (meta.block_number, meta.log_index)
                    ))
                end
            )
        ]) as last_updated_apr,
        argMax(apr, (meta.block_number, meta.log_index)) as apr_total,
        argMax(aprBreakdown, (meta.block_number, meta.log_index)) as apr_breakdown
    from `swell_network_pendlelp_hwhlp_20261218_999.protocol_state`
    group by 1,2

    union all
    select 
        'pendlelp_hwhlp_20260626_999' as protocol_id,
        sub_protocol_id,
        max(timestamp) as last_update_timestamp,
        argMax(supply, (meta.block_number, meta.log_index)) as last_updated_total_supply,
        argMax(exchangeRate, (meta.block_number, meta.log_index)) as last_updated_exchange_rate,
        argMax(supplyUsd, (meta.block_number, meta.log_index)) as last_updated_supply_usd,
        argMax(supplyBreakdown, (meta.block_number, meta.log_index)) as supply_breakdown,
        argMax(fromUnixTimestamp(toUInt128(rateLastUpdatedAt/1000)), (meta.block_number, meta.log_index)) as last_rate_update_timestamp,
        toJSONString([map(
            'apr', 
                case when sub_protocol_id = 'LP'
                then
                toString(
                    argMax(
                        JSONExtractArrayRaw(apr, 'apr')[1], 
                        (meta.block_number, meta.log_index)
                    ))
                else
                toString(
                    argMax(
                        JSONExtractFloat(apr, 'apr'), 
                        (meta.block_number, meta.log_index)
                    ))
                end
            )
        ]) as last_updated_apr,
        argMax(apr, (meta.block_number, meta.log_index)) as apr_total,
        argMax(aprBreakdown, (meta.block_number, meta.log_index)) as apr_breakdown
    from `swell_network_pendlelp_hwhlp_20260626_999.protocol_state`
    group by 1,2

    union all
    select 
        'pendlelp_hwhlp_20260626_1' as protocol_id,
        sub_protocol_id,
        max(timestamp) as last_update_timestamp,
        argMax(supply, (meta.block_number, meta.log_index)) as last_updated_total_supply,
        argMax(exchangeRate, (meta.block_number, meta.log_index)) as last_updated_exchange_rate,
        argMax(supplyUsd, (meta.block_number, meta.log_index)) as last_updated_supply_usd,
        argMax(supplyBreakdown, (meta.block_number, meta.log_index)) as supply_breakdown,
        argMax(fromUnixTimestamp(toUInt128(rateLastUpdatedAt/1000)), (meta.block_number, meta.log_index)) as last_rate_update_timestamp,
        toJSONString([map(
            'apr', 
                case when sub_protocol_id = 'LP'
                then
                toString(
                    argMax(
                        JSONExtractArrayRaw(apr, 'apr')[1], 
                        (meta.block_number, meta.log_index)
                    ))
                else
                toString(
                    argMax(
                        JSONExtractFloat(apr, 'apr'), 
                        (meta.block_number, meta.log_index)
                    ))
                end
            )
        ]) as last_updated_apr,
        argMax(apr, (meta.block_number, meta.log_index)) as apr_total,
        argMax(aprBreakdown, (meta.block_number, meta.log_index)) as apr_breakdown
    from `swell_network_pendlelp_hwhlp_20260626_1.protocol_state`
    group by 1,2
),
curve_data as (
    select 
        'curve_usde_usdt0_hwhlp_999' as protocol_id,
        sub_protocol_id,
        max(timestamp) as last_update_timestamp,
        argMax(supply, (meta.block_number, meta.log_index)) as last_updated_total_supply,
        argMax(exchangeRate, (meta.block_number, meta.log_index)) as last_updated_exchange_rate,
        argMax(supplyUsd, (meta.block_number, meta.log_index)) as last_updated_supply_usd,
        argMax(supplyBreakdown, (meta.block_number, meta.log_index)) as supply_breakdown,
        argMax(fromUnixTimestamp(toUInt128(rateLastUpdatedAt/1000)), (meta.block_number, meta.log_index)) as last_rate_update_timestamp,
        toJSONString([map(
            'apr', 
            toString(
                argMax(
                    JSONExtractFloat(apr, 'apr'), 
                    (meta.block_number, meta.log_index)
                )
            )
        )]) as last_updated_apr,
        argMax(apr, (meta.block_number, meta.log_index)) as apr_total,
        argMax(aprBreakdown, (meta.block_number, meta.log_index)) as apr_breakdown
    from `swell_network_curve_usde_usdt0_hwhlp_999.protocol_state`
    group by 1,2

    union all
    select 
        'curve_hwhlp_usdhl_999' as protocol_id,
        sub_protocol_id,
        max(timestamp) as last_update_timestamp,
        argMax(supply, (meta.block_number, meta.log_index)) as last_updated_total_supply,
        argMax(exchangeRate, (meta.block_number, meta.log_index)) as last_updated_exchange_rate,
        argMax(supplyUsd, (meta.block_number, meta.log_index)) as last_updated_supply_usd,
        argMax(supplyBreakdown, (meta.block_number, meta.log_index)) as supply_breakdown,
        argMax(fromUnixTimestamp(toUInt128(rateLastUpdatedAt/1000)), (meta.block_number, meta.log_index)) as last_rate_update_timestamp,
        toJSONString([map(
            'apr', 
            toString(
                argMax(
                    JSONExtractFloat(apr, 'apr'), 
                    (meta.block_number, meta.log_index)
                )
            )
        )]) as last_updated_apr,
        argMax(apr, (meta.block_number, meta.log_index)) as apr_total,
        argMax(aprBreakdown, (meta.block_number, meta.log_index)) as apr_breakdown
    from `swell_network_curve_hwhlp_usdhl_999.protocol_state`
    group by 1,2

    union all
    select 
        'curve_usdxl_usdhl_hwhlp_999' as protocol_id,
        sub_protocol_id,
        max(timestamp) as last_update_timestamp,
        argMax(supply, (meta.block_number, meta.log_index)) as last_updated_total_supply,
        argMax(exchangeRate, (meta.block_number, meta.log_index)) as last_updated_exchange_rate,
        argMax(supplyUsd, (meta.block_number, meta.log_index)) as last_updated_supply_usd,
        argMax(supplyBreakdown, (meta.block_number, meta.log_index)) as supply_breakdown,
        argMax(fromUnixTimestamp(toUInt128(rateLastUpdatedAt/1000)), (meta.block_number, meta.log_index)) as last_rate_update_timestamp,
        toJSONString([map(
            'apr', 
            toString(
                argMax(
                    JSONExtractFloat(apr, 'apr'), 
                    (meta.block_number, meta.log_index)
                )
            )
        )]) as last_updated_apr,
        argMax(apr, (meta.block_number, meta.log_index)) as apr_total,
        argMax(aprBreakdown, (meta.block_number, meta.log_index)) as apr_breakdown
    from `swell_network_curve_usdxl_usdhl_hwhlp_999.protocol_state`
    group by 1,2

    union all
    select 
        'bal_usdt0_hwhlp_999' as protocol_id,
        sub_protocol_id,
        max(timestamp) as last_update_timestamp,
        argMax(supply, (meta.block_number, meta.log_index)) as last_updated_total_supply,
        argMax(exchangeRate, (meta.block_number, meta.log_index)) as last_updated_exchange_rate,
        argMax(supplyUsd, (meta.block_number, meta.log_index)) as last_updated_supply_usd,
        argMax(supplyBreakdown, (meta.block_number, meta.log_index)) as supply_breakdown,
        argMax(fromUnixTimestamp(toUInt128(rateLastUpdatedAt/1000)), (meta.block_number, meta.log_index)) as last_rate_update_timestamp,
        toJSONString([map(
            'apr', 
            toString(
                argMax(
                    JSONExtractFloat(apr, 'apr'), 
                    (meta.block_number, meta.log_index)
                )
            )
        )]) as last_updated_apr,
        argMax(apr, (meta.block_number, meta.log_index)) as apr_total,
        argMax(aprBreakdown, (meta.block_number, meta.log_index)) as apr_breakdown
    from `swell_network_bal_usdt0_hwhlp_999.protocol_state`
    group by 1,2
),
kitten_data as (
    select 
        'kittenswap_hwhlp_usdt0_999' as protocol_id,
        '' as sub_protocol_id,
        max(timestamp) as last_update_timestamp,
        -- argMax(liquidity, (meta.block_number, meta.log_index)) as last_updated_total_supply,
        0 as last_updated_total_supply,
        toDecimal128(1, 18) as last_updated_exchange_rate,
        argMax(supplyUsd, (meta.block_number, meta.log_index)) as last_updated_supply_usd,
        argMax(supplyBreakdown, (meta.block_number, meta.log_index)) as supply_breakdown,
        max(timestamp) as last_rate_update_timestamp,
        toJSONString([map(
            'apr', 
            toString(
                argMax(
                    JSONExtractFloat(aprTotal, 'apr'), 
                    (meta.block_number, meta.log_index)
                )
            )
        )]) as last_updated_apr,
        argMax(aprTotal, (meta.block_number, meta.log_index)) as apr_total,
        argMax(aprBreakdown, (meta.block_number, meta.log_index)) as apr_breakdown
    from `swell_network_kittenswap_hwhlp_usdt0_999.protocol_state`
    group by 1,2
    union all

    select 
        'projectx_hwhlp_usdt0_500_999' as protocol_id,
        '' as sub_protocol_id,
        max(timestamp) as last_update_timestamp,
        -- argMax(liquidity, (meta.block_number, meta.log_index)) as last_updated_total_supply,
        0 as last_updated_total_supply,
        toDecimal128(1, 18) as last_updated_exchange_rate,
        argMax(supplyUsd, (meta.block_number, meta.log_index)) as last_updated_supply_usd,
        argMax(supplyBreakdown, (meta.block_number, meta.log_index)) as supply_breakdown,
        max(timestamp) as last_rate_update_timestamp,
        toJSONString([map(
            'apr', 
            toString(
                argMax(
                    JSONExtractFloat(aprTotal, 'apr'), 
                    (meta.block_number, meta.log_index)
                )
            )
        )]) as last_updated_apr,
        argMax(aprTotal, (meta.block_number, meta.log_index)) as apr_total,
        argMax(aprBreakdown, (meta.block_number, meta.log_index)) as apr_breakdown
    from `swell_network_projectx_hwhlp_usdt0_500_999.protocol_state`
    group by 1,2
    union all

    select 
        'ultrasolid_hwhlp_usdt0_100_999' as protocol_id,
        '' as sub_protocol_id,
        max(timestamp) as last_update_timestamp,
        -- argMax(liquidity, (meta.block_number, meta.log_index)) as last_updated_total_supply,
        0 as last_updated_total_supply,
        toDecimal128(1, 18) as last_updated_exchange_rate,
        argMax(supplyUsd, (meta.block_number, meta.log_index)) as last_updated_supply_usd,
        argMax(supplyBreakdown, (meta.block_number, meta.log_index)) as supply_breakdown,
        max(timestamp) as last_rate_update_timestamp,
        toJSONString([map(
            'apr', 
            toString(
                argMax(
                    JSONExtractFloat(aprTotal, 'apr'), 
                    (meta.block_number, meta.log_index)
                )
            )
        )]) as last_updated_apr,
        argMax(aprTotal, (meta.block_number, meta.log_index)) as apr_total,
        argMax(aprBreakdown, (meta.block_number, meta.log_index)) as apr_breakdown
    from `swell_network_ultrasolid_hwhlp_usdt0_100_999.protocol_state`
    group by 1,2
)

select * from hypurr_data
-- union all
-- select * from bunni_data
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