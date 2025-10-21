import { HYPEREVM_TOKEN_ADDRESSES } from "@swell-network/swentio-utils/dist/shared/constants.js";
import { Id, PointInfoConfig } from "./types.js";

export const configs: Record<Id, PointInfoConfig> = {
  hwhype_points: {
    vault: HYPEREVM_TOKEN_ADDRESSES.HWHYPE,
  },
  hwusd_points: {
    vault: HYPEREVM_TOKEN_ADDRESSES.HWUSD,
  },
};
