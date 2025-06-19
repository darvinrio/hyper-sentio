import { EthChainId } from "@sentio/sdk/eth";
import { Id, VeloConcentratedConfig } from "./types.js";
import { Token } from "@uniswap/sdk-core";
import { FeeAmount } from "@uniswap/v3-sdk";
import { BigDecimal } from "@sentio/sdk";

export const configs: Record<Id, VeloConcentratedConfig> = {
  kittenswap_whype_lhype_999: {
    network: EthChainId.HYPER_EVM,
    poolAddress: "0x11f6Ad647c331Bcf927ea9df6BD0F777E0E25FEC",
    startBlock: 2034061, // Apr 04 2025 22:54:00 PM (+05:30 UTC)
    factory: "0x2E08F5Ff603E4343864B14599CAeDb19918BDCaF",
    tickSpacing: 1n,
    // work around for Fee -> TickSpacing hardcoding in Uniswap v3-sdk
    fee: FeeAmount.LOWEST,
    nftManager: "0xB9201e89f94a01FF13AD4CAeCF43a2e232513754",
    token0: {
      token: new Token(
        999,
        "0x5555555555555555555555555555555555555555",
        18,
        "wHYPE",
      ),
      points: [],
    },
    token1: {
      token: new Token(
        999,
        "0x5748ae796AE46A4F1348a1693de4b50560485562",
        18,
        "lHYPE",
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
          baseRatePerHour: 10,
          multiplier: 1,
        },
        {
          campaignId: "first_month_extra_2x_boost",
          pointId: "wave",
          startTimestamp: BigInt(0), // from beginning
          endTimestamp: BigInt(1749309780) * 1000n, // June 07 2025 20:53:00 PM (+05:30 UTC)
          baseRatePerHour: 10,
          multiplier: 2,
        },
        {
          campaignId: "swell_june_first_7_days",
          pointId: "swell",
          startTimestamp: BigInt(1748716200) * 1000n, // June 01 2025 00:00:00 PM (+05:30 UTC)
          endTimestamp: BigInt(1748716200) * 1000n, // June 06 2025 23:59:59 PM (+05:30 UTC)
          baseRatePerHour: 4,
          multiplier: 10,
        },
      ],
    },
  },
  kittenswap_hwhlp_usdt0_999: {
    network: EthChainId.HYPER_EVM,
    poolAddress: "0x3cE9df108bAC70e894742D414dbB85170d60ce82",
    startBlock: 6113720,
    factory: "0x2E08F5Ff603E4343864B14599CAeDb19918BDCaF",
    tickSpacing: 1n,
    fee: FeeAmount.LOWEST,
    nftManager: "0xB9201e89f94a01FF13AD4CAeCF43a2e232513754",
    // hwHLP
    token0: {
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
    // USDT0
    token1: {
      token: new Token(
        999,
        "0xB8CE59FC3717ada4C02eaDF9682A9e934F625ebb",
        6,
        "USDT0",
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
  },
};
