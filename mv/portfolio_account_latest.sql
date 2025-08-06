with 
curve_data as (
    select
        'curve_usde_usdt0_hwhlp_999' as protocol_id,
        sub_protocol_id,
        account,
        argMax(newBalanceUSD, (block_number, log_index)) as latest_usd_balance,
        argMax(newBalance, (block_number, log_index)) as latest_balance,
        argMax(newBalanceBreakDown, (block_number, log_index)) as latest_balance_breakdown,
        max(timestamp) as last_update_timestamp,
        argMax(points, (block_number, log_index)) as latest_points
    from `swell_network_curve_usde_usdt0_hwhlp_999.account_snapshot`
    group by 1,2,3
    
    union all
    
    select
        'curve_hwhlp_usdhl_999' as protocol_id,
        sub_protocol_id,
        account,
        argMax(newBalanceUSD, (block_number, log_index)) as latest_usd_balance,
        argMax(newBalance, (block_number, log_index)) as latest_balance,
        argMax(newBalanceBreakDown, (block_number, log_index)) as latest_balance_breakdown,
        max(timestamp) as last_update_timestamp,
        argMax(points, (block_number, log_index)) as latest_points
    from `swell_network_curve_hwhlp_usdhl_999.account_snapshot`
    group by 1,2,3
    
    union all
    
    select
        'curve_usdxl_usdhl_hwhlp_999' as protocol_id,
        sub_protocol_id,
        account,
        argMax(newBalanceUSD, (block_number, log_index)) as latest_usd_balance,
        argMax(newBalance, (block_number, log_index)) as latest_balance,
        argMax(newBalanceBreakDown, (block_number, log_index)) as latest_balance_breakdown,
        max(timestamp) as last_update_timestamp,
        argMax(points, (block_number, log_index)) as latest_points
    from `swell_network_curve_usdxl_usdhl_hwhlp_999.account_snapshot`
    group by 1,2,3
    
    union all
    
    select
        'bal_usdt0_hwhlp_999' as protocol_id,
        sub_protocol_id,
        account,
        argMax(newBalanceUSD, (block_number, log_index)) as latest_usd_balance,
        argMax(newBalance, (block_number, log_index)) as latest_balance,
        argMax(newBalanceBreakDown, (block_number, log_index)) as latest_balance_breakdown,
        max(timestamp) as last_update_timestamp,
        argMax(points, (block_number, log_index)) as latest_points
    from `swell_network_bal_usdt0_hwhlp_999.account_snapshot`
    group by 1,2,3
),

hypurr_data as (
    select
        'hypurr_hwhlp_usdt0_999' as protocol_id,
        sub_protocol_id,
        account,
        argMax(newBalanceUSD, (block_number, log_index)) as latest_usd_balance,
        argMax(newBalance, (block_number, log_index)) as latest_balance,
        argMax(newBalanceBreakDown, (block_number, log_index)) as latest_balance_breakdown,
        max(timestamp) as last_update_timestamp,
        argMax(points, (block_number, log_index)) as latest_points
    from `swell_network_hypurr_hwhlp_usdt0_999.account_snapshot`
    group by 1,2,3
    
    union all
    
    select
        'hypurr_hwhlp_usdhl_999' as protocol_id,
        sub_protocol_id,
        account,
        argMax(newBalanceUSD, (block_number, log_index)) as latest_usd_balance,
        argMax(newBalance, (block_number, log_index)) as latest_balance,
        argMax(newBalanceBreakDown, (block_number, log_index)) as latest_balance_breakdown,
        max(timestamp) as last_update_timestamp,
        argMax(points, (block_number, log_index)) as latest_points
    from `swell_network_hypurr_hwhlp_usdhl_999.account_snapshot`
    group by 1,2,3
    
    union all
    
    select
        'timeswap_hwhlp_usdt0_999' as protocol_id,
        sub_protocol_id,
        account,
        argMax(newBalanceUSD, (block_number, log_index)) as latest_usd_balance,
        argMax(newBalance, (block_number, log_index)) as latest_balance,
        argMax(newBalanceBreakDown, (block_number, log_index)) as latest_balance_breakdown,
        max(timestamp) as last_update_timestamp,
        argMax(points, (block_number, log_index)) as latest_points
    from `swell_network_timeswap_hwhlp_usdt0_999.account_snapshot`
    group by 1,2,3
    
    union all
    
    select
        'felix_hwhlp_usdhl_999' as protocol_id,
        sub_protocol_id,
        account,
        argMax(newBalanceUSD, (block_number, log_index)) as latest_usd_balance,
        argMax(newBalance, (block_number, log_index)) as latest_balance,
        argMax(newBalanceBreakDown, (block_number, log_index)) as latest_balance_breakdown,
        max(timestamp) as last_update_timestamp,
        argMax(points, (block_number, log_index)) as latest_points
    from `swell_network_felix_hwhlp_usdhl_999.account_snapshot`
    group by 1,2,3
),

