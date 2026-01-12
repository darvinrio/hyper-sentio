import { EthChainId } from "@sentio/sdk/eth";
import { Id, VeloConcentratedConfig } from "./types.js";
import { FeeAmount } from "@uniswap/v3-sdk";
import {
  HWHLP_CAMPAIGN,
  HWHLP_INVARIANT,
  HWHYPE_CAMPAIGN,
  HWHYPE_INVARIANT,
  HWUSD_CAMPAIGN,
  HWUSD_INVARIANT,
} from "@swell-network/swentio-utils/dist/shared/points.js";
import { HYPER_EVM_TOKENS } from "@swell-network/swentio-utils/dist/shared/tokens.js";
import { isPrjxNFT } from "./prjx.js";

export const configs: Record<Id, VeloConcentratedConfig> = {
  kittenswap_hwhlp_usdt0_999: {
    network: EthChainId.HYPER_EVM,
    poolAddress: "0x3cE9df108bAC70e894742D414dbB85170d60ce82",
    startBlock: 6113720,
    factory: "0x2E08F5Ff603E4343864B14599CAeDb19918BDCaF",
    tickSpacing: 1n,
    kittenFee: 200,
    fee: FeeAmount.LOWEST,
    nftManager: "0xB9201e89f94a01FF13AD4CAeCF43a2e232513754",
    // hwHLP
    token0: {
      token: HYPER_EVM_TOKENS.HWHLP,
      points: [
        HWHLP_INVARIANT,
        HWHLP_CAMPAIGN(),
        HWHLP_CAMPAIGN({ campaignId: "lp_campaign" }),
      ],
    },
    // USDT0
    token1: {
      token: HYPER_EVM_TOKENS.USDT0,
      points: [HWHLP_CAMPAIGN(), HWHLP_CAMPAIGN({ campaignId: "lp_campaign" })],
    },
  },
  projectx_hwhlp_usdt0_999: {
    network: EthChainId.HYPER_EVM,
    poolAddress: "0x5aE651f92784ED6B3FdAbE69f01cB833dc6CF77a",
    startBlock: 11017018,
    factory: "0xFf7B3e8C00e57ea31477c32A5B52a58Eea47b072",
    tickSpacing: 60n,
    kittenFee: 3000,
    fee: FeeAmount.MEDIUM,
    nftManager: "0xeaD19AE861c29bBb2101E834922B2FEee69B9091",
    nftChecker: "prjx",
    // hwHLP
    token0: {
      token: HYPER_EVM_TOKENS.HWHLP,
      points: [
        HWHLP_INVARIANT,
        HWHLP_CAMPAIGN(),
        // HWHLP_CAMPAIGN({ campaignId: "lp_campaign" }),
      ],
    },
    // USDT0
    token1: {
      token: HYPER_EVM_TOKENS.USDT0,
      points: [],
      // points: [HWHLP_CAMPAIGN(), HWHLP_CAMPAIGN({ campaignId: "lp_campaign" })],
    },
  },
  projectx_hwhlp_usdt0_500_999: {
    network: EthChainId.HYPER_EVM,
    poolAddress: "0x56EDd1F6c58d1C7839D6eDc0B2FBcC54068F1331",
    startBlock: 11889587,
    factory: "0xFf7B3e8C00e57ea31477c32A5B52a58Eea47b072",
    tickSpacing: 10n,
    kittenFee: 500,
    fee: FeeAmount.LOW,
    nftManager: "0xeaD19AE861c29bBb2101E834922B2FEee69B9091",
    nftChecker: "prjx",
    // hwHLP
    token0: {
      token: HYPER_EVM_TOKENS.HWHLP,
      points: [
        HWHLP_INVARIANT,
        HWHLP_CAMPAIGN(),
        HWHLP_CAMPAIGN({ campaignId: "lp_campaign", multiplier: 1.5 }),
      ],
    },
    // USDT0
    token1: {
      token: HYPER_EVM_TOKENS.USDT0,
      points: [
        HWHLP_CAMPAIGN(),
        HWHLP_CAMPAIGN({ campaignId: "lp_campaign", multiplier: 1.5 }),
      ],
    },
  },
  ultrasolid_hwhlp_usdt0_100_999: {
    network: EthChainId.HYPER_EVM,
    poolAddress: "0x4743FB9417104D6CB2D82564c3884C6a26Dc565e",
    startBlock: 13535157,
    factory: "0xD883a0B7889475d362CEA8fDf588266a3da554A1",
    tickSpacing: 1n,
    kittenFee: 100,
    fee: FeeAmount.LOWEST,
    nftManager: "0xE7ffA0ee20Deb1613489556062Fa8cec690C3c02",
    nftChecker: "prjx",
    // hwHLP
    token0: {
      token: HYPER_EVM_TOKENS.HWHLP,
      points: [
        HWHLP_INVARIANT,
        HWHLP_CAMPAIGN(),
        HWHLP_CAMPAIGN({ campaignId: "lp_campaign", multiplier: 1.5 }),
      ],
    },
    // USDT0
    token1: {
      token: HYPER_EVM_TOKENS.USDT0,
      points: [
        HWHLP_CAMPAIGN(),
        HWHLP_CAMPAIGN({ campaignId: "lp_campaign", multiplier: 1.5 }),
      ],
    },
  },
  upheaval_hwhype_khype_500_999: {
    network: EthChainId.HYPER_EVM,
    poolAddress: "0xE3E99a283668812026C243FF42e624ef172E21a9",
    startBlock: 13216798,
    factory: "0x2566163ea012C9E67c1C7080e0a073f20B548030",
    tickSpacing: 10n,
    kittenFee: 500,
    fee: FeeAmount.LOW,
    nftManager: "0xC8352A2EbA29F4d9BD4221c07D3461BaCc779088",
    nftChecker: "prjx",
    isPancakeswap: true,
    // hwHYPE - 3x
    token0: {
      token: HYPER_EVM_TOKENS.HWHYPE,
      points: [
        HWHYPE_INVARIANT,
        HWHYPE_CAMPAIGN(),
        HWHYPE_CAMPAIGN({ campaignId: "lp_campaign", multiplier: 2 }),
      ],
    },
    // kHYPE - 3x
    token1: {
      token: HYPER_EVM_TOKENS.KHYPE,
      points: [
        HWHYPE_CAMPAIGN(),
        HWHYPE_CAMPAIGN({ campaignId: "lp_campaign", multiplier: 2 }),
      ],
    },
  },
  projectx_hwusd_usdt0_200_999: {
    network: EthChainId.HYPER_EVM,
    poolAddress: "0xAA9B4DaD571Df8D7441DE39fff3Bd8cadcc6a8d3",
    startBlock: 18881227,
    factory: "0xFf7B3e8C00e57ea31477c32A5B52a58Eea47b072",
    tickSpacing: 4n,
    kittenFee: 200,
    fee: FeeAmount.LOW_200,
    nftManager: "0xeaD19AE861c29bBb2101E834922B2FEee69B9091",
    nftChecker: "prjx",
    // hwUSD - 2x
    token0: {
      token: HYPER_EVM_TOKENS.HWUSD,
      points: [
        HWUSD_INVARIANT,
        HWUSD_CAMPAIGN(),
        HWUSD_CAMPAIGN({ campaignId: "lp_campaign" }),
      ],
    },
    // USDT0 - 2x
    token1: {
      token: HYPER_EVM_TOKENS.USDT0,
      points: [HWUSD_CAMPAIGN(), HWUSD_CAMPAIGN({ campaignId: "lp_campaign" })],
    },
  },
};
