import { EthChainId } from "@sentio/sdk/eth";
import { Id, VaultConfig } from "./types.js";
import {
  HWHLP_CAMPAIGN,
  HWHLP_INVARIANT,
  HWHYPE_CAMPAIGN,
  HWHYPE_INVARIANT,
  HWUSD_CAMPAIGN,
  HWUSD_INVARIANT,
  HWAVE_INVARIANT,
} from "@swell-network/swentio-utils/dist/shared/points.js";
import {
  BASE_TOKEN_ADDRESSES,
  EARN_ACCOUNTANTS,
  HYPEREVM_TOKEN_ADDRESSES,
  MAINNET_TOKEN_ADDRESSES,
} from "@swell-network/swentio-utils/dist/shared/constants.js";
import { BigDecimal } from "@sentio/sdk";

export const configs: Record<Id, VaultConfig> = {
  lhype_999: {
    network: EthChainId.HYPER_EVM,
    vaultName: "loopedHype",
    vaultType: "Nucleus",
    decimals: 18,
    vaultAddress: "0x5748ae796AE46A4F1348a1693de4b50560485562",
    accountantAddress: "0xcE621a3CA6F72706678cFF0572ae8d15e5F001c3",
    underlyingAddress: HYPEREVM_TOKEN_ADDRESSES.WHYPE,
    startBlock: 8486,
    // points: [],
    points: [],
  },
  whlp_999: {
    network: EthChainId.HYPER_EVM,
    vaultName: "whlp",
    vaultType: "Nucleus",
    decimals: 6,
    vaultAddress: "0x1359b05241cA5076c9F59605214f4F84114c0dE8",
    accountantAddress: "0x470bd109A24f608590d85fc1f5a4B6e625E8bDfF",
    underlyingAddress: HYPEREVM_TOKEN_ADDRESSES.USDT0, // resolves to price to 1$
    startBlock: 6073702,
    // points: [],
    points: [],
  },
  hwhlp_999: {
    network: EthChainId.HYPER_EVM,
    vaultName: "hwHLP",
    vaultType: "Nucleus",
    decimals: 6,
    vaultAddress: HYPEREVM_TOKEN_ADDRESSES.HWHLP,
    accountantAddress: EARN_ACCOUNTANTS.HWHLP,
    underlyingAddress: HYPEREVM_TOKEN_ADDRESSES.USDT0, // resolves to price to 1$
    startBlock: 6030819,
    annualizeApr: {
      startDate: "2025-06-24",
      initialRate: BigDecimal(1.00273),
    },
    atomicWithdrawal: {
      queue: "0xfaf3288976f5548EBcfb1ba9e86cCc467a075c53",
      solver: "0x950F44e0E7C81306E36a203b7640034e2D0D2a82",
    },
    points: [HWHLP_INVARIANT, HWHLP_CAMPAIGN()],
  },
  hwusd_999: {
    network: EthChainId.HYPER_EVM,
    vaultName: "hwUSD",
    vaultType: "Nucleus",
    decimals: 6,
    vaultAddress: HYPEREVM_TOKEN_ADDRESSES.HWUSD,
    accountantAddress: EARN_ACCOUNTANTS.HWUSD,
    underlyingAddress: HYPEREVM_TOKEN_ADDRESSES.USDT0, // resolves to price to 1$
    startBlock: 14706325,
    annualizeApr: {
      startDate: "2025-09-25",
      initialRate: BigDecimal(1),
    },
    // atomicWithdrawal: {
    //   queue: "0xfaf3288976f5548EBcfb1ba9e86cCc467a075c53",
    //   solver: "0x950F44e0E7C81306E36a203b7640034e2D0D2a82",
    // },
    points: [HWUSD_INVARIANT, HWUSD_CAMPAIGN()],
  },
  hwusd_1: {
    network: EthChainId.ETHEREUM,
    vaultName: "hwUSD",
    vaultType: "Nucleus",
    decimals: 6,
    vaultAddress: MAINNET_TOKEN_ADDRESSES.HWUSD,
    accountantAddress: EARN_ACCOUNTANTS.HWUSD,
    underlyingAddress: MAINNET_TOKEN_ADDRESSES.USDC, // resolves to price to 1$
    startBlock: 23433451,
    annualizeApr: {
      startDate: "2025-09-25",
      initialRate: BigDecimal(1),
    },
    // atomicWithdrawal: {
    //   queue: "0xfaf3288976f5548EBcfb1ba9e86cCc467a075c53",
    //   solver: "0x950F44e0E7C81306E36a203b7640034e2D0D2a82",
    // },
    points: [HWUSD_INVARIANT, HWUSD_CAMPAIGN()],
  },
  hwusd_8453: {
    network: EthChainId.BASE,
    vaultName: "hwUSD",
    vaultType: "Nucleus",
    decimals: 6,
    vaultAddress: BASE_TOKEN_ADDRESSES.HWUSD,
    accountantAddress: EARN_ACCOUNTANTS.HWUSD,
    underlyingAddress: BASE_TOKEN_ADDRESSES.USDC, // resolves to price to 1$
    startBlock: 35972908,
    annualizeApr: {
      startDate: "2025-09-25",
      initialRate: BigDecimal(1),
    },
    // atomicWithdrawal: {
    //   queue: "0xfaf3288976f5548EBcfb1ba9e86cCc467a075c53",
    //   solver: "0x950F44e0E7C81306E36a203b7640034e2D0D2a82",
    // },
    points: [HWUSD_INVARIANT, HWUSD_CAMPAIGN()],
  },
  hwhlp_1: {
    network: EthChainId.ETHEREUM,
    vaultName: "hwHLP",
    vaultType: "Nucleus",
    decimals: 6,
    vaultAddress: MAINNET_TOKEN_ADDRESSES.HWHLP,
    accountantAddress: EARN_ACCOUNTANTS.HWHLP,
    underlyingAddress: HYPEREVM_TOKEN_ADDRESSES.USDT0, // resolves to price to 1$
    startBlock: 22846950,
    annualizeApr: {
      startDate: "2025-06-24",
      initialRate: BigDecimal(1.00273),
    },
    points: [HWHLP_INVARIANT, HWHLP_CAMPAIGN()],
  },
  hwhype_999: {
    network: EthChainId.HYPER_EVM,
    vaultName: "hwHYPE",
    vaultType: "Nucleus",
    decimals: 18,
    vaultAddress: HYPEREVM_TOKEN_ADDRESSES.HWHYPE,
    accountantAddress: EARN_ACCOUNTANTS.HWHYPE,
    underlyingAddress: HYPEREVM_TOKEN_ADDRESSES.WHYPE,
    startBlock: 9855743,
    annualizeApr: {
      startDate: "2025-08-05",
      initialRate: BigDecimal(1),
    },
    atomicWithdrawal: {
      queue: "0x61654297822Ef2cFe76a39ae7f42c68755006055",
      solver: "0xd1B4535Fe895Cc7398f21b75950f8a17dfc253af",
    },
    points: [
      HWHYPE_INVARIANT,
      HWHYPE_CAMPAIGN({ startTimestamp: 1754895600000n }),
    ],
  },
  hwhype_999_old: {
    network: EthChainId.HYPER_EVM,
    vaultName: "hwHYPE",
    vaultType: "Nucleus",
    decimals: 18,
    vaultAddress: HYPEREVM_TOKEN_ADDRESSES.HWHYPE,
    accountantAddress: EARN_ACCOUNTANTS.HWHYPE,
    underlyingAddress: HYPEREVM_TOKEN_ADDRESSES.WHYPE,
    startBlock: 9855743,
    annualizeApr: {
      startDate: "2025-08-05",
      initialRate: BigDecimal(1),
    },
    points: [
      HWHYPE_INVARIANT,
      HWHYPE_CAMPAIGN({ endTimestamp: 1754895600000n }),
    ],
  },
  gwave_999: {
    network: EthChainId.HYPER_EVM,
    vaultName: "GWAVE",
    vaultType: "Nucleus",
    decimals: 18,
    vaultAddress: HYPEREVM_TOKEN_ADDRESSES.GWAVE,
    accountantAddress: EARN_ACCOUNTANTS.GWAVE,
    underlyingAddress: HYPEREVM_TOKEN_ADDRESSES.HWAVE,
    startBlock: 15844252,
    annualizeApr: {
      startDate: "2025-10-20 13:00:00",
      initialRate: BigDecimal(1),
    },
    atomicWithdrawal: {
      queue: "0xA74361c57707595962bf00aD52E5A6dC5641Fd67",
      solver: "0xE6851768Fa13538F96107776c6e5C3D93ECb46Ac",
    },
    points: [HWAVE_INVARIANT],
  },
};
