import { HYPEREVM_TRACK_VAULTS } from "@swell-network/swentio-utils/dist/shared/constants.js";
import { HyperbeatRedemptionProcessor } from "./types/eth/hyperbeatredemption.js";

// Helper function to create filters
export const whitelistedAddresses = HYPEREVM_TRACK_VAULTS;
function createFilters<T>(filterFactory: (addr: string) => T): T[] {
  return whitelistedAddresses.map(filterFactory);
}

export const HyperbeatRedeemRequestFilters = createFilters((addr) =>
  HyperbeatRedemptionProcessor.filters.RedeemRequest(null, addr)
);
