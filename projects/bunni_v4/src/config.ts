import { EthChainId } from "@sentio/sdk/eth";
import { Id, BunniConfig } from "./types.js";
import { Token } from "@uniswap/sdk-core";
import { BigDecimal } from "@sentio/sdk";

export const configs: Record<Id, BunniConfig> = {
  bunni_eth_weeth_8453: {
    network: EthChainId.BASE,
    poolAddress: "0x8CEcF7e361d4545AF3e288AcDAc303363d08C855",
    poolDecimals: 18,
    poolId:
      "0xa7654bd36dd1ea5da2a6a93adc36a6ddf1b0430039ed10ec655a5ab06fc0d2a3",
    bunniHub: "0x000000DCeb71f3107909b1b748424349bfde5493",
    bunniHook: "0x0010d0D5dB05933Fa0D9F7038D365E1541a41888",
    startBlock: 25952628,
    tokens: [
      // ETH
      {
        token: new Token(
          8453,
          "0x0000000000000000000000000000000000000000",
          18,
          "ETH",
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
            multiplier: 1,
          },
        ],
      },
      // weETH
      {
        token: new Token(
          8453,
          "0x04C0599Ae5A44757c0af6F9eC3b93da8976c150A ",
          18,
          "weETH",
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
            multiplier: 1,
          },
        ],
      },
    ],
  },
};
