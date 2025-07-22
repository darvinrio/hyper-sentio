import { EthContext } from "@sentio/sdk/eth";
import { HYPEREVM_TOKEN_ADDRESSES } from "../shared/constants.js";
import { FallthroughError } from "../shared/error.js";

export enum AprMetaDataId {
  hwhlp = "hwhlp",
  usdhl = "usdhl",
  curve_dex = "curve_dex",
}

export function getMetadataId(ctx: EthContext, token: string): AprMetaDataId {
  if ([HYPEREVM_TOKEN_ADDRESSES.HWHLP].includes(token)) {
    return AprMetaDataId.hwhlp;
  }
  if ([HYPEREVM_TOKEN_ADDRESSES.USDHL].includes(token)) {
    return AprMetaDataId.usdhl;
  }
  throw new FallthroughError(
    ctx,
    `Unsupported token: ${token}`,
    "TokenRegistry",
  );
}
