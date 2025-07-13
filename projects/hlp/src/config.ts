import { EthChainId } from "@sentio/sdk/eth";
import { Id, VaultConfig } from "./types.js";
import { BigDecimal } from "@sentio/sdk";

export const configs: Record<Id, VaultConfig> = {
  lhype: {
    network: EthChainId.HYPER_EVM,
    vaultName: "loopedHype",
    vaultType: "Nucleus",
    decimals: 18,
    vaultAddress: "0x5748ae796AE46A4F1348a1693de4b50560485562",
    accountantAddress: "0xcE621a3CA6F72706678cFF0572ae8d15e5F001c3",
    startBlock: 8486,
    // points: [],
    points: [
      {
        campaignId: "whlp_base",
        pointId: "wave",
        pointName: "Wave",
        startTimestamp: BigInt(1742236200) * 1000n, // / 2025-03-18T00:00:00 IST
        endTimestamp: BigInt(1749148200) * 1000n, // 2025-06-06T00:00:00  IST
        baseRatePerHour: 10,
        multiplier: 1,
      },
      {
        campaignId: "first_month_boost",
        pointId: "wave",
        pointName: "Wave",
        startTimestamp: BigInt(0), // from beginning // starts at 2025-02-18T00:00:00 IST
        endTimestamp: BigInt(1742236200) * 1000n, // 2025-03-18T00:00:00 IST
        baseRatePerHour: 10,
        multiplier: 3,
      },
      {
        campaignId: "swell_march",
        pointId: "swell",
        pointName: "SWELL",
        startTimestamp: BigInt(1740767400) * 1000n, // 2025-03-01T00:00:00 IST
        endTimestamp: BigInt(1743445799) * 1000n, // 2025-03-31T23:59:59 IST
        baseRatePerHour: 4,
        multiplier: 10,
      },
    ],
  },
  whlp_test: {
    network: EthChainId.HYPER_EVM,
    vaultName: "whlp_test",
    vaultType: "Nucleus",
    decimals: 6,
    vaultAddress: "0x1b94752487465dD62b6B2782b83B9e631f6A870A",
    accountantAddress: "0xCE5DB2c1C1deEffe26D18F64AAbD8F00877EC116",
    startBlock: 4853490,
    // points: [],
    points: [
      {
        campaignId: "whlp_base",
        pointId: "wave",
        pointName: "Wave",
        startTimestamp: BigInt(0), // from beginning
        endTimestamp: BigInt(1749148200) * 1000n, // 2025-06-06T00:00:00Z
        baseRatePerHour: 10,
        multiplier: 1,
      },
    ],
  },
  hwhlp_999: {
    network: EthChainId.HYPER_EVM,
    vaultName: "whlp",
    vaultType: "Nucleus",
    decimals: 6,
    vaultAddress: "0x9FD7466f987Fd4C45a5BBDe22ED8aba5BC8D72d1",
    accountantAddress: "0x78E3Ac5Bf48dcAF1835e7F9861542c0D43D0B03E",
    startBlock: 6030819,
    points: [
      {
        campaignId: "invariant",
        pointId: "invariant",
        pointName: "Invariant",
        startTimestamp: BigInt(0) * 1000n, // from beginning
        endTimestamp: BigInt(3749148200) * 1000n, // LARGE value
        baseRatePerHour: 1,
        multiplier: 1,
      },
      {
        // base campaign
        campaignId: "whlp_base",
        pointId: "wave",
        pointName: "Wave",
        startTimestamp: BigInt(0), // from beginning
        endTimestamp: BigInt(3749148200) * 1000n, // large value
        baseRatePerHour: BigDecimal(1).div(BigDecimal(24)),
        multiplier: 1,
      },
    ],
    atomicWithdrawal: {
      queue: "0xfaf3288976f5548EBcfb1ba9e86cCc467a075c53",
      solver: "0x950F44e0E7C81306E36a203b7640034e2D0D2a82",
    },
  },
  hwhlp_1: {
    network: EthChainId.ETHEREUM,
    vaultName: "whlp",
    vaultType: "Nucleus",
    decimals: 6,
    vaultAddress: "0x9FD7466f987Fd4C45a5BBDe22ED8aba5BC8D72d1",
    accountantAddress: "0x78E3Ac5Bf48dcAF1835e7F9861542c0D43D0B03E",
    startBlock: 22846950,
    points: [
      {
        campaignId: "invariant",
        pointId: "invariant",
        pointName: "Invariant",
        startTimestamp: BigInt(0) * 1000n, // from beginning
        endTimestamp: BigInt(3749148200) * 1000n, // LARGE value
        baseRatePerHour: 1,
        multiplier: 1,
      },
      {
        // base campaign
        campaignId: "whlp_base",
        pointId: "wave",
        pointName: "Wave",
        startTimestamp: BigInt(0), // from beginning
        endTimestamp: BigInt(3749148200) * 1000n, // large value
        baseRatePerHour: BigDecimal(1).div(BigDecimal(24)),
        multiplier: 1,
      },
    ],
  },
};
