with 
vault_addys as (
    select * from values(
        'vault String, address String, underlying String, endDate DateTime',
        -- dntokens
        ('hyperbeat_dnhype_999', '0xCA36897Cd0783a558f46407Cd663d0f46d2f3386', 'usdc', toDateTime('2025-12-24 00:00:00')), -- dnhype_spot_999c
        ('hyperbeat_dnhype_999', '0x1Da7920cA7f9ee28D481BC439dccfED09F52a237', 'usdc', toDateTime('2025-12-24 00:00:00')), -- dnhype_short_999c
        ('hyperbeat_dnhype_999', '0x51f624E7B5E8bc85F7c798c24048E686D495B283', 'usdc', toDateTime('2025-12-24 00:00:00')), -- withdrawal
        ('hyperbeat_dnpump_999', '0xCA0Eb15d0efF480c15aC9071db8F47aF9b35ce98', 'usdc', toDateTime('2025-12-24 00:00:00')), -- dnpump_short_999c
        ('hyperbeat_dnpump_999', '0x975b62b498ed8369f781c2bd2e181ee53612a704', 'usdc', toDateTime('2025-12-24 00:00:00')), -- dnpump_spot_999c
        ('hyperbeat_dnpump_999', '0x002938EA69c219249Bdde73cE0F0baF3C3001120', 'usdc', toDateTime('2025-12-24 00:00:00')), -- withdrawal
        -- dntokens new
        ('hyperbeat_dnpump_999', '0x3067f8Df868BdF2916fDBc8D15254222E4Ef0775', 'usdc', toDateTime('2027-01-01 00:00:00')), -- deposit
        ('hyperbeat_dnpump_999', '0x059aFba094A3Ba2B35006121C10ebF7EB2Eeaa34', 'usdc', toDateTime('2027-01-01 00:00:00')), -- onchain + short
        ('hyperbeat_dnpump_999', '0x74d021E8Dd710bEA25DF1a742E712d3Fef513400', 'usdc', toDateTime('2027-01-01 00:00:00')), -- spot
        ('hyperbeat_dnpump_999', '0xdAC07cf2a26a52F8c2FC89dBC244a83f0236094C', 'usdc', toDateTime('2027-01-01 00:00:00')), -- withdrawals

        ('hyperbeat_dnhype_999', '0x08f2120e49F29073F886e95EE55Ffc59311fC32B', 'usdc', toDateTime('2027-01-01 00:00:00')), -- spot
        ('hyperbeat_dnhype_999', '0xdD627cD314fFEdA5a105570BDF652e031B344AAa', 'usdc', toDateTime('2027-01-01 00:00:00')), -- onchain + short
        ('hyperbeat_dnhype_999', '0x4F7BAda89b65366c7B7074B474675d5dCF712A8b', 'usdc', toDateTime('2027-01-01 00:00:00')), -- deposit
        ('hyperbeat_dnhype_999', '0xbc63A6057eAEAD49Ea4EC1F07C28659e01058dD1', 'usdc', toDateTime('2027-01-01 00:00:00')), -- withdrawals
        
        -- hbusdt vaults
        ('hyperbeat_usdt_999', '0x1C020F03305acD09994C1910D440646E4a5F91B0', 'usdc', toDateTime('2025-12-24 00:00:00')), -- hbusdt_spot1_999c
        ('hyperbeat_usdt_999', '0xf545003323DA8419Ce95dD4137eC90577D420eA1', 'usdc', toDateTime('2025-12-24 00:00:00')), -- hbusdt_spot2_999c
        ('hyperbeat_usdt_999', '0x5064D3E2906317905f1d59663D5Fa257c15a704a', 'usdc', toDateTime('2025-12-24 00:00:00')), -- onchain
        ('hyperbeat_usdt_999', '0xD317d8Bf73fCB1758bAA772819163B452D6e2b01', 'usdc', toDateTime('2025-12-24 00:00:00')), -- deposit
        ('hyperbeat_usdt_999', '0x77930A9cd3Db2A9e49f730Db8743bece140260C9', 'usdc', toDateTime('2025-12-24 00:00:00')), -- withdrawal
        ('hyperbeat_usdt_999', '0xC898a5cbDb81F260bd5306D9F9B9A893D0FdF042', 'usdc', toDateTime('2025-12-24 00:00:00')), -- withdrawal
        ('hyperbeat_usdt_999', '0x93C3d5243913BEcBcC48E921D5390c88A4E1242b', 'usdc', toDateTime('2025-12-24 00:00:00')), -- old

        -- new hbUSDT
        ('hyperbeat_usdt_999', '0xCe22bcc403504657ACcD69Ed366ad420Eb2526fe', 'usdc', toDateTime('2027-01-01 00:00:00')), -- onchain
        ('hyperbeat_usdt_999', '0xfD1FD829e4E89CAE8190596698E84754C3FEc16c', 'usdc', toDateTime('2027-01-01 00:00:00')), -- deposit
        ('hyperbeat_usdt_999', '0x240e0b2cb615Ded2FE90fDe265B15988Dc45B1c6', 'usdc', toDateTime('2027-01-01 00:00:00')), -- withdrawals

        -- hbusdc vaults
        ('hyperbeat_usdc_999', '0xBBB2f471a72D4ea4B2C92B65859A503526BB3622', 'usdc', toDateTime('2025-12-24 00:00:00')), -- hbusdc_spot_999c
        ('hyperbeat_usdc_999', '0xb25416121196C1e54Dd64F3481a5Bad3Ab2DFB2B', 'usdc', toDateTime('2025-12-24 00:00:00')), -- deposit
        -- ('hyperbeat_usdc_999', '0x9321D8117E73B0c79035F0E87DEbCFd8dbb1D75A', 'usdc', toDateTime('2025-12-24 00:00:00')), -- withdrawal

        -- new hbUSDC
        ('hyperbeat_usdc_999', '0x10024239474120CE410DD7ce203793c81d438Be3', 'usdc', toDateTime('2027-01-01 00:00:00')), -- withdrawals
        ('hyperbeat_usdc_999', '0x7Abf6DA6c2c131b58C1F4Cb3947b0cFE2edC1C2A', 'usdc', toDateTime('2027-01-01 00:00:00')), -- deposit
        ('hyperbeat_usdc_999', '0xA057A31C3f3c61921d095a23658e693f6CeDaB81', 'usdc', toDateTime('2027-01-01 00:00:00')), -- onchain

        -- hbhype vaults
        ('hyperliquid_hbhype_999', '0x37B9De93bbe9747c7fc48913417A9AADe1E59FA2', 'hype', toDateTime('2027-01-01 00:00:00')), -- hbhype_spot_999c
        ('hyperliquid_hbhype_999', '0x96C6cBB6251Ee1c257b2162ca0f39AA5Fa44B1FB', 'hype', toDateTime('2027-01-01 00:00:00')), -- deposit
        ('hyperliquid_hbhype_999', '0x197F1a807C3188dD6ce38759ACc796721FC35292', 'hype', toDateTime('2027-01-01 00:00:00')), -- withdrawal
        ('hyperliquid_hbhype_999', '0x20c56e5B70a44FbdCBacA6265F9c848e59bf7C39', 'hype', toDateTime('2027-01-01 00:00:00')), -- withdrawal
        ('hyperliquid_hbhype_999', '0x323b85a9e2032b84D32bC7c4aC1b8E332347B347', 'hype', toDateTime('2027-01-01 00:00:00')), -- stake
        ('hyperliquid_hbhype_999', '0xCCB7E6DaC3ee63e819Dc755b242D258171B3f8dc', 'hype', toDateTime('2027-01-01 00:00:00')), -- stake 2

        -- liqhype vaults
        ('hyperbeat_liqhype_999', '0xFC1286EeddF81d6955eDAd5C8D99B8Aa32F3D2AA', 'hype', toDateTime('2027-01-01 00:00:00')), -- deposits
        ('hyperbeat_liqhype_999', '0x83A80e5b64086197c01cbB123dF2AEa79a149C1D', 'hype', toDateTime('2027-01-01 00:00:00')), -- onchain
        ('hyperbeat_liqhype_999', '0xF47CB913cc80096F84a6Ced24e1ccd047c954cBE', 'hype', toDateTime('2027-01-01 00:00:00')), -- withdrawals

        -- new liqHYPE
        ('hyperbeat_liqhype_999', '0xA03e0e3B7E6204c9A8d237C4fbd30793555A84Fe', 'hype', toDateTime('2027-01-01 00:00:00')), -- withdrawals
        ('hyperbeat_liqhype_999', '0xb3F15e41fc1536E47ee7dE20C7b44Fb1eEc70aEC', 'hype', toDateTime('2027-01-01 00:00:00')), -- deposit
        ('hyperbeat_liqhype_999', '0x813D64AdfA12500F371c518739f2783e99D0Ead6', 'hype', toDateTime('2027-01-01 00:00:00')), -- onchain

        -- lsthype vaults
        ('hyperbeat_lsthype_999', '0xA66B5862FD471A1b1EeC8710071f3d085F79d5e4', 'hype', toDateTime('2027-01-01 00:00:00')), -- lsthype_short_999c + deposit
        ('hyperbeat_lsthype_999', '0xFbCE30C40D7AC30484c719FE3857C8eFb6D08659', 'hype', toDateTime('2027-01-01 00:00:00')), -- lsthype_spot_999c
        ('hyperbeat_lsthype_999', '0x1eff01e0784ae8d06a17AF29A2300D2A9cdA5440', 'hype', toDateTime('2027-01-01 00:00:00')), -- withdrawal
        ('hyperbeat_lsthype_999', '0x1f5635d4981F2E90c58C8E19582f22c0a46227bB', 'hype', toDateTime('2027-01-01 00:00:00')), -- deposit
        ('hyperbeat_lsthype_999', '0xdF7feAADA36cf687962B286661A8b68CCA17E0f7', 'hype', toDateTime('2027-01-01 00:00:00')), -- withdrawal
        -- new lsthype
        ('hyperbeat_lsthype_999', '0x22Cd597a77064133Ae286406eC7D9d241D905ada', 'hype', toDateTime('2027-01-01 00:00:00')), -- onchain
        ('hyperbeat_lsthype_999', '0xA980D98dE0fFf436e1A3E7d9a06999b03c8aa59E', 'hype', toDateTime('2027-01-01 00:00:00')), -- deposit
        ('hyperbeat_lsthype_999', '0x8B04Cd6561AbF2de78112DA30Ccb919fe8D09D98', 'hype', toDateTime('2027-01-01 00:00:00')), -- withdrawals

        -- others
        ('hwhype_999', '0x4DE03cA1F02591B717495cfA19913aD56a2f5858', 'hype', toDateTime('2027-01-01 00:00:00')), -- hwhype
        ('hwusd_999', '0xa2f8Da4a55898B6c947Fa392eF8d6BFd87A4Ff77', 'hwusd', toDateTime('2027-01-01 00:00:00')), -- hwusd
        ('kinetiq_earn_khype_999', '0x9BA2EDc44E0A4632EB4723E81d4142353e1bB160', 'hype', toDateTime('2027-01-01 00:00:00')), -- vkhype
        -- valantis
        -- ('valantis_wsthype_amm_lp_999', '0x69e487aA3132708d08a979b2d07c5119Bb77F698', toDateTime('2027-01-01 00:00:00')), -- sthype amm withdraw
        ('valantis_wsthype_amm_lp_999', '0x5365b6EF09253C7aBc0A9286eC578A9f4B413B7D', 'hype', toDateTime('2027-01-01 00:00:00')), -- sthype amm
        -- ('valantis_khype_amm_lp_999', '0xd939975c3b24f5Cc8F5cd794204378a5A34e55aa')  -- khype amm withdraw
        ('valantis_khype_amm_lp_999', '0x88B214eC94276B825E641820D5C97a9042F9Dd60', 'hype', toDateTime('2027-01-01 00:00:00')) -- khype amm
    )
), 
withdrawals as (
    select * from `swell_network_dim_withdrawals.yieldBalance`
    union all
    select * from `swell_network_hyperbeat_withdrawals_v1.yieldBalance`
    -- union all
    -- select * from `swell_network_hyperbeat_withdrawals_v2.yieldBalance`
),
aave_union_all as (
    select 
        case when eventName = 'TimeInterval' then subtractMinutes(timestamp, 2) else timestamp end as timestamp_,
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
    from `swell_network_hypurrfi_999_v2.yieldBalance`
    union all
    select 
        case when eventName = 'TimeInterval' then subtractMinutes(timestamp, 2) else timestamp end as timestamp_,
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
    from `swell_network_hyperlend_999_v2.yieldBalance`
    union all
    select 
        -- case when eventName = 'TimeInterval' then subtractMinutes(timestamp, 2) else timestamp end as timestamp_,
        case when eventName = 'TimeInterval' then subtractMinutes(timestamp, 2) else timestamp end as timestamp_,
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
    from `swell_network_pendlept_v2_999.yieldBalance`
    union all
    select 
        case when eventName = 'TimeInterval' then subtractMinutes(timestamp, 2) else timestamp end as timestamp_,
        protocol_id,
        withdrawalId as sub_protocol_id,
        vaultName as vault_name,
        account,
        aprBreakdown as apr_breakdown,
        aprTotal as apr_total,
        balance,
        balanceUsd as balance_usd,
        lastRate as last_rate,
        lastApr as last_apr
    from withdrawals
    where account in (select address from vault_addys)
),
aave_data as (
    select 
        toStartOfInterval(timestamp_, INTERVAL 4 HOUR) as date,
        protocol_id,
        sub_protocol_id,
        vault_name,
        account,
        argMax(apr_breakdown, timestamp_) as apr_breakdown,
        argMax(apr_total, timestamp_) as apr_total,
        argMax(balance, timestamp_) as balance, 
        argMax(balance_usd, timestamp_) as balance_usd,
        argMax(last_rate, timestamp_) as last_rate,
        argMax(last_apr, timestamp_) as last_apr
    from aave_union_all
    group by 1,2,3,4,5
),
erc_union_all as (
    select 
        -- subtractMinutes(timestamp, 10) as timestamp,
        case when eventName = 'TimeInterval' then subtractMinutes(timestamp, 2) else timestamp end as timestamp_,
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
    from `swell_network_erc20_999_v2.yieldBalance`
    union all
    select 
        -- subtractMinutes(timestamp, 10) as timestamp,
        case when eventName = 'TimeInterval' then subtractMinutes(timestamp, 2) else timestamp end as timestamp_,
        'kinetiq_earn_khype_999' as protocol_id,
        '' as sub_protocol_id,
        vaultName as vault_name,
        account,
        aprBreakdown as apr_breakdown,
        aprTotal as apr_total,
        balance,
        balanceUsd as balance_usd,
        lastRate as last_rate,
        lastApr as last_apr
    from `swell_network_kinetiq_vkhype_999.yieldBalance`
    union all
    select 
        -- subtractMinutes(timestamp, 10) as timestamp,
        case when eventName = 'TimeInterval' then subtractMinutes(timestamp, 2) else timestamp end as timestamp_,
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
    from `swell_network_spectrapt_999.yieldBalance`
    union all
    select 
        case when eventName = 'TimeInterval' then subtractMinutes(timestamp, 2) else timestamp end as timestamp_,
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
    from `swell_network_valantis_999.yieldBalance`
    union all
    select
        case when eventName = 'TimeInterval' then subtractMinutes(timestamp, 2) else timestamp end as timestamp_,
        -- subtractHours(timestamp, 4) as timestamp,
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
    from `swell_network_native_hyperevm_999.yieldBalance`
),
erc_data as (
    select 
        toStartOfInterval(timestamp_, INTERVAL 4 HOUR) as date,
        protocol_id,
        sub_protocol_id,
        vault_name,
        account,
        argMax(apr_breakdown, timestamp_) as apr_breakdown,
        argMax(apr_total, timestamp_) as apr_total,
        argMax(balance, timestamp_) as balance, 
        argMax(balance_usd, timestamp_) as balance_usd,
        argMax(last_rate, timestamp_) as last_rate,
        argMax(last_apr, timestamp_) as last_apr
    from erc_union_all
    group by 1,2,3,4,5
),
meta_morpho_data as (
    select 
        toStartOfInterval(
            case when eventName = 'TimeInterval' then subtractMinutes(timestamp, 2) else timestamp end --as timestamp_
        , INTERVAL 4 HOUR) as date,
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
    from `swell_network_morpho_999_v2.yieldBalance`
    group by 1,2,3,4,5

    union all
    select 
        toStartOfInterval(
            case when eventName = 'TimeInterval' then subtractMinutes(timestamp, 2) else timestamp end --as timestamp_
        , INTERVAL 4 HOUR) as date,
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
    from `swell_network_fraxlend_999_v2.yieldBalance`
    group by 1,2,3,4,5
),
midas_data as (
    select 
        toStartOfInterval(
            case when eventName = 'TimeInterval' then subtractMinutes(timestamp, 2) else timestamp end -- as timestamp_
        , INTERVAL 4 HOUR) as date,
        protocol_id,
        '' as sub_protocol_id,
        vaultName as vault_name,
        account,
        argMax('[]', timestamp) as apr_breakdown,
        argMax('[]', timestamp) as apr_total,
        argMax(balance, timestamp) as balance, 
        argMax(balanceUsd, timestamp) as balance_usd,
        argMax(lastRate, timestamp) as last_rate,
        argMax(lastApr, timestamp) as last_apr
    from `swell_network_hyperbeat_999.yieldBalance`
    group by 1,2,3,4,5
),
uniswap_union_all as (
    select * from `swell_network_projectx_whype_khype_100_999.yieldBalance`
    union all
    select * from `swell_network_hyperswap_whype_behype_100_999.yieldBalance`
    union all
    select * from `swell_network_hyperswap_whype_wsthype_100_999.yieldBalance`
    union all
    select * from `swell_network_hyperswap_rlp_usr_500_999.yieldBalance`
    union all
    select * from `swell_network_hyperswap_usde_usdt0_100_999.yieldBalance`
),
uniswap_data as (
    select 
        toStartOfInterval(
            case when eventName = 'TimeInterval' then subtractMinutes(timestamp, 2) else timestamp end -- as timestamp_
        , INTERVAL 4 HOUR) as date,
        protocol_id,
        positionId as sub_protocol_id,
        vaultName as vault_name,
        account,
        argMax(aprBreakdown, timestamp) as apr_breakdown,
        argMax(aprTotal, timestamp) as apr_total,
        -- argMax(balance, timestamp) as balance,
        0 as balance, 
        argMax(balanceUsd, timestamp) as balance_usd,
        argMax(lastRate, timestamp) as last_rate,
        argMax(lastApr, timestamp) as last_apr
    from uniswap_union_all
    group by 1,2,3,4,5
),
hypercore_union_all as (
    select * from `swell_network_dnhype_short_999c.yieldBalance`
    union all
    select * from `swell_network_dnhype_spot_999c.yieldBalance`
    union all
    select * from `swell_network_dnpump_spot_999c.yieldBalance`
    union all
    select * from `swell_network_dnpump_short_999c.yieldBalance`
    union all
    select * from `swell_network_hbusdt_spot1_999c.yieldBalance`
    union all
    select * from `swell_network_hbusdt_spot2_999c.yieldBalance`
    union all
    select * from `swell_network_hbhype_spot_999c.yieldBalance`
    union all
    select * from `swell_network_hbhype_stake_999c.yieldBalance`
    union all
    select * from `swell_network_hbusdc_spot_999c.yieldBalance`
    union all
    select * from `swell_network_lsthype_short_999c.yieldBalance`
    union all
    select * from `swell_network_lsthype_spot_999c.yieldBalance`
    union all
    select * from `swell_network_hbhype_stake_2_999c.yieldBalance`
    union all
    select * from `swell_network_hbusdt_deposit_999c.yieldBalance`
    union all
    select * from `swell_network_hbusdt_deposit2_999c.yieldBalance`
    union all
    select * from `swell_network_dnhype_short_new_999c.yieldBalance`
    union all
    select * from `swell_network_dnhype_spot_new_999c.yieldBalance`
    union all
    select * from `swell_network_dnpump_spot_new_999c.yieldBalance`
    union all
    select * from `swell_network_dnpump_short_new_999c.yieldBalance`
),
hypercore_data as (
    select 
        toStartOfInterval(
            fromUnixTimestamp(toInt64(currentTime/1e3) - 2),
        INTERVAL 4 HOUR) as date,
        protocol_id,
        '' as sub_protocol_id,
        vaultName as vault_name,
        account,
        argMax('[]', timestamp) as apr_breakdown,
        argMax('[]', timestamp) as apr_total,
        argMax(balance, timestamp) as balance, 
        argMax(balanceUsd, timestamp) as balance_usd,
        argMax(lastRate, timestamp) as last_rate,
        argMax(lastApr, timestamp) as last_apr
    from hypercore_union_all
    group by 1,2,3,4,5
),
all_data as (
    select * from aave_data
    union all
    select * from meta_morpho_data
    union all
    select * from erc_data
    union all
    select * from hypercore_data
    union all
    select * from uniswap_data
    union all
    select * from midas_data
),
balances as (
    select 
        toStartOfInterval(date, INTERVAL 4 HOUR) as timestamp,
        protocol_id,
        sub_protocol_id,
        vault_name,
        account,
        argMax(apr_breakdown, date) as apr_breakdown,
        argMax(apr_total, date) as apr_total,
        argMax(balance, date) as balance, 
        argMax(balance_usd, date) as balance_usd,
        argMax(last_rate, date) as last_rate,
        argMax(last_apr, date) as last_apr
    from all_data
    -- where account = '0xA66B5862FD471A1b1EeC8710071f3d085F79d5e4'
    group by 1,2,3,4,5
)
select
    b.timestamp,
    b.protocol_id,
    b.sub_protocol_id,
    b.vault_name,
    b.account,
    b.apr_breakdown,
    b.apr_total,
    b.balance,
    b.balance_usd,
    b.last_rate,
    b.last_apr,
    v.vault as vault_identifier,
    v.underlying
from balances b
    left join vault_addys v
    on b.account = v.address
    and b.timestamp < v.endDate
-- where v.vault = 'hwhype_999'
order by timestamp desc