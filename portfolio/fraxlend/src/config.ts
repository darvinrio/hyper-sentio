import { EthChainId } from "@sentio/sdk/eth";
import { FraxlendConfig, Id } from "./types.js";
import { HYPER_EVM_TOKENS } from "@swell-network/swentio-utils/dist/shared/tokens.js";
import {
  HWHLP_CAMPAIGN,
  HWHLP_INVARIANT,
} from "@swell-network/swentio-utils/dist/shared/points.js";

export const configs: Record<Id, FraxlendConfig> = {
  hypurr_hwhlp_usdt0_999: {
    network: EthChainId.HYPER_EVM,
    poolAddress: "0x2c910F67DbF81099e6f8e126E7265d7595DC20aD",
    collateral: {
      token: HYPER_EVM_TOKENS.HWHLP,
      points: [
        // 1x
        HWHLP_INVARIANT,
        HWHLP_CAMPAIGN(),
      ],
    },
    supply: {
      token: HYPER_EVM_TOKENS.USDT0,
      points: [
        // 3x
        HWHLP_CAMPAIGN(),
        HWHLP_CAMPAIGN({ campaignId: "lp_campaign", multiplier: 2 }),
      ],
    },
    borrowable: {
      token: HYPER_EVM_TOKENS.USDT0,
      points: [
        // 3x
        HWHLP_CAMPAIGN(),
        HWHLP_CAMPAIGN({ campaignId: "lp_campaign", multiplier: 2 }),
      ],
    },
    startBlock: 7252417,
  },
  hypurr_hwhlp_usdhl_999: {
    network: EthChainId.HYPER_EVM,
    poolAddress: "0xe8648B00570B5562488d8324c98242EE8FB1A35F",
    collateral: {
      token: HYPER_EVM_TOKENS.HWHLP,
      points: [
        // 1x
        HWHLP_INVARIANT,
        HWHLP_CAMPAIGN(),
      ],
    },
    supply: {
      token: HYPER_EVM_TOKENS.USDHL,
      points: [
        // 3x
        HWHLP_CAMPAIGN(),
        HWHLP_CAMPAIGN({ campaignId: "lp_campaign", multiplier: 2 }),
      ],
    },
    borrowable: {
      token: HYPER_EVM_TOKENS.USDHL,
      points: [
        // 3x
        HWHLP_CAMPAIGN(),
        HWHLP_CAMPAIGN({ campaignId: "lp_campaign", multiplier: 2 }),
      ],
    },
    startBlock: 7356360,
  },
  hypurr_pthwhlp_usdt0_999: {
    network: EthChainId.HYPER_EVM,
    poolAddress: "0x543DBF5C74C6fb7C14f62b1Ae010a3696e22E3A0",
    collateral: {
      token: HYPER_EVM_TOKENS.PT_HWHLP_18_DEC_2025_999,
      points: [
        // 0x
        HWHLP_INVARIANT,
      ],
    },
    supply: {
      token: HYPER_EVM_TOKENS.USDT0,
      points: [
        // 3x
        HWHLP_CAMPAIGN(),
        HWHLP_CAMPAIGN({ campaignId: "lp_campaign", multiplier: 2 }),
      ],
    },
    borrowable: {
      token: HYPER_EVM_TOKENS.USDT0,
      points: [
        // 3x
        HWHLP_CAMPAIGN(),
        HWHLP_CAMPAIGN({ campaignId: "lp_campaign", multiplier: 2 }),
      ],
    },
    startBlock: 11567054,
  },
};
