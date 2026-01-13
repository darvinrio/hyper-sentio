with 
hyper_data as (
    select *,
        'hwusd_999' as protocol_id,
        -- annualized apr 

        toDate('2025-10-08') as start_date,
        1.00 as start_rate,


        timeDiff(start_date, timestamp) as seconds_since_start,
        newExchangeRate - start_rate as rate_change_since_start,
        case when seconds_since_start <= 0 then 0 else (rate_change_since_start * 31536000 * 100) / seconds_since_start end as annualized_apr
    from `swell_network_hwusd_999.protocol_state`
),
hyper_four_hour_data as (
    select 
        -- toStartOfInterval(timestamp, INTERVAL 4 HOUR) as date,
        toStartOfInterval(timestamp-interval '15' minute, INTERVAL 4 HOUR) as date,
        6 as entries_in_day,
        protocol_id,

        argMax(newExchangeRate, (meta.block_number, meta.log_index)) as last_exchange_rate,
        argMax(supplyUsd, (meta.block_number, meta.log_index)) as last_hyper_supply_usd,
        argMax(annualized_apr, (meta.block_number, meta.log_index)) as last_annualized_apr,

        last_exchange_rate as rate_close,
        max(newExchangeRate) as rate_high,
        min(newExchangeRate) as rate_low
    from hyper_data
    group by 1, 2, 3
),
mainnet_data as (
    select
        timestamp,
        meta.block_number,
        meta.log_index,
        supplyUsd
    from `swell_network_hwusd_1.protocol_state`
),
mainnet_four_hour_data as (
    select
        -- toStartOfInterval(timestamp, INTERVAL 4 HOUR) as date,
        toStartOfInterval(timestamp-interval '15' minute, INTERVAL 4 HOUR) as date,
        argMax(supplyUsd, (meta.block_number, meta.log_index)) as last_mainnet_supply_usd
    from mainnet_data
    group by 1
),
base_data as (
    select
        timestamp,
        meta.block_number,
        meta.log_index,
        supplyUsd
    from `swell_network_hwusd_8453.protocol_state`
),
base_four_hour_data as (
    select
        -- toStartOfInterval(timestamp, INTERVAL 4 HOUR) as date,
        toStartOfInterval(timestamp-interval '15' minute, INTERVAL 4 HOUR) as date,
        argMax(supplyUsd, (meta.block_number, meta.log_index)) as last_base_supply_usd
    from base_data
    group by 1
),
-- total
four_hour_data as (
    select  
        h.date as date,
        h.*,
        m.last_mainnet_supply_usd,
        b.last_base_supply_usd,
        h.last_hyper_supply_usd 
            + m.last_mainnet_supply_usd 
            + b.last_base_supply_usd 
        as last_supply_usd
    from hyper_four_hour_data h
        left join mainnet_four_hour_data m
            on h.date = m.date
        left join base_four_hour_data b
            on h.date = b.date
),
level1_calc as (
    select 
        date,
        protocol_id,
        last_exchange_rate,
        last_mainnet_supply_usd,
        last_base_supply_usd,
        last_hyper_supply_usd,
        last_supply_usd,
        last_annualized_apr,
        entries_in_day,

        rate_close,
        rate_high,
        rate_low,
        lagInFrame(rate_close, 1) OVER (ORDER BY date) AS rate_open,

        lagInFrame(date, 1) OVER (ORDER BY date) AS date_prev,
        lagInFrame(date, 1*entries_in_day) OVER (ORDER BY date) AS hour_1_day_ago,
        lagInFrame(date, 7*entries_in_day) OVER (ORDER BY date) AS hour_7_days_ago,
        lagInFrame(date, 30*entries_in_day) OVER (ORDER BY date) AS hour_30_days_ago,
        lagInFrame(last_exchange_rate, 1) OVER (ORDER BY date) AS last_exchange_rate_prev,
        lagInFrame(last_exchange_rate, 1*entries_in_day) OVER (ORDER BY date) AS last_exchange_rate_1_day_ago,
        lagInFrame(last_exchange_rate, 7*entries_in_day) OVER (ORDER BY date) AS last_exchange_rate_7_days_ago,
        lagInFrame(last_exchange_rate, 30*entries_in_day) OVER (ORDER BY date) AS last_exchange_rate_30_days_ago,
        lagInFrame(last_supply_usd, 1) OVER (ORDER BY date) AS last_supply_usd_prev,
        lagInFrame(last_supply_usd, 1*entries_in_day) OVER (ORDER BY date) AS last_supply_usd_1_day_ago,
        lagInFrame(last_supply_usd, 7*entries_in_day) OVER (ORDER BY date) AS last_supply_usd_7_days_ago,
        lagInFrame(last_supply_usd, 30*entries_in_day) OVER (ORDER BY date) AS last_supply_usd_30_days_ago,

        max(last_exchange_rate) OVER (
            ORDER BY date 
            ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
        ) AS max_rate_all_time,
        max(last_exchange_rate) OVER (
            ORDER BY date 
            ROWS BETWEEN 41 PRECEDING AND CURRENT ROW
        ) AS max_rate_7d,
        max(last_exchange_rate) OVER (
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
        last_exchange_rate - max_rate_30d as drawdown_30d,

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
            ORDER BY date
            ROWS BETWEEN 41 PRECEDING AND CURRENT ROW
        ) AS stddev_7d,
        stddevPop(log_return) OVER (
            ORDER BY date
            ROWS BETWEEN 41 PRECEDING AND CURRENT ROW
        ) * sqrt(365*entries_in_day) AS annualized_7d_volatility,

        stddevPop(log_return) OVER (
            ORDER BY date
            ROWS BETWEEN 179 PRECEDING AND CURRENT ROW 
        ) AS stddev_30d,
        stddevPop(log_return) OVER (
            ORDER BY date
            ROWS BETWEEN 179 PRECEDING AND CURRENT ROW
        ) * sqrt(365*entries_in_day) AS annualized_30d_volatility,

        min(drawdown_v_alltime) OVER (
            ORDER BY date 
            ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
        ) as max_draw_down_all_time,
        min(drawdown_7d) OVER (
            ORDER BY date 
            ROWS BETWEEN 41 PRECEDING AND CURRENT ROW
        ) as max_draw_down_7d,
        min(drawdown_30d) OVER (
            ORDER BY date 
            ROWS BETWEEN 179 PRECEDING AND CURRENT ROW
        ) as max_draw_down_30d,

        min(drawdown_pct_alltime) OVER (
            ORDER BY date 
            ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
        ) as max_draw_down_pct_all_time,
        min(drawdown_pct_7d) OVER (
            ORDER BY date 
            ROWS BETWEEN 41 PRECEDING AND CURRENT ROW
        ) as max_draw_down_pct_7d,
        min(drawdown_pct_30d) OVER (
            ORDER BY date 
            ROWS BETWEEN 179 PRECEDING AND CURRENT ROW
        ) as max_draw_down_pct_30d,

        lol as lol2
    from level1_calc
)

select *,
    now() as sql_last_run 
from level2_calc
order by date desc