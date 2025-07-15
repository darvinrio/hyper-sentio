import { EthChainId } from "@sentio/sdk/eth";
import { PendleConfig, Id } from "./types.js";
import { constants } from "@swell-network/swentio-utils";
import { BigDecimal } from "@sentio/sdk";

export const configs: Record<Id, PendleConfig> = {
  pendlelp_rsweth_20260626_1: {
    network: EthChainId.ETHEREUM,
    SY: "0x7786729eEe8b9d30fE7d91fDFf23A0f1D0C615D9",
    PT: "0xce789B855ff263D86Cee15D8Bf5ebA9BA6e2D066",
    LP: "0xC5ECdAfBEDe3c8436C9C09E60bFFaC3731A9B28E",
    YT: "0xFf5F837C63469Cf7B76cEDa54DBf99F5eCcE1433",
    UNDERLYING: constants.MAINNET_TOKEN_ADDRESSES.RSWETH,
    startBlock: 22681063,
    expiry: 1782345600000,
    symbol: "LP rswETH 26 Jun 2026",
    decimals: 18,
    penpie: {
      proxy: "0x6E799758CEE75DAe3d84e09D40dc416eCf713652",
      receiptToken: "0xd01FaAc3860BFa003Cd42bcABC080B531547DA7a",
      startBlock: 22786534,
    },
    equilibria: {
      proxy: "0x64627901dAdb46eD7f275fD4FC87d086cfF1e6E3",
      rewardPool: "0xa381840aDB0060B9a9E8E9cB4e4965Aa43B22ed1",
      startBlock: 21234491,
    },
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
          {
            campaignId: "lp_campaign",
            pointId: "wave",
            startTimestamp: BigInt(0) * 1000n, // / 2025-03-18T00:00:00 IST
            endTimestamp: BigInt(3749148200) * 1000n, // LARGE value
            baseRatePerHour: BigDecimal(1).div(BigDecimal(24)),
            multiplier: 1,
          },
        ]
  },
};
