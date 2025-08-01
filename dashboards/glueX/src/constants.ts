import { HYPEREVM_TOKEN_ADDRESSES } from "@swell-network/swentio-utils/dist/shared/constants.js";

export const GLUEX_HYPEREVM = "0xe95F6EAeaE1E4d650576Af600b33D9F7e5f9f7fd";
export const GLUEX_HYPEREVM_PID =
  "0x1d9b2b29e27b739431a7883b86f1b45be9d0a8ad037a91519bf36c593ef07c46";
export const START_BLOCK = 9601800;

const ADDRESS_TO_SYMBOL = Object.fromEntries(
  Object.entries(HYPEREVM_TOKEN_ADDRESSES).map(([symbol, address]) => [
    address.toLowerCase(),
    symbol,
  ]),
);

export const getTokenSymbolByAddress = (
  address: string,
): string | undefined => {
  return ADDRESS_TO_SYMBOL[address.toLowerCase()];
};
