export interface VaultConfig {
  tokenAddress: string;
  vaultType: VaultType;
  oracleAddress: string;
}

export type VaultType = "Midas" | "UpShift";
