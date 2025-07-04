import { EthChainId } from "@sentio/sdk/eth";
import { Id, VeloVammConfig } from "./types.js";
import { Token } from "@uniswap/sdk-core";
import { FeeAmount } from "@uniswap/v3-sdk";
import { BigDecimal } from "@sentio/sdk";

export const configs: Record<Id, VeloVammConfig> = {
  curve_usde_usdt0_hwhlp_999: {
    network: EthChainId.HYPER_EVM,
    poolAddress: "0x69F3ac26f615A3517C8193D7D3faF18BB9F22775",
    poolDecimals: 18,
    startBlock: 6177158,
    tokens: [
      // USDe
      {
        token: new Token(
          999,
          "0x5d3a1Ff2b6BAb83b63cd9AD0787074081a52ef34",
          18,
          "USDe",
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
      // USDT0
      {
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
      // hwHLP
      {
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
    ],
  },
  curve_hwhlp_usdhl_999: {
    network: EthChainId.HYPER_EVM,
    poolAddress: "0x9C90921aD69069f386488321B95E25bF7f0310A7",
    poolDecimals: 18,
    gauge: {
      address: "0x6eCD68Ec900ca02C5ee243124cc0626600E0f796",
      startBlock: 6733828,
    },
    startBlock: 6181916,
    tokens: [
      // hwHLP
      {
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
      // USDhl
      {
        token: new Token(
          999,
          "0xb50A96253aBDF803D85efcDce07Ad8becBc52BD5",
          6,
          "USDHL",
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
  curve_usdxl_usdhl_hwhlp_999: {
    network: EthChainId.HYPER_EVM,
    poolAddress: "0x0A591a85cbB6d8c1C07DEAf2E3ff241b9ea698f7",
    poolDecimals: 18,
    startBlock: 6184783,
    tokens: [
      // USDXL
      {
        token: new Token(
          999,
          "0xca79db4B49f608eF54a5CB813FbEd3a6387bC645",
          18,
          "USDXL",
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
        ],
      },
      // USDhl
      {
        token: new Token(
          999,
          "0xb50A96253aBDF803D85efcDce07Ad8becBc52BD5",
          6,
          "USDHL",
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
        ],
      },
      // hwHLP
      {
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
    ],
  },
};
