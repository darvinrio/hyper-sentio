import { VaultConfig } from "./types.js";

export const Vaults: Record<string, VaultConfig> = {
  HyperBeatUSDT: {
    tokenAddress: "0x5e105266db42f78FA814322Bce7f388B4C2e61eb",
    vaultType: "Midas",
    oracleAddress: "0xAc3d811f5ff30Aa3ab4b26760d0560faf379536A",
  },
  HyperBeatUltraUBTC: {
    tokenAddress: "0xc061d38903b99aC12713B550C2CB44B221674F94",
    vaultType: "UpShift",
    oracleAddress: "0xc061d38903b99aC12713B550C2CB44B221674F94",
  },
  HyperBeatUltraHYPE: {
    tokenAddress: "0x96C6cBB6251Ee1c257b2162ca0f39AA5Fa44B1FB",
    vaultType: "UpShift",
    oracleAddress: "0x96C6cBB6251Ee1c257b2162ca0f39AA5Fa44B1FB",
  },
};
