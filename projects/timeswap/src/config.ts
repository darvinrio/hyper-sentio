import { EthChainId } from "@sentio/sdk/eth";
import { TimeswapConfig, Id } from "./types.js";
import { BigDecimal } from "@sentio/sdk";
import { Token } from "@uniswap/sdk-core";

export const configs: Record<Id, TimeswapConfig> = {
  timeswap_hwhlp_usdt0_999: {
    network: EthChainId.HYPER_EVM,
    startBlock: 7252417,
    erc1155TokenAddress: "0x4aA2Bc42FcAC903E5732dFd419EEB09d97Ae287c",
    erc1155LiquidityTokenAddress: "0xF2A0624Dc666A097d338b7b0eF8Fe49c81020E09",
    erc1155LPTokenAddress: "0x136397158Ce3ee0e4e530372ec1f3181708e3DBB",
    optionPairAddress: "0x2e758B0770DBFE99a168286D7B662E0850701b21",
    poolPairAddress: "0xb490082C5bD1F60a1F7aAE888db338cB75eb031a",
    strike: 306254130228844617117037146688591390310n,
    maturity: 1756382400n,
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
      ],
    },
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
          multiplier: 2,
        },
      ],
    },
  },
};
