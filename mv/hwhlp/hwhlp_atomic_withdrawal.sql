with
discounts as (
    select 
        block_number as block_number,
        transaction_hash as transaction_hash,
        block_timestamp as block_timestamp,
        substring(input, 523, 64) as discount_hex,
        reinterpretAsUInt128(reverse(unhex(trimLeft(discount_hex, '0x')))) as discount
    from `hyperevm.traces`
    where lower(to_address) = lower('0xfaf3288976f5548EBcfb1ba9e86cCc467a075c53') -- atomic queue
    and method_sig = '0x60be2851' -- safeUpdateAtomicRequest
),
cancel_queue_approvals as (
    select
        -- reinterpretAsUInt128(reverse(unhex(trimLeft(data, '0x')))) as approval_amount,
        block_timestamp as block_timestamp,
        block_number as block_number,
        log_index as log_index,
        transaction_hash as transaction_hash,
        '0x' || substring(topics[2], 27, 40) as user,
        'revoke_approval' as cancel_reason,
        true as is_revoked
    from `hyperevm.logs`
    -- 0 approval to atomic queue (cancel approval)
    where address = '0x9FD7466f987Fd4C45a5BBDe22ED8aba5BC8D72d1'
    and topics[1] = '0x8c5be1e5ebec7d5bd14f71427d1e84f3dd0314c0f7b2291e5b200ac8c7c3b925'
    and topics[3] = '0x000000000000000000000000faf3288976f5548ebcfb1ba9e86ccc467a075c53'
    and data = '0x0000000000000000000000000000000000000000000000000000000000000000'
),
queued_withdrawals as (
    select
        timestamp,
        meta.transaction_hash as transaction_hash,
        user,
        wantToken,
        case wantToken
            when '0x5d3a1Ff2b6BAb83b63cd9AD0787074081a52ef34' then 'USDe'
            when '0xB8CE59FC3717ada4C02eaDF9682A9e934F625ebb' then 'USDT0'
            when '0xb50A96253aBDF803D85efcDce07Ad8becBc52BD5' then 'USDHl'
            else 'SUS'
        end as want_symbol,
        case wantToken
            when '0x5d3a1Ff2b6BAb83b63cd9AD0787074081a52ef34' then 18
            when '0xB8CE59FC3717ada4C02eaDF9682A9e934F625ebb' then 6
            when '0xb50A96253aBDF803D85efcDce07Ad8becBc52BD5' then 6
            else 18
        end as want_decimals,
        amount/1e6 as hlp_requested,
        minPrice/pow(10,want_decimals) as min_price,
        rank() over(order by timestamp) as time_rank,
        deadline
    from `atomic_request_updated`
    where offerToken = '0x9FD7466f987Fd4C45a5BBDe22ED8aba5BC8D72d1'
),
finalized_withdrawals as (
    select 
        timestamp,
        meta.transaction_hash as transaction_hash,
        user,
        wantToken,
        case wantToken
            when '0x5d3a1Ff2b6BAb83b63cd9AD0787074081a52ef34' then 'USDe'
            when '0xB8CE59FC3717ada4C02eaDF9682A9e934F625ebb' then 'USDT0'
            when '0xb50A96253aBDF803D85efcDce07Ad8becBc52BD5' then 'USDHl'
            else 'SUS'
        end as want_symbol,
        case wantToken
            when '0x5d3a1Ff2b6BAb83b63cd9AD0787074081a52ef34' then 18
            when '0xB8CE59FC3717ada4C02eaDF9682A9e934F625ebb' then 6
            when '0xb50A96253aBDF803D85efcDce07Ad8becBc52BD5' then 6
            else 18
        end as want_decimals,
        offerAmountSpent/1e6 as hwhlp_withdrawn,
        wantAmountReceived/pow(10,want_decimals) as amount_received,
        evtTimestamp
    from `atomic_request_fulfilled`
    where offerToken = '0x9FD7466f987Fd4C45a5BBDe22ED8aba5BC8D72d1'
),
matched_withdrawals as (
    select 
        case 
            -- when days > 5 then '🔴 past expiry'
            when coalesce(fulfilled_timestamp,now()) > deadline then '🔴 past expiry'
            when f.hwhlp_withdrawn = 0 then '🟡 pending' 
            else '✅ done' 
        end as status,
        case 
            -- when days > 5 then '🔴 past expiry'
            when coalesce(fulfilled_timestamp,now()) > deadline then 1
            when f.hwhlp_withdrawn = 0 then 2
            else 3
        end as status_num,
        q.time_rank,
        q.timestamp as queue_timestamp,
        d.discount,
        c.is_revoked,
        fromUnixTimestamp(toInt128(q.deadline)) as deadline_timestamp,
        q.user,
        -- q.wantToken,
        q.want_symbol,
        q.want_decimals,
        q.hlp_requested,
        q.min_price,
        f.hwhlp_withdrawn,
        f.amount_received,
        case when f.timestamp=0 then null else f.timestamp end as fulfilled_timestamp,
        f.amount_received/f.hwhlp_withdrawn as price_received,
        date_diff('day', queue_timestamp, fulfilled_timestamp) as days,
        date_diff('hour', queue_timestamp, fulfilled_timestamp) as hours
    from queued_withdrawals q
        join discounts d
            on q.transaction_hash = d.transaction_hash
        left join finalized_withdrawals f
            on q.user = f.user
            and q.hlp_requested = f.hwhlp_withdrawn
            and q.wantToken = f.wantToken
            and q.timestamp < f.timestamp
            and q.deadline >= f.evtTimestamp
        left join cancel_queue_approvals c
            on c.block_timestamp > q.timestamp
            and c.block_timestamp < fromUnixTimestamp(toInt128(q.deadline))
            and status_num != 3
            -- and c.block_timestamp < a.fulfilled_timestamp
            and lower(q.user) = lower(c.user)
)


select * from matched_withdrawals
-- where user = '0x0FE1d658e5d4077cDA156DFaf675adfc10D0386e'
-- where status_num = 2
order by queue_timestamp desc
