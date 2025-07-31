import { EthChainId } from "@sentio/sdk/eth";
import { Id, VeloConcentratedConfig } from "./types.js";
import { FeeAmount } from "@uniswap/v3-sdk";
import {
  HWHLP_CAMPAIGN,
  HWHLP_INVARIANT,
} from "@swell-network/swentio-utils/dist/shared/points.js";
import { HYPER_EVM_TOKENS } from "@swell-network/swentio-utils/dist/shared/tokens.js";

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
};
