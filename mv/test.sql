select 
    -- *
    date_trunc('day', timestamp) as date,
    '' as sub_protocol_id,
    max(timestamp) as last_update_timestamp,
    argMax(supplyUsd, (block_number, log_index)) as last_updated_supply_usd,
    argMax(
        JSONExtractFloat(JSONExtractArrayRaw(aprBreakdown)[1], 'apr'), 
        (block_number, log_index)
    ) as last_updated_apr_array,
    argMax(
        JSONExtractFloat(aprTotal, 'apr'), 
        (block_number, log_index)
    ) as last_updated_apr_json,

    
    toJSONString([map(
        'apr', 
        toString(
            argMax(
                JSONExtractFloat(aprTotal, 'apr'), 
                (block_number, log_index)
            )
        )
    )]) as last_updated_apr_Out,

    argMax(aprTotal, (block_number, log_index)) as apr_total,
    argMax(aprBreakdown, (block_number, log_index)) as apr_breakdown
from `protocol_state`
group by 1,2
order by 1 desc

-- JSONExtractFloat(JSONExtractArrayRaw(apr)[1], 'apr')