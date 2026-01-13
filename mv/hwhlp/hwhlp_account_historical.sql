with 
curve_data as (
    select *,
        'curve_usde_usdt0_hwhlp_999' as protocol_id
    from `swell_network_curve_usde_usdt0_hwhlp_999.account_snapshot`
    union all
    select *,
        'curve_hwhlp_usdhl_999' as protocol_id
    from `swell_network_curve_hwhlp_usdhl_999.account_snapshot`
    union all
    select *,
        'curve_usdxl_usdhl_hwhlp_999' as protocol_id
    from `swell_network_curve_usdxl_usdhl_hwhlp_999.account_snapshot`
    union all
    select *,
        'bal_usdt0_hwhlp_999' as protocol_id
    from `swell_network_bal_usdt0_hwhlp_999.account_snapshot`
),
kitten_data as (
    select *,
        'kittenswap_hwhlp_usdt0_999' as protocol_id
    from `swell_network_kittenswap_hwhlp_usdt0_999.account_snapshot`
    union all
    select *,
        'projectx_hwhlp_usdt0_500_999' as protocol_id
    from `swell_network_projectx_hwhlp_usdt0_500_999.account_snapshot`
    union all
    select *,
        'ultrasolid_hwhlp_usdt0_100_999' as protocol_id
    from `swell_network_ultrasolid_hwhlp_usdt0_100_999.account_snapshot`
),
hypurr_data as (
    select *,
        'hypurr_hwhlp_usdt0_999' as protocol_id
    from `swell_network_hypurr_hwhlp_usdt0_999.account_snapshot`
    union all
    select *,
        'hypurr_hwhlp_usdhl_999' as protocol_id
    from `swell_network_hypurr_hwhlp_usdhl_999.account_snapshot`
    union all
    select *,
        'hypurr_pthwhlp_usdt0_999' as protocol_id
    from `swell_network_hypurr_pthwhlp_usdt0_999.account_snapshot`
    union all
    select *,
        'timeswap_hwhlp_usdt0_999' as protocol_id
    from `swell_network_timeswap_hwhlp_usdt0_999.account_snapshot`
    union all
    select *,
        'felix_hwhlp_usdhl_999' as protocol_id
    from `swell_network_felix_hwhlp_usdhl_999.account_snapshot`
    union all
    select *,
        'felix_hwhlp_usdt0_999' as protocol_id
    from `swell_network_felix_hwhlp_usdt0_999.account_snapshot`
    union all
    select *,
        'hystable_hwhlp_usde_999' as protocol_id
    from `swell_network_hystable_hwhlp_usde_999.account_snapshot`
    union all
    select *,
        'hystable_hwhlp_usdt0_999' as protocol_id
    from `swell_network_hystable_hwhlp_usdt0_999.account_snapshot`
    union all
    select *,
        'hystable_hwhlp_ush_999' as protocol_id
    from `swell_network_hystable_hwhlp_ush_999.account_snapshot`
),
hlp_data as (
    select *,
        'hwhlp_999' as protocol_id
    from `swell_network_hwhlp_999.account_snapshot`
    union all
    select *,
        'hwhlp_1' as protocol_id
    from `swell_network_hwhlp_1.account_snapshot`
),
erc_data as (
    select *,
        'felix_vault_usdhl_999' as protocol_id
    from `swell_network_felix_vault_usdhl_999.account_snapshot`
    union all
    select *,
        'felix_vault_usdt0_999' as protocol_id
    from `swell_network_felix_vault_usdt0_999.account_snapshot`
    union all
    select *,
        'hystable_vault_usde_999' as protocol_id
    from `swell_network_hystable_vault_usde_999.account_snapshot`
    union all
    select *,
        'hystable_vault_usdt0_999' as protocol_id
    from `swell_network_hystable_vault_usdt0_999.account_snapshot`
    -- union all
    -- NOW moved to erc_gauge
    -- select *,
    --     'hystable_vault_ush_999' as protocol_id
    -- from `swell_network_hystable_vault_ush_999.account_snapshot`
    -- union all
),
pendle_erc_data as (
    select *,
        'pendlesy_hwhlp_1' as protocol_id
    from `swell_network_pendlesy_hwhlp_1.account_snapshot`
    union all
    select *,
        'pendlept_hwhlp_20260925_1' as protocol_id
    from `swell_network_pendlept_hwhlp_20260925_1.account_snapshot`
    union all
    select *,
        'pendleyt_hwhlp_20260925_1' as protocol_id
    from `swell_network_pendleyt_hwhlp_20260925_1.account_snapshot`
    -- where timestamp <= toDateTime('2025-09-25 00:15:00')
    union all
    select *,
        'pendlept_hwhlp_20251218_1' as protocol_id
    from `swell_network_pendlept_hwhlp_20251218_1.account_snapshot`
    union all
    select *,
        'pendleyt_hwhlp_20251218_1' as protocol_id
    from `swell_network_pendleyt_hwhlp_20251218_1.account_snapshot`
    union all
    select *,
        'pendlept_hwhlp_20260626_1' as protocol_id
    from `swell_network_pendlept_hwhlp_20260626_1.account_snapshot`
    union all
    select *,
        'pendleyt_hwhlp_20260626_1' as protocol_id
    from `swell_network_pendleyt_hwhlp_20260626_1.account_snapshot`
    union all
    select *,
        'pendlesy_hwhlp_999' as protocol_id
    from `swell_network_pendlesy_hwhlp_999.account_snapshot`
    union all
    select *,
        'pendlept_hwhlp_20261218_999' as protocol_id
    from `swell_network_pendlept_hwhlp_20261218_999.account_snapshot`
    union all
    select *,
        'pendleyt_hwhlp_20261218_999' as protocol_id
    from `swell_network_pendleyt_hwhlp_20261218_999.account_snapshot`
    union all
    select *,
        'pendlept_hwhlp_20260626_999' as protocol_id
    from `swell_network_pendlept_hwhlp_20260626_999.account_snapshot`
    union all
    select *,
        'pendleyt_hwhlp_20260626_999' as protocol_id
    from `swell_network_pendleyt_hwhlp_20260626_999.account_snapshot`
),
erc_gauge_data as (
    select *,
        'hystable_vault_ush_999' as protocol_id
    from `swell_network_hystable_vault_ush_999.account_snapshot`
),
hydrive_col as (
    select *,
        'hydrive_col_hwhlp_999' as protocol_id
    from `swell_network_hydrive_col_hwhlp_999.account_snapshot`
),
hydrive_borrow as (
    select *,
        'hydrive_pioneer_usdt0_999' as protocol_id
    from `swell_network_hydrive_pioneer_usdt0_999.account_snapshot`
),
euler_data as (
    select *,
        'euler_col_hwhlp_1' as protocol_id
    from `swell_network_euler_col_hwhlp_1.account_snapshot`
    union all
    select *,
        'euler_col_pthwhlp_1' as protocol_id 
    from `swell_network_euler_col_pthwhlp_1.account_snapshot`
),
euler_borrow_data as (
    select *,
        'euler_frontier_usdc_' || sub_protocol_id || '_1' as protocol_id
    from `swell_network_euler_frontier_usdc_1.account_snapshot`
    union all
    select *,
        'euler_frontier_usdt_' || sub_protocol_id || '_1' as protocol_id
    from `swell_network_euler_frontier_usdt_1.account_snapshot`
),
pendle_lp as (
    select *,
        'pendlelp_hwhlp_20260925_1' as protocol_id
    from `swell_network_pendlelp_hwhlp_20260925_1.account_snapshot`
    -- where timestamp <= toDateTime('2025-09-25 00:15:00')
    union all
    select *,
        'pendlelp_hwhlp_20251218_1' as protocol_id
    from `swell_network_pendlelp_hwhlp_20251218_1.account_snapshot`
    union all
    select *,
        'pendlelp_hwhlp_20261218_999' as protocol_id
    from `swell_network_pendlelp_hwhlp_20261218_999.account_snapshot`
    union all
    select *,
        'pendlelp_hwhlp_20260626_1' as protocol_id
    from `swell_network_pendlelp_hwhlp_20260626_1.account_snapshot`
    union all
    select *,
        'pendlelp_hwhlp_20260626_999' as protocol_id
    from `swell_network_pendlelp_hwhlp_20260626_999.account_snapshot`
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
    from pendle_erc_data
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
        arrayJoin(JSONExtractArrayRaw(points)) as points_flat
    from erc_gauge_data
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
        arrayJoin(JSONExtractArrayRaw(points)) as points_flat
    from hydrive_col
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
        arrayJoin(JSONExtractArrayRaw(points)) as points_flat
    from hydrive_borrow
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
        subAccountId as sub_protocol_id,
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
    from euler_borrow_data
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
    from hypurr_data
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
    -- union all
    -- select 
    --     'bunni_hwhlp_usdt_1' as protocol_id,
    --     sub_protocol_id,
    --     timestamp,
    --     meta.block_number as block_number,
    --     meta.log_index as log_index,
    --     account,
    --     points,
    --     newBalanceUSD,
    --     newBalance,
    --     newBalanceBreakDown,
    --     arrayJoin(JSONExtractArrayRaw(points)) as points_flat
    -- from `swell_network_bunni_hwhlp_usdt_1.account_snapshot`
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
    order by point_id
)

select -- *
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
where date > toDate('2025-09-20')
-- where account = '0xFee2D4498085581DDE097b9924E4E3544682D767'
group by 1,2,3,4--,4,5,6
order by date desc

-- select * from raw_data
-- order by timestamp desc