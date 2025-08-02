# Euler Borrow

since a user can borrow the asset against any collateral in the market.
we specific `whitelistedCollaterals`
we can than find the amount of borrow supported by whitelisted collateral to scale the borrow amount.

example:

1. a user deposits 100 USDC and 100 hwHLP and borrows 100 USDT. borrow supported by all hwHLP is 50 USDT.
2. a user deposits 200 hwHLP and borrows 50 USDT and 50 USDC. borrow supported by all hwHLP is 100 USD.

musings:

- i think we can find user collateral tvl from ltv ( going through cases )
  1. a user deposits 100 USDC and 100 hwHLP and borrows 100 USDT.
     - ltv -> 0.5
     - expected collateral -> 200 hwhlp
     - actual collateral -> 100 hwhlp
     - so only 50% earnings
  2. a user deposits 200 hwHLP and borrows 50 USDT and 50 USDC.
     - ltv -> 0.5
     - expected collateral -> 100 hwhlp
     - actual collateral -> 200 hwhlp
     - so only 100% earnings (cap at 100%)
  3. a user deposits 200 hwHLP, 200 USDe and borrows 100 USDT and 100 USDC.
     - ltv -> 0.5
     - expected collateral -> 200 hwhlp
     - actual collateral -> 200 hwhlp
     - so only 50% earnings (lets give 100% for easy case)
  
wont need ltv
account lens has the info

```json
"liquidityInfo": {
    "queryFailure": false,
    "queryFailureReason": "0x",
    "timeToLiquidation": 236,
    "liabilityValue": 83321605000000000000,
    "collateralValueBorrowing": 85421815822854000000,
    "collateralValueLiquidation": 86370947109774600000,
    "collateralValueRaw": 94913128692060000000,
    "collateralLiquidityBorrowingInfo": [
      {
        "collateral": "0x9c6bDF412723ADF2798B163638083783506B26e3",
        "collateralValue": 85421815822854000000
      }
    ],
    "collateralLiquidityLiquidationInfo": [
      {
        "collateral": "0x9c6bDF412723ADF2798B163638083783506B26e3",
        "collateralValue": 86370947109774600000
      }
    ],
    "collateralLiquidityRawInfo": [
      {
        "collateral": "0x9c6bDF412723ADF2798B163638083783506B26e3",
        "collateralValue": 94913128692060000000
      }
    ]
  }
```
