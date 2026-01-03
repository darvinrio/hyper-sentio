with 
competitors as (
    select 
        toStartOfInterval(timestamp, INTERVAL 4 HOUR) as date,
        6 as entries_in_day,
        'harmonix_hahype_999' as protocol_id,

        argMax(lastRate, (block_number, log_index)) as last_exchange_rate,
        argMax(usdSupply, (block_number, log_index)) as last_hyper_supply_usd,
        argMax(supply, (block_number, log_index)) as last_supply,
        -- argMax(lastApr, (block_number, log_index)) as last_annualized_apr,

        last_exchange_rate as rate_close,
        max(lastRate) as rate_high,
        min(lastRate) as rate_low
    from `swell_network_harmonix_hahype_999.yieldAPR`
    group by 1, 2, 3

    union all
    select 
        toStartOfInterval(timestamp, INTERVAL 4 HOUR) as date,
        6 as entries_in_day,
        'hyperbeat_behype_999' as protocol_id,

        argMax(lastRate, (block_number, log_index)) as last_exchange_rate,
        argMax(usdSupply, (block_number, log_index)) as last_hyper_supply_usd,
            argMax(supply, (block_number, log_index)) as last_supply,
        -- argMax(lastApr, (block_number, log_index)) as last_annualized_apr,

        last_exchange_rate as rate_close,
        max(lastRate) as rate_high,
        min(lastRate) as rate_low
    from `swell_network_behype_999.yieldAPR`
    group by 1, 2, 3

    union all
    select 
        toStartOfInterval(timestamp, INTERVAL 4 HOUR) as date,
        6 as entries_in_day,
        'hyperbeat_lsthype_999' as protocol_id,

        argMax(lastRate, (meta.block_number, meta.log_index)) as last_exchange_rate,
        argMax(usdSupply, (meta.block_number, meta.log_index)) as last_hyper_supply_usd,
        argMax(supply, (meta.block_number, meta.log_index)) as last_supply,
        -- argMax(lastApr, (block_number, log_index)) as last_annualized_apr,

        last_exchange_rate as rate_close,
        max(lastRate) as rate_high,
        min(lastRate) as rate_low
    from `swell_network_hyperbeat_lsthype_999.yieldAPR`
    group by 1, 2, 3

    union all
    select 
        toStartOfInterval(timestamp, INTERVAL 4 HOUR) as date,
        6 as entries_in_day,
        'hyperbeat_liqhype_999' as protocol_id,

        argMax(lastRate, (meta.block_number, meta.log_index)) as last_exchange_rate,
        argMax(usdSupply, (meta.block_number, meta.log_index)) as last_hyper_supply_usd,
        argMax(supply, (meta.block_number, meta.log_index)) as last_supply,
        -- argMax(lastApr, (block_number, log_index)) as last_annualized_apr,

        last_exchange_rate as rate_close,
        max(lastRate) as rate_high,
        min(lastRate) as rate_low
    from `swell_network_hyperbeat_liqhype_999.yieldAPR`
    group by 1, 2, 3

    union all
    select 
        toStartOfInterval(timestamp, INTERVAL 4 HOUR) as date,
        6 as entries_in_day,
        'hyperbeat_usdc_999' as protocol_id,

        argMax(lastRate, (meta.block_number, meta.log_index)) as last_exchange_rate,
        argMax(usdSupply, (meta.block_number, meta.log_index)) as last_hyper_supply_usd,
        argMax(supply, (meta.block_number, meta.log_index)) as last_supply,
        -- argMax(lastApr, (block_number, log_index)) as last_annualized_apr,

        last_exchange_rate as rate_close,
        max(lastRate) as rate_high,
        min(lastRate) as rate_low
    from `swell_network_hyperbeat_usdc_999.yieldAPR`
    group by 1, 2, 3

    union all
    select 
        toStartOfInterval(timestamp, INTERVAL 4 HOUR) as date,
        6 as entries_in_day,
        'hyperbeat_usdt_999' as protocol_id,

        argMax(lastRate, (meta.block_number, meta.log_index)) as last_exchange_rate,
        argMax(usdSupply, (meta.block_number, meta.log_index)) as last_hyper_supply_usd,
        argMax(supply, (meta.block_number, meta.log_index)) as last_supply,
        -- argMax(lastApr, (block_number, log_index)) as last_annualized_apr,

        last_exchange_rate as rate_close,
        max(lastRate) as rate_high,
        min(lastRate) as rate_low
    from `swell_network_hyperbeat_usdt_999.yieldAPR`
    group by 1, 2, 3

    union all
    select 
        toStartOfInterval(timestamp, INTERVAL 4 HOUR) as date,
        6 as entries_in_day,
        'hyperbeat_dnhype_999' as protocol_id,

        argMax(lastRate, (meta.block_number, meta.log_index)) as last_exchange_rate,
        argMax(usdSupply, (meta.block_number, meta.log_index)) as last_hyper_supply_usd,
        argMax(supply, (meta.block_number, meta.log_index)) as last_supply,
        -- argMax(lastApr, (block_number, log_index)) as last_annualized_apr,

        last_exchange_rate as rate_close,
        max(lastRate) as rate_high,
        min(lastRate) as rate_low
    from `swell_network_hyperbeat_dnhype_999.yieldAPR`
    group by 1, 2, 3

    union all
    select 
        toStartOfInterval(timestamp, INTERVAL 4 HOUR) as date,
        6 as entries_in_day,
        'hyperbeat_dnpump_999' as protocol_id,

        argMax(lastRate, (meta.block_number, meta.log_index)) as last_exchange_rate,
        argMax(usdSupply, (meta.block_number, meta.log_index)) as last_hyper_supply_usd,
        argMax(supply, (meta.block_number, meta.log_index)) as last_supply,
        -- argMax(lastApr, (block_number, log_index)) as last_annualized_apr,

        last_exchange_rate as rate_close,
        max(lastRate) as rate_high,
        min(lastRate) as rate_low
    from `swell_network_hyperbeat_dnpump_999.yieldAPR`
    group by 1, 2, 3

    union all
    select 
        toStartOfInterval(timestamp, INTERVAL 4 HOUR) as date,
        6 as entries_in_day,
        'hyperbeat_wvlp_999' as protocol_id,

        argMax(lastRate, (meta.block_number, meta.log_index)) as last_exchange_rate,
        argMax(usdSupply, (meta.block_number, meta.log_index)) as last_hyper_supply_usd,
        argMax(supply, (meta.block_number, meta.log_index)) as last_supply,
        -- argMax(lastApr, (block_number, log_index)) as last_annualized_apr,

        last_exchange_rate as rate_close,
        max(lastRate) as rate_high,
        min(lastRate) as rate_low
    from `swell_network_hyperbeat_wvlp_999.yieldAPR`
    group by 1, 2, 3

    union all
    select
        toStartOfInterval(timestamp, INTERVAL 4 HOUR) as date,
        6 as entries_in_day,
        'whlp_999' as protocol_id,

        argMax(newExchangeRate, (block_number, log_index)) as last_exchange_rate,
        argMax(supplyUsd, (block_number, log_index)) as last_hyper_supply_usd,
        argMax(supply, (block_number, log_index)) as last_supply,
        -- argMax(annualized_apr, (block_number, log_index)) as last_annualized_apr,

        last_exchange_rate as rate_close,
        max(newExchangeRate) as rate_high,
        min(newExchangeRate) as rate_low
    from `swell_network_whlp_999.protocol_state`
    group by 1, 2, 3

    union all
    select
        toStartOfInterval(timestamp, INTERVAL 4 HOUR) as date,
        6 as entries_in_day,
        'hwhype_999' as protocol_id,

        argMax(newExchangeRate, (block_number, log_index)) as last_exchange_rate,
        argMax(supplyUsd, (block_number, log_index)) as last_hyper_supply_usd,
        argMax(supply, (block_number, log_index)) as last_supply,
        -- argMax(annualized_apr, (block_number, log_index)) as last_annualized_apr,

        last_exchange_rate as rate_close,
        max(newExchangeRate) as rate_high,
        min(newExchangeRate) as rate_low
    from `swell_network_hwhype_999.protocol_state`
    group by 1, 2, 3

    union all
    select
        toStartOfInterval(timestamp, INTERVAL 4 HOUR) as date,
        6 as entries_in_day,
        protocol_id,

        argMax(lastRate, (meta.block_number, meta.log_index)) as last_exchange_rate,
        argMax(usdSupply, (meta.block_number, meta.log_index)) as last_hyper_supply_usd,
        argMax(supply, (meta.block_number, meta.log_index)) as last_supply,
        -- argMax(annualized_apr, (block_number, log_index)) as last_annualized_apr,

        last_exchange_rate as rate_close,
        max(lastRate) as rate_high,
        min(lastRate) as rate_low
    from `swell_network_hypurrfi_999_v2.yieldAPR`
    group by 1, 2, 3

    union all
    select
        toStartOfInterval(timestamp, INTERVAL 4 HOUR) as date,
        6 as entries_in_day,
        protocol_id,

        argMax(lastRate, (meta.block_number, meta.log_index)) as last_exchange_rate,
        argMax(usdSupply, (meta.block_number, meta.log_index)) as last_hyper_supply_usd,
        argMax(supply, (meta.block_number, meta.log_index)) as last_supply,
        -- argMax(annualized_apr, (block_number, log_index)) as last_annualized_apr,

        last_exchange_rate as rate_close,
        max(lastRate) as rate_high,
        min(lastRate) as rate_low
    from `swell_network_hyperlend_999_v2.yieldAPR`
    group by 1, 2, 3

    union all
    select
        toStartOfInterval(timestamp, INTERVAL 4 HOUR) as date,
        6 as entries_in_day,
        protocol_id,

        argMax(lastRate, (block_number, log_index)) as last_exchange_rate,
        argMax(usdSupply, (block_number, log_index)) as last_hyper_supply_usd,
        argMax(supply, (block_number, log_index)) as last_supply,
        -- argMax(annualized_apr, (block_number, log_index)) as last_annualized_apr,

        last_exchange_rate as rate_close,
        max(lastRate) as rate_high,
        min(lastRate) as rate_low
    from `swell_network_erc20_999_v2.yieldAPR`
    where protocol_id not in (
        'hyperliquid_lhype_999',
        'hyperliquid_behype_999',
    ) 
    group by 1, 2, 3

    union all
    select
        toStartOfInterval(timestamp, INTERVAL 4 HOUR) as date,
        6 as entries_in_day,
        'hyperliquid_lhype_999' as protocol_id,

        argMax(lastRate, (block_number, log_index)) as last_exchange_rate,
        argMax(usdSupply, (block_number, log_index)) as last_hyper_supply_usd,
        argMax(supply, (block_number, log_index)) as last_supply,
        -- argMax(annualized_apr, (block_number, log_index)) as last_annualized_apr,

        last_exchange_rate as rate_close,
        max(lastRate) as rate_high,
        min(lastRate) as rate_low
    from `swell_network_looping_lhype_999.yieldAPR`
    group by 1, 2, 3

    union all
    select
        toStartOfInterval(timestamp, INTERVAL 4 HOUR) as date,
        6 as entries_in_day,
        'kinetiq_earn_khype_999' as protocol_id,

        argMax(lastRate, (block_number, log_index)) as last_exchange_rate,
        argMax(usdSupply, (block_number, log_index)) as last_hyper_supply_usd,
        argMax(supply, (block_number, log_index)) as last_supply,
        -- argMax(annualized_apr, (block_number, log_index)) as last_annualized_apr,

        last_exchange_rate as rate_close,
        max(lastRate) as rate_high,
        min(lastRate) as rate_low
    from `swell_network_kinetiq_vkhype_999.yieldAPR`
    group by 1, 2, 3

    union all
    select
        toStartOfInterval(timestamp, INTERVAL 4 HOUR) as date,
        6 as entries_in_day,
        protocol_id,

        argMax((
                case 
                    when timestamp = toDateTime('2025-07-14 20:00:00') and protocol_id = 'valantis_khype_amm_lp_999'
                        then toDecimal128(1.0, 18) -- workaround of 1.00484 bump
                    when timestamp = toDateTime('2025-07-22 12:00:00') and protocol_id = 'valantis_khype_amm_lp_999'
                        then toDecimal128('1.001635197080159617', 18) -- workaround of 0.92624 dip
                else lastRate end
            ),(block_number, log_index)
        ) as last_exchange_rate,
        -- argMax(lastRate, (block_number, log_index)) as last_exchange_rate,
        argMax(usdSupply, (block_number, log_index)) as last_hyper_supply_usd,
        argMax(supply, (block_number, log_index)) as last_supply,
        -- argMax(annualized_apr, (block_number, log_index)) as last_annualized_apr,

        last_exchange_rate as rate_close,
        max(lastRate) as rate_high,
        min(lastRate) as rate_low
    from `swell_network_valantis_999.yieldAPR`
    group by 1, 2, 3
    order by 1 desc


    -- union all
    -- select
    --     toStartOfInterval(timestamp, INTERVAL 4 HOUR) as date,
    --     6 as entries_in_day,
    --     protocol_id as protocol_id,

    --     argMax(lastRate, (block_number, log_index)) as last_exchange_rate,
    --     argMax(usdSupply, (block_number, log_index)) as last_hyper_supply_usd,
    --     -- argMax(annualized_apr, (block_number, log_index)) as last_annualized_apr,

    --     last_exchange_rate as rate_close,
    --     max(lastRate) as rate_high,
    --     min(lastRate) as rate_low
    -- from `swell_network_hyperdrive_hyped_999.yieldAPR`
    -- group by 1, 2, 3
),
hyper_four_hour_data as (
    select 
        toStartOfInterval(timestamp, INTERVAL 4 HOUR) as date,
        6 as entries_in_day,
        'hwhlp_999' as protocol_id,

        argMax(newExchangeRate, (block_number, log_index)) as last_exchange_rate,
        argMax(supplyUsd, (block_number, log_index)) as last_supply_usd, -- @TODO add mainnet tvl
        argMax(supply, (block_number, log_index)) as last_supply,
        -- argMax(annualized_apr, (block_number, log_index)) as last_annualized_apr,

        last_exchange_rate as rate_close,
        max(newExchangeRate) as rate_high,
        min(newExchangeRate) as rate_low
    from `swell_network_hwhlp_999.protocol_state`
    group by 1, 2, 3
),
-- total
four_hour_data as (
    select *
    from hyper_four_hour_data
    union all
    select * 
    from competitors
),
level1_calc as (
    select 
        date,
        protocol_id,
        last_exchange_rate,
        -- last_mainnet_supply_usd,
        -- last_hyper_supply_usd,
        last_supply,
        last_supply_usd,
        0 as last_annualized_apr, -- @TODO fix annualized this
        entries_in_day,

        rate_close,
        rate_high,
        rate_low,
        lagInFrame(rate_close, 1) OVER (PARTITION BY protocol_id ORDER BY date) AS rate_open,

        lagInFrame(date, 1) OVER (PARTITION BY protocol_id ORDER BY date) AS date_prev,
        lagInFrame(date, 1*entries_in_day) OVER (PARTITION BY protocol_id ORDER BY date) AS hour_1_day_ago,
        lagInFrame(date, 7*entries_in_day) OVER (PARTITION BY protocol_id ORDER BY date) AS hour_7_days_ago,
        lagInFrame(date, 30*entries_in_day) OVER (PARTITION BY protocol_id ORDER BY date) AS hour_30_days_ago,
        lagInFrame(last_exchange_rate, 1) OVER (PARTITION BY protocol_id ORDER BY date) AS last_exchange_rate_prev,
        lagInFrame(last_exchange_rate, 1*entries_in_day) OVER (PARTITION BY protocol_id ORDER BY date) AS last_exchange_rate_1_day_ago,
        lagInFrame(last_exchange_rate, 7*entries_in_day) OVER (PARTITION BY protocol_id ORDER BY date) AS last_exchange_rate_7_days_ago,
        lagInFrame(last_exchange_rate, 30*entries_in_day) OVER (PARTITION BY protocol_id ORDER BY date) AS last_exchange_rate_30_days_ago,
        lagInFrame(last_supply_usd, 1) OVER (PARTITION BY protocol_id ORDER BY date) AS last_supply_usd_prev,
        lagInFrame(last_supply_usd, 1*entries_in_day) OVER (PARTITION BY protocol_id ORDER BY date) AS last_supply_usd_1_day_ago,
        lagInFrame(last_supply_usd, 7*entries_in_day) OVER (PARTITION BY protocol_id ORDER BY date) AS last_supply_usd_7_days_ago,
        lagInFrame(last_supply_usd, 30*entries_in_day) OVER (PARTITION BY protocol_id ORDER BY date) AS last_supply_usd_30_days_ago,

        max(last_exchange_rate) OVER (
            PARTITION BY protocol_id 
            ORDER BY date 
            ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
        ) AS max_rate_all_time,
        max(last_exchange_rate) OVER (
            PARTITION BY protocol_id 
            ORDER BY date 
            ROWS BETWEEN 41 PRECEDING AND CURRENT ROW
        ) AS max_rate_7d,
        max(last_exchange_rate) OVER (
            PARTITION BY protocol_id 
            ORDER BY date 
            ROWS BETWEEN 179 PRECEDING AND CURRENT ROW
        ) AS max_rate_30d,

        last_exchange_rate - last_exchange_rate_1_day_ago as rate_change_1d,
        last_exchange_rate - last_exchange_rate_7_days_ago as rate_change_7d,
        last_exchange_rate - last_exchange_rate_30_days_ago as rate_change_30d,

        case when last_exchange_rate_1_day_ago=0 then 0 else (rate_change_1d / last_exchange_rate_1_day_ago) * 100 * (365.0) end as apr_1d,
        case when last_exchange_rate_7_days_ago=0 then 0 else (rate_change_7d / last_exchange_rate_7_days_ago) * 100 * (365.0 / 7.0) end as apr_7d,
        case when last_exchange_rate_30_days_ago=0 then 0 else (rate_change_30d / last_exchange_rate_30_days_ago) * 100 * (365.0 / 30.0) end as apr_30d,

        case when last_exchange_rate_prev=0 then 0 else ln(last_exchange_rate / last_exchange_rate_prev) end as log_return,
        case when last_exchange_rate_1_day_ago=0 then 0 else ln(last_exchange_rate / last_exchange_rate_1_day_ago) end as log_return_1d,

        last_exchange_rate - max_rate_all_time as drawdown_v_alltime,
        last_exchange_rate - max_rate_7d as drawdown_7d,
        last_exchange_rate - max_rate_all_time as drawdown_30d,

        case when max_rate_all_time=0 then 0 else (drawdown_v_alltime / max_rate_all_time) * 100 end as drawdown_pct_alltime,
        case when max_rate_7d=0 then 0 else (drawdown_7d / max_rate_7d) * 100 end as drawdown_pct_7d,
        case when max_rate_30d=0 then 0 else (drawdown_30d / max_rate_30d) * 100 end as drawdown_pct_30d,

        '0x' as lol
    from four_hour_data 
),
level2_calc as (
    select *,
        -- (7*entries_in_day - 1) = 41
        -- (30*entries_in_day - 1) = 179

        stddevPop(log_return) OVER (
            PARTITION BY protocol_id 
            ORDER BY date
            ROWS BETWEEN 41 PRECEDING AND CURRENT ROW
        ) AS stddev_7d,
        stddevPop(log_return) OVER (
            PARTITION BY protocol_id 
            ORDER BY date
            ROWS BETWEEN 41 PRECEDING AND CURRENT ROW
        ) * sqrt(365*entries_in_day) AS annualized_7d_volatility,

        stddevPop(log_return) OVER (
            PARTITION BY protocol_id 
            ORDER BY date
            ROWS BETWEEN 179 PRECEDING AND CURRENT ROW 
        ) AS stddev_30d,
        stddevPop(log_return) OVER (
            PARTITION BY protocol_id 
            ORDER BY date
            ROWS BETWEEN 179 PRECEDING AND CURRENT ROW
        ) * sqrt(365*entries_in_day) AS annualized_30d_volatility,

        min(drawdown_v_alltime) OVER (
            PARTITION BY protocol_id 
            ORDER BY date 
            ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
        ) as max_draw_down_all_time,
        min(drawdown_7d) OVER (
            PARTITION BY protocol_id 
            ORDER BY date 
            ROWS BETWEEN 41 PRECEDING AND CURRENT ROW
        ) as max_draw_down_7d,
        min(drawdown_30d) OVER (
            PARTITION BY protocol_id 
            ORDER BY date 
            ROWS BETWEEN 179 PRECEDING AND CURRENT ROW
        ) as max_draw_down_30d,

        min(drawdown_pct_alltime) OVER (
            PARTITION BY protocol_id 
            ORDER BY date 
            ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
        ) as max_draw_down_pct_all_time,
        min(drawdown_pct_7d) OVER (
            PARTITION BY protocol_id 
            ORDER BY date 
            ROWS BETWEEN 41 PRECEDING AND CURRENT ROW
        ) as max_draw_down_pct_7d,
        min(drawdown_pct_30d) OVER (
            PARTITION BY protocol_id 
            ORDER BY date 
            ROWS BETWEEN 179 PRECEDING AND CURRENT ROW
        ) as max_draw_down_pct_30d,

        lol as lol2
    from level1_calc
)

select * from level2_calc
order by date desc