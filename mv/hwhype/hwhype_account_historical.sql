with 
hlp_data as (
    select *,
        'hwhype_999' as protocol_id
    from `swell_network_hwhype_999.account_snapshot`
),
pendle_lp as (
    select *,
        'pendlelp_hwhype_20261218_999' as protocol_id
    from `swell_network_pendlelp_hwhype_20261218_999.account_snapshot`
    union all
    select *,
        'pendlelp_hwhype_20260626_999' as protocol_id
    from `swell_network_pendlelp_hwhype_20260626_999.account_snapshot`
),
euler_data as (
    select *,
        'mewler_col_hwhype_999' as protocol_id
    from `swell_network_mewler_col_hwhype_999.account_snapshot`
),
erc_data as (
    select *,
        'pendlesy_hwhype_999' as protocol_id
    from `swell_network_pendlesy_hwhype_999.account_snapshot`
    union all
    select *,
        'pendlept_hwhype_20261218_999' as protocol_id
    from `swell_network_pendlept_hwhype_20261218_999.account_snapshot`
    union all
    select *,
        'pendleyt_hwhype_20261218_999' as protocol_id
    from `swell_network_pendleyt_hwhype_20261218_999.account_snapshot`
    union all
    select *,
        'pendlept_hwhype_20260626_999' as protocol_id
    from `swell_network_pendlept_hwhype_20260626_999.account_snapshot`
    union all
    select *,
        'pendleyt_hwhype_20260626_999' as protocol_id
    from `swell_network_pendleyt_hwhype_20260626_999.account_snapshot`
),
kitten_data as (
    select *,
        'upheaval_hwhype_khype_500_999' as protocol_id
    from `swell_network_upheaval_hwhype_khype_500_999.account_snapshot`
),
curve_data as (
    select *,
        'curve_whype_hwype_999' as protocol_id
    from `swell_network_curve_whype_hwype_999.account_snapshot`
),
raw_data as (
    select 
        protocol_id,
        '' as sub_protocol_id,
        timestamp,
        meta.block_number as block_number,
        meta.log_index as log_index,
        account,
        points,
        newBalanceUSD,
        newBalance,
        toJSONString([]) as newBalanceBreakDown,
        arrayJoin(JSONExtractArrayRaw(points)) as points_flat
    from hlp_data
    union all
    select 
        protocol_id,
        '' as sub_protocol_id,
        timestamp,
        meta.block_number as block_number,
        meta.log_index as log_index,
        account,
        points,
        newBalanceUSD,
        newBalance,
        toJSONString([]) as newBalanceBreakDown,
        -- handling scenario where pt gets no points
        arrayJoin(JSONExtractArrayRaw(
            case when points = '[]' 
                then '[{"pointId":"waves","totalPointsEarned":"0"}]'
                else points
            end
        )) as points_flat
    from erc_data
    union all
    select 
        protocol_id,
        sub_protocol_id,
        timestamp,
        meta.block_number as block_number,
        meta.log_index as log_index,
        account,
        points,
        newBalanceUSD,
        newBalance,
        toJSONString([]) as newBalanceBreakDown,
        -- handling scenario where pt gets no points
        arrayJoin(JSONExtractArrayRaw(
            case when points = '[]' 
                then '[{"pointId":"waves","totalPointsEarned":"0"}]'
                else points
            end
        )) as points_flat
    from euler_data
    union all
    select 
        protocol_id,
        sub_protocol_id,
        timestamp,
        meta.block_number as block_number,
        meta.log_index as log_index,
        account,
        points,
        newBalanceUSD,
        newBalance,
        newBalanceBreakDown,
        arrayJoin(JSONExtractArrayRaw(points)) as points_flat
    from pendle_lp
    union all
    select 
        protocol_id,
        id as sub_protocol_id,
        timestamp,
        meta.block_number as block_number,
        meta.log_index as log_index,
        account,
        points,
        newBalanceUSD,
        0 as newBalance,
        newBalanceBreakDown,
        arrayJoin(JSONExtractArrayRaw(points)) as points_flat
    from kitten_data
    union all
    select 
        protocol_id,
        sub_protocol_id,
        timestamp,
        meta.block_number as block_number,
        meta.log_index as log_index,
        account,
        points,
        newBalanceUSD,
        newBalance,
        newBalanceBreakDown,
        arrayJoin(JSONExtractArrayRaw(points)) as points_flat
    from curve_data
),
point_wise_aggr as (
    select
        -- toStartOfInterval(timestamp, INTERVAL 4 HOUR) as date,
        date_trunc('day', timestamp-interval '15' minute) as date,
        protocol_id,
        sub_protocol_id,
        account,
        -- JSONExtractString(points_flat, 'pointId') as point_id,
        case when JSONExtractString(points_flat, 'pointId') = 'wave' then
            case 
                when timestamp >= toDateTime('2025-11-21 00:15:00') then 'wave_s3'
                when timestamp >= toDateTime('2025-08-29 00:15:00') then 'wave_s2' 
            else 'wave' end
        else JSONExtractString(points_flat, 'pointId') end as point_id,
        sum(toDecimal128(JSONExtractString(points_flat, 'totalPointsEarned'),18)) as points,
        argMax(newBalanceUSD, (block_number, log_index)) as latest_usd_balance,
        argMax(newBalanceBreakDown, (block_number, log_index)) as latest_balance_breakdown,
        argMax(newBalance, (block_number, log_index)) as latest_balance,
        max(timestamp) as last_update_timestamp
    from raw_data
    group by 1,2,3,4,5
    order by date, point_id
)

select
    date,
    protocol_id,
    sub_protocol_id,
    account,
    argMax(latest_usd_balance, last_update_timestamp) as latest_usd_balance,
    argMax(latest_balance, last_update_timestamp) as latest_balance,
    argMax(latest_balance_breakdown, last_update_timestamp) as latest_balance_breakdown,
    -- last_update_timestamp,
    toJSONString(
        arrayMap(
            x -> map('point_id', x.1, 'points', toString(x.2)),
            groupArray((point_id, points))
        )
    ) AS points,
    toJSONString(
        arrayMap(
            x -> map('point_id', x.1, 'last_update_timestamp', toString(x.2)),
            groupArray((point_id, last_update_timestamp))
        )
    ) AS last_update_timestamps
from point_wise_aggr
-- where account = '0xFee2D4498085581DDE097b9924E4E3544682D767'
-- and protocol_id = 'felix_hwhlp_usdhl_999'
-- and sub_protocol_id = 'Collateral'
group by 1,2,3,4--,5,6,7,8
order by date desc
-- select * from raw_data
-- order by timestamp desc