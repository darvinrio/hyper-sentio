import { EthChainId } from "@sentio/sdk/eth";
import { Token } from "@uniswap/sdk-core";
import { constants } from "@swell-network/swentio-utils";
import { Id, MorphoConfig } from "./types.js";
import { BigDecimal } from "@sentio/sdk";

export const configs: Record<Id, MorphoConfig> = {
  felix_hwhlp_usdhl_999: {
    // creation tx: https://purrsec.com/tx/0x5370ff97536fb9465b0a980e2dfea471b3d2d13d9a7cd6c850a9ffbacbf5bca3
    network: EthChainId.HYPER_EVM,
    vault: "0x68e37dE8d93d3496ae143F2E900490f6280C57cD",
    startBlock: 7852829,
    marketId:
      "0xe500760b79e397869927a5275d64987325faae43326daf6be5a560184e30a521",
    collateral: {
      token: new Token(
        999,
        "0x9FD7466f987Fd4C45a5BBDe22ED8aba5BC8D72d1",
        6,
        "hwHLP",
      ),
      points: [
        {
          campaignId: "invariant",
          pointId: "invariant",
          startTimestamp: BigInt(0) * 1000n, // from beginning
          endTimestamp: BigInt(3749148200) * 1000n, // LARGE value
          baseRatePerHour: 1,
          multiplier: 1,
        },
        {
          campaignId: "base_campaign",
          pointId: "wave",
          startTimestamp: BigInt(0) * 1000n, // / 2025-03-18T00:00:00 IST
          endTimestamp: BigInt(3749148200) * 1000n, // LARGE value
          baseRatePerHour: BigDecimal(1).div(BigDecimal(24)),
          multiplier: 1,
        },
      ],
    },
    supply: {
      token: new Token(
        999,
        "0xb50A96253aBDF803D85efcDce07Ad8becBc52BD5",
        6,
        "USDHL",
      ),
      points: [],
    },
    loan: {
      token: new Token(
        999,
        "0xb50A96253aBDF803D85efcDce07Ad8becBc52BD5",
        6,
        "USDHL",
      ),
      points: [
        {
          campaignId: "base_campaign",
          pointId: "wave",
          startTimestamp: BigInt(0) * 1000n, // / 2025-03-18T00:00:00 IST
          endTimestamp: BigInt(3749148200) * 1000n, // LARGE value
          baseRatePerHour: BigDecimal(1).div(BigDecimal(24)),
          multiplier: 1,
        },
        {
          campaignId: "lp_campaign",
          pointId: "wave",
          startTimestamp: BigInt(0) * 1000n, // / 2025-03-18T00:00:00 IST
          endTimestamp: BigInt(3749148200) * 1000n, // LARGE value
          baseRatePerHour: BigDecimal(1).div(BigDecimal(24)),
          multiplier: 1.5,
        },
      ],
    },
  },
};
