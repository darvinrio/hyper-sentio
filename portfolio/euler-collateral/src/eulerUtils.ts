import { EthContext, isNullAddress } from "@sentio/sdk/eth";
import { getAddress, toBigInt } from "ethers";
import { getEVCContractOnContext } from "./types/eth/evc.js";
import { constants } from "@swell-network/swentio-utils";

/**
 * @notice Finds the sub-account ID given an owner address and a sub-account address.
 * @param {string} owner - The Ethereum address of the main account.
 * @param {string} subAccount - The sub-account address to find the ID for.
 * @return {number|null} The sub-account ID, or null if the addresses don't match a valid sub-account relationship.
 */
export function findSubAccountId(owner: string, subAccount: string): bigint {
  // If the subAccount is the same as the owner, it's the main account (ID 0)
  if (getAddress(owner) === getAddress(subAccount)) {
    return 0n;
  }

  // Use XOR to reverse the operation
  // If owner ⊕ subAccountId = subAccount, then subAccount ⊕ owner = subAccountId
  const subAccountIdBigInt = toBigInt(subAccount) ^ toBigInt(owner);

  // Ensure the ID is within the valid range (1-255)
  if (subAccountIdBigInt > 255n) {
    // This likely means the addresses aren't in a valid owner/subAccount relationship
    return 0n;
  }

  return subAccountIdBigInt;
}

export async function getOwner(
  ctx: EthContext,
  address: string,
): Promise<string> {
  const owner = await getEVCContractOnContext(
    ctx,
    "0x0C9a3dd6b8F28529d72d7f9cE918D493519EE383",
  ).getAccountOwner(address);

  if (isNullAddress(owner)) {
    return address;
  }
  return owner;
}
