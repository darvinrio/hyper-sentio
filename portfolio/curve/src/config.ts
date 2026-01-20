import { EthChainId } from "@sentio/sdk/eth";
import { Id, CurveConfig } from "./types.js";
import { HYPER_EVM_TOKENS } from "@swell-network/swentio-utils/dist/shared/tokens.js";
import {
  HWHLP_CAMPAIGN,
  HWHLP_INVARIANT,
  HWHYPE_CAMPAIGN,
  HWHYPE_INVARIANT,
} from "@swell-network/swentio-utils/dist/shared/points.js";

export const configs: Record<Id, CurveConfig> = {
  curve_usde_usdt0_hwhlp_999: {
    network: EthChainId.HYPER_EVM,
    poolAddress: "0x69F3ac26f615A3517C8193D7D3faF18BB9F22775",
    poolDecimals: 18,
    startBlock: 6177158,
    tokens: [
      // USDe
      {
        token: HYPER_EVM_TOKENS.USDE,
        points: [
          HWHLP_CAMPAIGN(),
          HWHLP_CAMPAIGN({ campaignId: "lp_campaign" }),
        ],
      },
      // USDT0
      {
        token: HYPER_EVM_TOKENS.USDT0,
        points: [
          HWHLP_CAMPAIGN(),
          HWHLP_CAMPAIGN({ campaignId: "lp_campaign" }),
        ],
      },
      // hwHLP
      {
        token: HYPER_EVM_TOKENS.HWHLP,
        points: [
          HWHLP_INVARIANT,
          HWHLP_CAMPAIGN(),
          HWHLP_CAMPAIGN({ campaignId: "lp_campaign" }),
        ],
      },
    ],
  },
  curve_hwhlp_usdhl_999: {
    network: EthChainId.HYPER_EVM,
    poolAddress: "0x9C90921aD69069f386488321B95E25bF7f0310A7",
    poolDecimals: 18,
    gauge: {
      address: "0x6eCD68Ec900ca02C5ee243124cc0626600E0f796",
      startBlock: 6733828,
    },
    startBlock: 6181916,
    tokens: [
      // hwHLP
      {
        token: HYPER_EVM_TOKENS.HWHLP,
        points: [
          HWHLP_INVARIANT,
          HWHLP_CAMPAIGN(),
          HWHLP_CAMPAIGN({ campaignId: "lp_campaign" }),
        ],
      },
      // USDhl
      {
        token: HYPER_EVM_TOKENS.USDHL,
        points: [
          HWHLP_CAMPAIGN(),
          HWHLP_CAMPAIGN({ campaignId: "lp_campaign" }),
        ],
      },
    ],
  },
  curve_usdxl_usdhl_hwhlp_999: {
    network: EthChainId.HYPER_EVM,
    poolAddress: "0x0A591a85cbB6d8c1C07DEAf2E3ff241b9ea698f7",
    poolDecimals: 18,
    startBlock: 6184783,
    tokens: [
      // USDXL
      {
        token: HYPER_EVM_TOKENS.USDXL,
        points: [HWHLP_CAMPAIGN()],
      },
      // USDhl
      {
        token: HYPER_EVM_TOKENS.USDHL,
        points: [HWHLP_CAMPAIGN()],
      },
      // hwHLP
      {
        token: HYPER_EVM_TOKENS.HWHLP,
        points: [HWHLP_INVARIANT, HWHLP_CAMPAIGN()],
      },
    ],
  },
  curve_whype_hwype_999: {
    network: EthChainId.HYPER_EVM,
    poolAddress: "0x0FEE6f85d29d04717797dAe639ad8395B25756c3",
    poolDecimals: 18,
    startBlock: 25059686,
    tokens: [
      // WHYPE
      {
        token: HYPER_EVM_TOKENS.WHYPE,
        points: [
          HWHYPE_INVARIANT,
          HWHYPE_CAMPAIGN(),
          HWHYPE_CAMPAIGN({ campaignId: "lp_campaign" }),
        ],
      },
      // hwHYPE
      {
        token: HYPER_EVM_TOKENS.HWHYPE,
        points: [
          HWHYPE_CAMPAIGN(),
          HWHYPE_CAMPAIGN({ campaignId: "lp_campaign" }),
        ],
      },
    ],
  },
};