hlp_data as (
    select
        'hwhlp_999' as protocol_id,
        '' as sub_protocol_id,
        account,
        argMax(newBalanceUSD, (block_number, log_index)) as latest_usd_balance,
        argMax(newBalance, (block_number, log_index)) as latest_balance,
        toJSONString([]) as latest_balance_breakdown,
        max(timestamp) as last_update_timestamp,
        argMax(points, (block_number, log_index)) as latest_points
    from `account_snapshot`
    group by 1,2,3
    
    union all
    
    select
        'hwhlp_1' as protocol_id,
        '' as sub_protocol_id,
        account,
        argMax(newBalanceUSD, (block_number, log_index)) as latest_usd_balance,
        argMax(newBalance, (block_number, log_index)) as latest_balance,
        toJSONString([]) as latest_balance_breakdown,
        max(timestamp) as last_update_timestamp,
        argMax(points, (block_number, log_index)) as latest_points
    from `swell_network_hwhlp_1.account_snapshot`
    group by 1,2,3
),

erc_data as (
    select
        'felix_vault_usdhl_999' as protocol_id,
        '' as sub_protocol_id,
        account,
        argMax(newBalanceUSD, (block_number, log_index)) as latest_usd_balance,
        argMax(newBalance, (block_number, log_index)) as latest_balance,
        toJSONString([]) as latest_balance_breakdown,
        max(timestamp) as last_update_timestamp,
        argMax(points, (block_number, log_index)) as latest_points
    from `swell_network_felix_vault_usdhl_999.account_snapshot`
    group by 1,2,3
    
    union all
    
    select
        'pendlesy_hwhlp_1' as protocol_id,
        '' as sub_protocol_id,
        account,
        argMax(newBalanceUSD, (block_number, log_index)) as latest_usd_balance,
        argMax(newBalance, (block_number, log_index)) as latest_balance,
        toJSONString([]) as latest_balance_breakdown,
        max(timestamp) as last_update_timestamp,
        argMax(points, (block_number, log_index)) as latest_points
    from `swell_network_pendlesy_hwhlp_1.account_snapshot`
    group by 1,2,3
    
    union all
    
    select
        'pendlesy_hwhlp_999' as protocol_id,
        '' as sub_protocol_id,
        account,
        argMax(newBalanceUSD, (block_number, log_index)) as latest_usd_balance,
        argMax(newBalance, (block_number, log_index)) as latest_balance,
        toJSONString([]) as latest_balance_breakdown,
        max(timestamp) as last_update_timestamp,
        argMax(points, (block_number, log_index)) as latest_points
    from `swell_network_pendlesy_hwhlp_999.account_snapshot`
    group by 1,2,3
    
    union all
    
    select
        'pendlept_hwhlp_20260925_1' as protocol_id,
        '' as sub_protocol_id,
        account,
        argMax(newBalanceUSD, (block_number, log_index)) as latest_usd_balance,
        argMax(newBalance, (block_number, log_index)) as latest_balance,
        toJSONString([]) as latest_balance_breakdown,
        max(timestamp) as last_update_timestamp,
        argMax(points, (block_number, log_index)) as latest_points
    from `swell_network_pendlept_hwhlp_20260925_1.account_snapshot`
    group by 1,2,3
    
    union all
    
    select
        'pendleyt_hwhlp_20260925_1' as protocol_id,
        '' as sub_protocol_id,
        account,
        argMax(newBalanceUSD, (block_number, log_index)) as latest_usd_balance,
        argMax(newBalance, (block_number, log_index)) as latest_balance,
        toJSONString([]) as latest_balance_breakdown,
        max(timestamp) as last_update_timestamp,
        argMax(points, (block_number, log_index)) as latest_points
    from `swell_network_pendleyt_hwhlp_20260925_1.account_snapshot`
    group by 1,2,3
    
    union all
    
    select
        'pendlept_hwhlp_20261218_999' as protocol_id,
        '' as sub_protocol_id,
        account,
        argMax(newBalanceUSD, (block_number, log_index)) as latest_usd_balance,
        argMax(newBalance, (block_number, log_index)) as latest_balance,
        toJSONString([]) as latest_balance_breakdown,
        max(timestamp) as last_update_timestamp,
        argMax(points, (block_number, log_index)) as latest_points
    from `swell_network_pendlept_hwhlp_20261218_999.account_snapshot`
    group by 1,2,3
    
    union all
    
    select
        'pendleyt_hwhlp_20261218_999' as protocol_id,
        '' as sub_protocol_id,
        account,
        argMax(newBalanceUSD, (block_number, log_index)) as latest_usd_balance,
        argMax(newBalance, (block_number, log_index)) as latest_balance,
        toJSONString([]) as latest_balance_breakdown,
        max(timestamp) as last_update_timestamp,
        argMax(points, (block_number, log_index)) as latest_points
    from `swell_network_pendleyt_hwhlp_20261218_999.account_snapshot`
    group by 1,2,3
),

