// src: https://hyperliquid.gitbook.io/hyperliquid-docs/for-developers/hyperevm/interacting-with-hypercore#corewriter-contract

export const actionIdMap: Record<number, string> = {
  1: "Limit order",
  2: "Vault transfer",
  3: "Token delegate",
  4: "Staking deposit",
  5: "Staking withdraw",
  6: "Spot send",
  7: "USD class transfer",
  8: "Finalize EVM Contract",
  9: "Add API wallet",
  10: "Cancel order by oid",
  11: "Cancel order by cloid",
};
