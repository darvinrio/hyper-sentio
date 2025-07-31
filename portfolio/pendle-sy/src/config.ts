import { EthChainId } from "@sentio/sdk/eth";
import { PendleConfig, Id } from "./types.js";
import { BigDecimal } from "@sentio/sdk";

export const configs: Record<Id, PendleConfig> = {
  pendlesy_hwhlp_1: {
    network: EthChainId.ETHEREUM,
    SY: "0x86F6817C22a14393550B135710eA58F311E457Ed",
    LP: "0x71d4a6bAc0FE7210309b6A3807cf2BaD13d7C1E1",
    UNDERLYING: "0x9FD7466f987Fd4C45a5BBDe22ED8aba5BC8D72d1",
    startBlock: 22979931,
    symbol: "SY hwHLP",
    decimals: 6,
    minApiTimestamp: 1753254000n,
    // points are only defined for SY component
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
};
