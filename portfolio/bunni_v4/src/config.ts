import { EthChainId } from "@sentio/sdk/eth";
import { Id, BunniConfig } from "./types.js";
import {
  HYPER_EVM_TOKENS,
  MAINNET_TOKENS,
} from "@swell-network/swentio-utils/dist/shared/tokens.js";
import {
  HWHLP_CAMPAIGN,
  HWHLP_INVARIANT,
} from "@swell-network/swentio-utils/dist/shared/points.js";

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
        token: MAINNET_TOKENS.HWHLP,
        points: [
          HWHLP_INVARIANT,
          HWHLP_CAMPAIGN(),
          HWHLP_CAMPAIGN({ campaignId: "lp_campaign" }),
        ],
      },
      // USDT
      {
        token: MAINNET_TOKENS.USDT,
        hypothecation: {
          vaultType: "euler",
          vault: "0x313603FA690301b0CaeEf8069c065862f9162162",
        },
        points: [
          HWHLP_CAMPAIGN(),
          HWHLP_CAMPAIGN({ campaignId: "lp_campaign" }),
        ],
      },
    ],
  },
};
