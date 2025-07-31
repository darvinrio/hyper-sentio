import { EthChainId } from "@sentio/sdk/eth";
import { PendleConfig, Id } from "./types.js";
import {
  HWHLP_CAMPAIGN,
  HWHLP_INVARIANT,
} from "@swell-network/swentio-utils/dist/shared/points.js";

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
    points: [HWHLP_INVARIANT, HWHLP_CAMPAIGN()],
  },
};
