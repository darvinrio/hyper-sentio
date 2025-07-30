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
    underlyingSymbol: "rswETH",
    decimals: 18,
    penpie: {
      proxy: "0x6E799758CEE75DAe3d84e09D40dc416eCf713652",
      receiptToken: "0xd01FaAc3860BFa003Cd42bcABC080B531547DA7a",
      startBlock: 22786534,
    },
    equilibria: {
      proxy: "0x64627901dAdb46eD7f275fD4FC87d086cfF1e6E3",
      rewardPool: "0x12D36e32BC3693985994388A18317c993648f1F2",
      startBlock: 22782055,
    },
    minApiTimestamp: 1749808800n,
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
    ],
  },
  pendlelp_hwhlp_20260925_1: {
    network: EthChainId.ETHEREUM,
    SY: "0x86F6817C22a14393550B135710eA58F311E457Ed",
    PT: "0x904673592a3FEbB74a30a73161e8C05A200C8961",
    LP: "0x71d4a6bAc0FE7210309b6A3807cf2BaD13d7C1E1",
    YT: "0x2974797BdD13d94F5B68D44b2b1267cb79795188",
    UNDERLYING: "0x9FD7466f987Fd4C45a5BBDe22ED8aba5BC8D72d1",
    startBlock: 22979965,
    expiry: 1758758400000,
    underlyingSymbol: "hwHLP",
    symbol: "LP hwHLP 25 Sep 2026",
    decimals: 6,
    penpie: {
      proxy: "0x6E799758CEE75DAe3d84e09D40dc416eCf713652",
      receiptToken: "0x47b0Dc8Cf6d9E6076Adf56c23BC07526Dca50e23",
      startBlock: 22981908,
    },
    equilibria: {
      proxy: "0x64627901dAdb46eD7f275fD4FC87d086cfF1e6E3",
      rewardPool: "0xE7B6845f266810b2D6AeD0d0091aC80dd053DB65",
      startBlock: 22981722,
    },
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
      {
        campaignId: "lp_campaign",
        pointId: "wave",
        startTimestamp: BigInt(0) * 1000n, // / 2025-03-18T00:00:00 IST
        endTimestamp: BigInt(3749148200) * 1000n, // LARGE value
        baseRatePerHour: BigDecimal(1).div(BigDecimal(24)),
        multiplier: 3,
      },
    ],
  },
};
