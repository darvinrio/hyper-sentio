with 
aave_data as (
    select 
        timestamp,
        protocol_id,
        '' as sub_protocol_id,
        vaultName as vault_name,
        account,
        aprBreakdown as apr_breakdown,
        aprTotal as apr_total,
        balance,
        balanceUsd as balance_usd,
        lastRate as last_rate,
        lastApr as last_apr
    from `swell_network_hypurrfi_999.yieldBalance`
    union all
    select 
        timestamp,
        protocol_id,
        '' as sub_protocol_id,
        vaultName as vault_name,
        account,
        aprBreakdown as apr_breakdown,
        aprTotal as apr_total,
        balance,
        balanceUsd as balance_usd,
        lastRate as last_rate,
        lastApr as last_apr
    from `swell_network_hyperlend_999.yieldBalance`
    union all
    select 
        timestamp,
        protocol_id,
        '' as sub_protocol_id,
        vaultName as vault_name,
        account,
        aprBreakdown as apr_breakdown,
        aprTotal as apr_total,
        balance,
        balanceUsd as balance_usd,
        lastRate as last_rate,
        lastApr as last_apr
    from `swell_network_erc20_999.yieldBalance`
    union all
    select 
        timestamp,
        protocol_id,
        '' as sub_protocol_id,
        vaultName as vault_name,
        account,
        aprBreakdown as apr_breakdown,
        aprTotal as apr_total,
        balance,
        balanceUsd as balance_usd,
        lastRate as last_rate,
        lastApr as last_apr
    from `swell_network_erc20_1.yieldBalance`
    union all
    select 
        timestamp,
        protocol_id,
        '' as sub_protocol_id,
        vaultName as vault_name,
        account,
        aprBreakdown as apr_breakdown,
        aprTotal as apr_total,
        balance,
        balanceUsd as balance_usd,
        lastRate as last_rate,
        lastApr as last_apr
    from `swell_network_erc20_8453.yieldBalance`
    union all
    select 
        timestamp,
        protocol_id,
        '' as sub_protocol_id,
        vaultName as vault_name,
        account,
        aprBreakdown as apr_breakdown,
        aprTotal as apr_total,
        balance,
        balanceUsd as balance_usd,
        lastRate as last_rate,
        lastApr as last_apr
    from `swell_network_aave_1.yieldBalance`
    -- union all
    -- select 
    --     timestamp,
    --     protocol_id,
    --     '' as sub_protocol_id,
    --     vaultName as vault_name,
    --     account,
    --     aprBreakdown as apr_breakdown,
    --     aprTotal as apr_total,
    --     balance,
    --     balanceUsd as balance_usd,
    --     lastRate as last_rate,
    --     lastApr as last_apr
    -- from `swell_network_aave_8453.yieldBalance`
),
meta_morpho_data as (
    select 
        toStartOfInterval(timestamp, INTERVAL 4 HOUR) as timestamp,
        protocol_id,
        '' as sub_protocol_id,
        vaultName as vault_name,
        account,
        argMax(aprBreakdown, timestamp) as apr_breakdown,
        argMax(aprTotal, timestamp) as apr_total,
        argMax(balance, timestamp) as balance, 
        argMax(balanceUsd, timestamp) as balance_usd,
        argMax(lastRate, timestamp) as last_rate,
        argMax(lastApr, timestamp) as last_apr
    from `swell_network_felix_999.yieldBalance`
    group by 1,2,3,4,5
    -- union all
    -- select 
    --     toStartOfInterval(timestamp, INTERVAL 4 HOUR) as timestamp,
    --     protocol_id,
    --     '' as sub_protocol_id,
    --     vaultName as vault_name,
    --     account,
    --     argMax(aprBreakdown, timestamp) as apr_breakdown,
    --     argMax(aprTotal, timestamp) as apr_total,
    --     argMax(balance, timestamp) as balance, 
    --     argMax(balanceUsd, timestamp) as balance_usd,
    --     argMax(lastRate, timestamp) as last_rate,
    --     argMax(lastApr, timestamp) as last_apr
    -- from `swell_network_morpho_1.yieldBalance`
    -- group by 1,2,3,4,5
    -- union all
    -- select 
    --     toStartOfInterval(timestamp, INTERVAL 4 HOUR) as timestamp,
    --     protocol_id,
    --     '' as sub_protocol_id,
    --     vaultName as vault_name,
    --     account,
    --     argMax(aprBreakdown, timestamp) as apr_breakdown,
    --     argMax(aprTotal, timestamp) as apr_total,
    --     argMax(balance, timestamp) as balance, 
    --     argMax(balanceUsd, timestamp) as balance_usd,
    --     argMax(lastRate, timestamp) as last_rate,
    --     argMax(lastApr, timestamp) as last_apr
    -- from `swell_network_morpho_8453.yieldBalance`
    -- group by 1,2,3,4,5
),
all_data as (
    select * from aave_data
    union all
    select * from meta_morpho_data
),
aggregations as (
    select 
        toStartOfInterval(timestamp, INTERVAL 4 HOUR) as timestamp,
        protocol_id,
        sub_protocol_id,
        vault_name,
        account,
        argMax(apr_breakdown, timestamp) as apr_breakdown,
        argMax(apr_total, timestamp) as apr_total,
        argMax(balance, timestamp) as balance, 
        argMax(balance_usd, timestamp) as balance_usd,
        argMax(last_rate, timestamp) as last_rate,
        argMax(last_apr, timestamp) as last_apr
    from all_data
    group by 1,2,3,4,5
)

select 
    timestamp,
    protocol_id,
    sub_protocol_id,
    vault_name,
    account,
    apr_breakdown,
    apr_total,
    balance, 
    balance_usd,
    last_rate,
    last_apr,

    (sum(last_apr*balance_usd) over(partition by account, timestamp))/
        (sum(balance_usd) over (partition by account, timestamp)) as front_apr
from aggregations
order by timestamp desc