euler_data as (
    select
        'euler_col_hwhlp_1' as protocol_id,
        '' as sub_protocol_id,
        account,
        argMax(newBalanceUSD, (block_number, log_index)) as latest_usd_balance,
        argMax(newBalance, (block_number, log_index)) as latest_balance,
        toJSONString([]) as latest_balance_breakdown,
        max(timestamp) as last_update_timestamp,
        argMax(points, (block_number, log_index)) as latest_points
    from `swell_network_euler_col_hwhlp_1.account_snapshot`
    group by 1,2,3
    
    union all
    
    select
        'euler_col_pthwhlp_1' as protocol_id,
        '' as sub_protocol_id,
        account,
        argMax(newBalanceUSD, (block_number, log_index)) as latest_usd_balance,
        argMax(newBalance, (block_number, log_index)) as latest_balance,
        toJSONString([]) as latest_balance_breakdown,
        max(timestamp) as last_update_timestamp,
        argMax(points, (block_number, log_index)) as latest_points
    from `swell_network_euler_col_pthwhlp_1.account_snapshot`
    group by 1,2,3
),

euler_borrow as (
    select
        'euler_frontier_usdc_' || sub_protocol_id || '_1' as protocol_id,
        subAccountId as sub_protocol_id,
        account,
        argMax(newBalanceUSD, (block_number, log_index)) as latest_usd_balance,
        argMax(newBalance, (block_number, log_index)) as latest_balance,
        toJSONString([]) as latest_balance_breakdown,
        max(timestamp) as last_update_timestamp,
        argMax(points, (block_number, log_index)) as latest_points
    from `swell_network_euler_frontier_usdc_1.account_snapshot`
    group by 1,2,3
),

