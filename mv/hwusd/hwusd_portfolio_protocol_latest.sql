with 
hw_data as (
    select 
        'hwusd_999' as protocol_id,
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
        'hwusd_1' as protocol_id,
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
    from `swell_network_hwusd_1.protocol_state`
    group by 1,2

    union all
    select 
        'hwusd_8453' as protocol_id,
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
    from `swell_network_hwusd_8453.protocol_state`
    group by 1,2
),
kitten_data as (
    select 
        'projectx_hwusd_usdt0_200_999' as protocol_id,
        '' as sub_protocol_id,
        max(timestamp) as last_update_timestamp,
        -- argMax(liquidity, (meta.block_number, meta.log_index)) as last_updated_total_supply,
        toDecimal128(1, 18) as last_updated_total_supply,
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
    from `swell_network_projectx_hwusd_usdt0_200_999.protocol_state`
    group by 1,2
)

select * from hw_data
union all
select * from kitten_data