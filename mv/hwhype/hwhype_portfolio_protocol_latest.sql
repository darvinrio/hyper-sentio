with 
hwhype_data as (
    select 
        -- *
        'hwhype_999' as protocol_id,
        '' as sub_protocol_id,
        max(timestamp) as last_update_timestamp,
        argMax(newTotalSupply, (meta.block_number, meta.log_index)) as last_updated_total_supply,
        argMax(newExchangeRate, (meta.block_number, meta.log_index)) as last_updated_exchange_rate,
        argMax(supplyUsd, (meta.block_number, meta.log_index)) as last_updated_supply_usd,
        toJSONString([]) as supply_breakdown,
        argMax(fromUnixTimestamp(toUInt128(newUpdatedAt/1000)), (meta.block_number, meta.log_index)) as last_rate_update_timestamp,
        toJSONString([map('aprId', 'supply', 'apr', toString(argMax(apr, (meta.block_number, meta.log_index))))]) as last_updated_apr,
        argMax(totalApr, (meta.block_number, meta.log_index)) as apr_total,
        toJSONString([]) as apr_breakdown
    from `protocol_state`
    group by protocol_id, sub_protocol_id
),
pendle_lp_data as (
    select 
        'pendlelp_hwhype_20261218_999' as protocol_id,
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
    from `swell_network_pendlelp_hwhype_20261218_999.protocol_state`
    group by 1,2


    union all
    select 
        'pendlelp_hwhype_20260626_999' as protocol_id,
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
    from `swell_network_pendlelp_hwhype_20260626_999.protocol_state`
    group by 1,2
),
erc_data as (
    select 
        'pendlesy_hwhype_999' as protocol_id,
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
    from `swell_network_pendlesy_hwhype_999.protocol_state`
    group by 1,2

    union all
    select 
        'pendlept_hwhype_20261218_999' as protocol_id,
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
    from `swell_network_pendlept_hwhype_20261218_999.protocol_state`
    group by 1,2

    union all
    select 
        'pendleyt_hwhype_20261218_999' as protocol_id,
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
    from `swell_network_pendleyt_hwhype_20261218_999.protocol_state`
    group by 1,2



    union all
    select 
        'pendlept_hwhype_20260626_999' as protocol_id,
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
    from `swell_network_pendlept_hwhype_20260626_999.protocol_state`
    group by 1,2

    union all
    select 
        'pendleyt_hwhype_20260626_999' as protocol_id,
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
    from `swell_network_pendleyt_hwhype_20260626_999.protocol_state`
    group by 1,2

    union all
    select 
        'mewler_col_hwhype_999' as protocol_id,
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
    from `swell_network_mewler_col_hwhype_999.protocol_state`
    group by 1,2
),
kitten_data as (
    select 
        'upheaval_hwhype_khype_500_999' as protocol_id,
        '' as sub_protocol_id,
        max(timestamp) as last_update_timestamp,
        -- argMax(liquidity, (meta.block_number, meta.log_index)) as last_updated_total_supply,
        toDecimal128(0, 18) as last_updated_total_supply,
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
    from `swell_network_upheaval_hwhype_khype_500_999.protocol_state`
    group by 1,2
),
curve_data as (
    select 
        'curve_whype_hwype_999' as protocol_id,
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
    from `swell_network_curve_whype_hwype_999.protocol_state`
    group by 1,2
)

select *
from hwhype_data
union all
select * from erc_data
union all
select * from pendle_lp_data
union all
select * from kitten_data
union all
select * from curve_data