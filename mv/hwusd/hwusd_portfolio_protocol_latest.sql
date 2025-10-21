with 
hw_data as (
    select 
        'hwusd_999' as protocol_id,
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
    from `protocol_state`
    group by 1,2

    union all
    select 
        'hwusd_1' as protocol_id,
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
    from `swell_network_hwusd_1.protocol_state`
    group by 1,2

    union all
    select 
        'hwusd_8453' as protocol_id,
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
    from `swell_network_hwusd_8453.protocol_state`
    group by 1,2
)

select * from hw_data