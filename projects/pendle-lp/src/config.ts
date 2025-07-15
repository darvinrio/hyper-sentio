import { EthChainId } from "@sentio/sdk/eth";
import { PendleConfig, Id } from "./types.js";
import { constants } from "@swell-network/swentio-utils";
import { BigDecimal } from "@sentio/sdk";

export const configs: Record<Id, PendleConfig> = {
  pendlelp_rsweth_20250626_1: {
    network: EthChainId.ETHEREUM,
    SY: "0x7786729eEe8b9d30fE7d91fDFf23A0f1D0C615D9",
    PT: "0x003984eCC30BAFe364eFA8c0112cDd94B8216406",
    LP: "0xfd5Cf95E8b886aCE955057cA4DC69466e793FBBE",
    YT: "0xC1bdd44EedaEA25b07812Cd70D214BCac2D01E29",
    UNDERLYING: constants.MAINNET_TOKEN_ADDRESSES.RSWETH,
    startBlock: 21191742,
    expiry: 1750896000000,
    symbol: "LP rswETH 26 Jun 2025",
    decimals: 18,
    penpie: {
      proxy: "0x6E799758CEE75DAe3d84e09D40dc416eCf713652",
      receiptToken: "0x69810Fd7305eB6886Ac923554BEF147d8c8a942f",
      startBlock: 21241616,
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
