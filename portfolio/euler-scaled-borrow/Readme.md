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
but this doesn't have other borrows associated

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

full json

```json
{
  "evcAccountInfo": {
    "timestamp": 1754246435,
    "evc": "0x0C9a3dd6b8F28529d72d7f9cE918D493519EE383",
    "account": "0xFEe2D4498085581Dde097b9924E4E3544682d766",
    "addressPrefix": "0xfee2d4498085581dde097b9924e4e3544682d7",
    "owner": "0xFee2D4498085581DDE097b9924E4E3544682D767",
    "isLockdownMode": false,
    "isPermitDisabledMode": false,
    "lastAccountStatusCheckTimestamp": 1754202371,
    "enabledControllers": ["0x3C75C170671acb394804DfAf63e4F9891C121625"],
    "enabledCollaterals": [
      "0x4f36Bebf5dDb4b804F9C72644aEe82BAd165BFfc",
      "0x9c6bDF412723ADF2798B163638083783506B26e3",
      "0x797DD80692c3b2dAdabCe8e30C07fDE5307D48a9"
    ]
  },
  "vaultAccountInfo": {
    "timestamp": 1754246435,
    "account": "0xFEe2D4498085581Dde097b9924E4E3544682d766",
    "vault": "0x3C75C170671acb394804DfAf63e4F9891C121625",
    "asset": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
    "assetsAccount": 0,
    "shares": 0,
    "assets": 0,
    "borrowed": 86231122,
    "assetAllowanceVault": 0,
    "assetAllowanceVaultPermit2": 0,
    "assetAllowanceExpirationVaultPermit2": 0,
    "assetAllowancePermit2": 0,
    "balanceForwarderEnabled": false,
    "isController": true,
    "isCollateral": false,
    "liquidityInfo": {
      "queryFailure": false,
      "queryFailureReason": "0x",
      "timeToLiquidation": 185,
      "liabilityValue": 86231122000000000000,
      "collateralValueBorrowing": 87692995174383200000,
      "collateralValueLiquidation": 88658373785209680000,
      "collateralValueRaw": 96537861082648000000,
      "collateralLiquidityBorrowingInfo": [
        {
          "collateral": "0x4f36Bebf5dDb4b804F9C72644aEe82BAd165BFfc",
          "collateralValue": 59418593961294600000
        },
        {
          "collateral": "0x9c6bDF412723ADF2798B163638083783506B26e3",
          "collateralValue": 9264776513088600000
        },
        {
          "collateral": "0x797DD80692c3b2dAdabCe8e30C07fDE5307D48a9",
          "collateralValue": 19009624700000000000
        }
      ],
      "collateralLiquidityLiquidationInfo": [
        {
          "collateral": "0x4f36Bebf5dDb4b804F9C72644aEe82BAd165BFfc",
          "collateralValue": 60078800560864540000
        },
        {
          "collateral": "0x9c6bDF412723ADF2798B163638083783506B26e3",
          "collateralValue": 9367718474345140000
        },
        {
          "collateral": "0x797DD80692c3b2dAdabCe8e30C07fDE5307D48a9",
          "collateralValue": 19211854750000000000
        }
      ],
      "collateralLiquidityRawInfo": [
        {
          "collateral": "0x4f36Bebf5dDb4b804F9C72644aEe82BAd165BFfc",
          "collateralValue": 66020659956994000000
        },
        {
          "collateral": "0x9c6bDF412723ADF2798B163638083783506B26e3",
          "collateralValue": 10294196125654000000
        },
        {
          "collateral": "0x797DD80692c3b2dAdabCe8e30C07fDE5307D48a9",
          "collateralValue": 20223005000000000000
        }
      ]
    }
  },
  "accountRewardInfo": {
    "timestamp": 1754246435,
    "account": "0xFEe2D4498085581Dde097b9924E4E3544682d766",
    "vault": "0x3C75C170671acb394804DfAf63e4F9891C121625",
    "balanceTracker": "0x0D52d06ceB8Dcdeeb40Cfd9f17489B350dD7F8a3",
    "balanceForwarderEnabled": false,
    "balance": 0,
    "enabledRewardsInfo": []
  }
}
```
