with
hype_rate as (
    select distinct
        subtractHours(timestamp, 4) as timestamp,
        -- timestamp,
        lastRate as hype_rate
    from `swell_network_native_hyperevm_999.yieldAPR`
),
supply_tvl as (
    select 
        date,
        protocol_id,
        last_supply,
        last_supply_usd,
        last_exchange_rate,
        apr_7d,
        apr_30d
    from `dimensional_stats`
),
backing_tvl as (
    select 
        timestamp,
        protocol_id,
        account,
        vault_name,
        balance,
        balance_usd,
        last_rate,
        last_apr,
        vault_identifier,
        underlying,
    from `yield_balances_v3`
),
combined as (
    select 
        b.timestamp as timestamp,
        b.protocol_id as pos_protocol_id,
        b.account as pos_account,
        b.vault_name as vault_name,
        b.balance as pos_balance,
        b.balance_usd as pos_balance_usd,
        b.last_rate as pos_exchange_rate,
        b.last_apr as pos_component_apr,
        case 
            when abs(s.last_supply_usd) <= 0 then 0 
            else abs(b.balance_usd) / s.last_supply_usd 
        end as pos_weight,
        b.last_apr * pos_weight as pos_weighted_apr,

        b.vault_identifier as vault_identifier,
        b.underlying as underlying,
        s.last_exchange_rate as vault_exchange_rate,
        s.apr_7d as vault_apr_7d,
        s.apr_30d as vault_apr_30d,
        s.last_supply_usd as vault_last_supply_usd,
        s.last_supply as vault_last_supply,

        -- s2.last_exchange_rate as pos_exchange_rate,
        s2.apr_7d as pos_apr_7d,
        s2.apr_30d as pos_apr_30d,

        case 
            when underlying = 'hype' 
            then h.hype_rate 
            else 1 
        end as hype_rate
        -- 0 as hype_RATE
    from backing_tvl b
        join supply_tvl s
            on b.timestamp = s.date
            and b.vault_identifier = s.protocol_id
        left join supply_tvl s2
            on b.protocol_id = s2.protocol_id
            and b.timestamp = s2.date
        left join hype_rate h
            on b.timestamp = h.timestamp
),
pos_aggregated as (
    select 
        timestamp,
        hype_rate,
        vault_identifier,
        vault_exchange_rate,
        vault_apr_7d,
        vault_apr_30d,
        vault_last_supply,
        vault_last_supply_usd,
        pos_protocol_id,
        pos_exchange_rate,
        pos_apr_7d,
        pos_apr_30d,
        sum(pos_weight) as pos_weight_,
        sum(pos_balance) as balance_,
        sum(pos_balance_usd) as balance_usd_,
        case when sum(pos_balance_usd) = 0 then 0 else
            divideDecimal(
                sum( multiplyDecimal(pos_component_apr, pos_balance_usd) ),
                sum(pos_balance_usd),
                10  -- choose appropriate scale 0..76
            ) 
        end as component_apr_,
        sum(pos_weighted_apr) as pos_weighted_apr_
    from combined
    -- filter out self-referencing positions
    where pos_protocol_id != vault_identifier
    group by 1,2,3,4,5,6,7,8,9,10,11,12
),
level_2 as (

    select
        timestamp,
        hype_rate,
        vault_identifier,
        vault_exchange_rate,
        vault_apr_30d,
        vault_apr_7d,
        vault_last_supply,
        vault_last_supply_usd,
        toFloat64(vault_last_supply) * toFloat64(vault_exchange_rate) * toFloat64(hype_rate) as adjusted_vault_last_supply_usd,
        pos_protocol_id,
        case 
            -- flip morpho vault exchange rates
            when startsWith(pos_protocol_id, 'morpho') and endsWith(pos_protocol_id, '_999') then 1/pos_exchange_rate 
            when startsWith(pos_protocol_id, 'native') then 1
            else pos_exchange_rate 
        end pos_exchange_rate,
        pos_apr_7d,
        pos_apr_30d,
        pos_weight_ as pos_weight,
        balance_ as balance,
        balance_usd_ as balance_usd,
        component_apr_ as component_apr,
        pos_weighted_apr_ as pos_weighted_apr,
        sum(
            case 
                when startsWith(pos_protocol_id, 'hypercore_perp') then 0 
                when pos_protocol_id = 'hypercore_spot_usdc' then 0 
            else balance_usd_ end
        ) over (partition by timestamp, vault_identifier) as vault_total_indexed_tvl,
        sum(pos_weighted_apr_) over (partition by timestamp, vault_identifier) as vault_total_backing_apr,
        vault_last_supply_usd - vault_total_indexed_tvl as vault_unbacked_tvl,

        vault_total_indexed_tvl/nullIf(hype_rate,0) as hype_backing,
        hype_backing/nullIf(vault_last_supply, 0) as tvl_ratio
    from pos_aggregated
),
with_lag as (
    select *,
        lagInFrame(pos_exchange_rate, 1, pos_exchange_rate) over (partition by vault_identifier, pos_protocol_id order by timestamp) as prev_pos_exchange_rate,
        pos_weight * (pos_exchange_rate - prev_pos_exchange_rate) as pos_growth
    from level_2
),
with_pos_growth as (
    select *,
        sum(pos_growth) over (partition by vault_identifier, timestamp) as total_pos_growth
    from with_lag
    -- where pos_protocol_id != 'morpho_felix_hype_999'
),
sim_rate as (
    select 
        timestamp,
        vault_identifier,
        exp(sum(log(1 + total_pos_growth)) over (partition by vault_identifier order by timestamp)) as sim_rate
    from (
        select distinct
            vault_identifier,
            timestamp,
            total_pos_growth
        from with_pos_growth
    )
)

select 
    w.*,
    -- w.timestamp,
    -- tvl_ratio,
    -- vault_exchange_rate,
    s.sim_rate
    -- hype_rate,
    -- c_hype_rate,
    -- 1-(hype_rate/c_hype_rate) as hype_rate_diff,
    -- 1-(vault_total_indexed_tvl/vault_last_supply_usd) as back_tvl_diff,
    -- 1-(tvl_ratio/vault_exchange_rate) as rate_diff

from with_pos_growth w
    left join sim_rate s
        on w.timestamp = s.timestamp
        and w.vault_identifier = s.vault_identifier
where true
-- and vault_identifier = 'hwhype_999' 
and w.timestamp < subtractHours(now(), 12)
order by 1 desc

-- select 
--     timestamp,
--     vault_identifier,
--     exp(sum(log(1 + total_pos_growth)) over (partition by vault_identifier order by timestamp) as sim_rate
-- from (
--     select distinct
--         vault_identifier,
--         timestamp,
--         total_pos_growth
--     from with_pos_growth
--     where vault_identifier = 'hwhype_999'
-- )

-- select * from hype_rate
-- order by 1 desc