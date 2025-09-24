import { EthContext, isNullAddress } from "@sentio/sdk/eth";
import { getAddress, toBigInt } from "ethers";
import { getEVCContractOnContext } from "./types/eth/evc.js";
import { getEulerAccountLensContractOnContext } from "./types/eth/euleraccountlens.js";
import { EulerBorrowConfig } from "./types.js";
import { getERC20ContractOnContext } from "@sentio/sdk/eth/builtin/erc20";
import { BigDecimal } from "@sentio/sdk";

/**
 * @notice Finds the sub-account ID given an owner address and a sub-account address.
 * @param {string} owner - The Ethereum address of the main account.
 * @param {string} subAccount - The sub-account address to find the ID for.
 * @return {number|null} The sub-account ID, or null if the addresses don't match a valid sub-account relationship.
 */
export function findSubAccountId(
  owner: string,
  subAccount: string,
): bigint | string {
  // if address contains _ then return owner
  if (subAccount.includes("_")) {
    return "earn";
  }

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

export async function getEulerScaledBorrowBalance(
  ctx: EthContext,
  address: string,
  config: EulerBorrowConfig,
): Promise<[BigInt, BigDecimal, BigDecimal]> {
  const accountLens = getEulerAccountLensContractOnContext(
    ctx,
    config.accountLens,
  );
  const debtToken = getERC20ContractOnContext(ctx, config.debtToken);
  const [debtBalance, accountPosition] = await Promise.all([
    debtToken.balanceOf(address),
    accountLens.getAccountInfo(address, config.debtVaultAddress),
  ]);
  const liquidityInfo = accountPosition.vaultAccountInfo.liquidityInfo;
  const totalBorrowingCollateral = liquidityInfo.collateralValueBorrowing;
  const totalPointEnabledBorrowingCollateral =
    liquidityInfo.collateralLiquidityBorrowingInfo
      .filter((v) => config.pointEarningCollaterals.includes(v.collateral))
      .reduce((sum, v) => sum + v.collateralValue, 0n);
  const scalingFactor =
    totalBorrowingCollateral === 0n
      ? BigDecimal(0)
      : totalPointEnabledBorrowingCollateral
          .scaleDown(18)
          .div(totalBorrowingCollateral.scaleDown(18));
  const scaledDebt = debtBalance
    .scaleDown(config.debtUnderlying.decimals)
    .times(scalingFactor);
  return [debtBalance, scaledDebt, scalingFactor];
}
