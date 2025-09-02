import { EthChainId } from "@sentio/sdk/eth";
import { Id, PendleSYConfig } from "./types.js";
import {
  HWHLP_CAMPAIGN,
  HWHLP_INVARIANT,
  HWHYPE_CAMPAIGN,
  HWHYPE_INVARIANT,
} from "@swell-network/swentio-utils/dist/shared/points.js";
import { pendleConfigs } from "@swell-network/swentio-utils/dist/pendle/constants.js";

export const configs: Record<Id, PendleSYConfig> = {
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
    config: pendleConfigs.pendle_hwhlp_20260925_1,
  },
  pendlesy_hwhlp_999: {
    network: EthChainId.HYPER_EVM,
    SY: "0xc3bc221de037908Fd24c79602b731df848b12157",
    LP: "0x905A911E627EcCc7A0Ee3A30bb4f7e98501A1fB1",
    UNDERLYING: "0x9FD7466f987Fd4C45a5BBDe22ED8aba5BC8D72d1",
    startBlock: 10379911,
    symbol: "SY hwHLP",
    decimals: 6,
    minApiTimestamp: 1754400000n,
    // points are only defined for SY component
    points: [HWHLP_INVARIANT, HWHLP_CAMPAIGN()],
    config: pendleConfigs.pendle_hwhlp_20261218_999,
  },
  pendlesy_hwhype_999: {
    network: EthChainId.HYPER_EVM,
    SY: "0x66616297801127ea586A7A87ce9715d374C57f7e",
    LP: "0xa4517e4B96d0923122B407A6F0B3f58D5EF87A61",
    UNDERLYING: "0x4DE03cA1F02591B717495cfA19913aD56a2f5858",
    startBlock: 11468966,
    symbol: "SY hwHYPE",
    decimals: 18,
    minApiTimestamp: 1755568800n,
    // points are only defined for SY component
    points: [HWHYPE_INVARIANT, HWHYPE_CAMPAIGN()],
    config: pendleConfigs.pendle_hwhype_20251218_999,
  },
};