pendle_lp as (
    select
        'pendlelp_hwhlp_20260925_1' as protocol_id,
        sub_protocol_id,
        account,
        argMax(newBalanceUSD, (block_number, log_index)) as latest_usd_balance,
        argMax(newBalance, (block_number, log_index)) as latest_balance,
        argMax(newBalanceBreakDown, (block_number, log_index)) as latest_balance_breakdown,
        max(timestamp) as last_update_timestamp,
        argMax(points, (block_number, log_index)) as latest_points
    from `swell_network_pendlelp_hwhlp_20260925_1.account_snapshot`
    group by 1,2,3
    
    union all
    
    select
        'pendlelp_hwhlp_20261218_999' as protocol_id,
        sub_protocol_id,
        account,
        argMax(newBalanceUSD, (block_number, log_index)) as latest_usd_balance,
        argMax(newBalance, (block_number, log_index)) as latest_balance,
        argMax(newBalanceBreakDown, (block_number, log_index)) as latest_balance_breakdown,
        max(timestamp) as last_update_timestamp,
        argMax(points, (block_number, log_index)) as latest_points
    from `swell_network_pendlelp_hwhlp_20261218_999.account_snapshot`
    group by 1,2,3
),

kitten_data as (
    select
        'kittenswap_hwhlp_usdt0_999' as protocol_id,
        id as sub_protocol_id,
        account,
        argMax(newBalanceUSD, (block_number, log_index)) as latest_usd_balance,
        argMax(newBalance, (block_number, log_index)) as latest_balance,
        argMax(newBalanceBreakDown, (block_number, log_index)) as latest_balance_breakdown,
        max(timestamp) as last_update_timestamp,
        argMax(points, (block_number, log_index)) as latest_points
    from `swell_network_kittenswap_hwhlp_usdt0_999.account_snapshot`
    group by 1,2,3
),

bunni_data as (
    select
        'bunni_hwhlp_usdt_1' as protocol_id,
        sub_protocol_id,
        account,
        argMax(newBalanceUSD, (block_number, log_index)) as latest_usd_balance,
        argMax(newBalance, (block_number, log_index)) as latest_balance,
        argMax(newBalanceBreakDown, (block_number, log_index)) as latest_balance_breakdown,
        max(timestamp) as last_update_timestamp,
        argMax(points, (block_number, log_index)) as latest_points
    from `swell_network_bunni_hwhlp_usdt_1.account_snapshot`
    group by 1,2,3
),

aggregated_data as (
    select * from hlp_data
    union all
    select * from erc_data  
    union all
    select * from euler_data
    union all
    select * from euler_borrow
    union all
    select * from curve_data
    union all
    select * from kitten_data
    union all
    select * from hypurr_data
    union all
    select * from pendle_lp
    union all
    select * from bunni_data
),

raw_data as (
    select 
        protocol_id,
        sub_protocol_id,
        account,
        latest_usd_balance,
        latest_balance,
        latest_balance_breakdown,
        last_update_timestamp,
        arrayJoin(JSONExtractArrayRaw(
            case when latest_points = '[]' 
                then '[{"pointId":"waves","totalPointsEarned":"0"}]'
                else latest_points
            end
        )) as points_flat
    from aggregated_data
),

point_wise_aggr as (
    select
        protocol_id,
        sub_protocol_id,
        account,
        JSONExtractString(points_flat, 'pointId') as point_id,
        sum(JSONExtractFloat(points_flat, 'totalPointsEarned')) as points,
        any(latest_usd_balance) as latest_usd_balance,
        any(latest_balance_breakdown) as latest_balance_breakdown,
        any(latest_balance) as latest_balance,
        any(last_update_timestamp) as last_update_timestamp
    from raw_data
    group by 1,2,3,4
)

select 
    protocol_id,
    sub_protocol_id,
    account,
    latest_usd_balance,
    latest_balance,
    latest_balance_breakdown,
    last_update_timestamp,
    toJSONString(
        arrayMap(
            x -> map('point_id', x.1, 'points', toString(x.2)),
            groupArray((point_id, points))
        )
    ) AS points
from point_wise_aggr
group by 1,2,3,4,5,6,7
