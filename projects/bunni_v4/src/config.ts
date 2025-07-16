import { EthChainId } from "@sentio/sdk/eth";
import { Id, BunniConfig } from "./types.js";
import { Token } from "@uniswap/sdk-core";
import { BigDecimal } from "@sentio/sdk";

export const configs: Record<Id, BunniConfig> = {
  bunni_hwhlp_usdt_1: {
    network: EthChainId.ETHEREUM,
    bunniToken: "0xB9bD0af7D6D491Ca364396EC8b869F8394Ec8270",
    bunniDecimals: 18,
    poolId:
      "0x896895226e2cde763d53496363ef5af1d6d60f0df7960d658c1d0c6251db6c66",
    bunniHub: "0x000000000049C7bcBCa294E63567b4D21EB765f1",
    bunniHook: "0x000052423c1dB6B7ff8641b85A7eEfc7B2791888",
    bunniMaster: "0x0000009856ebF1B73B431Fb59F2a2F200E9e78B0",
    recurPoolKeyId:
      "0xc7daaf59db1437df561a1a558ba4b21f3356c42318e54f6350ae2c7b5634c929",
    startBlock: 22920656,
    tokens: [
      // hwHLP
      {
        token: new Token(
          1,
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
      // USDT
      {
        token: new Token(
          1,
          "0xdAC17F958D2ee523a2206206994597C13D831ec7",
          6,
          "USDT",
        ),
        hypothecation: {
          vaultType: "euler",
          vault: "0x313603FA690301b0CaeEf8069c065862f9162162",
        },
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
