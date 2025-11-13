import { HYPEREVM_TRACK_VAULTS } from "@swell-network/swentio-utils/dist/shared/constants.js";
import { KHypeStakingManagerProcessor } from "./types/eth/khypestakingmanager.js";
import { BeHypeWithdrawalsManagerProcessor } from "./types/eth/behypewithdrawalsmanager.js";
import { StHypeOverseerProcessor } from "./types/eth/sthypeoverseer.js";
import { MHypeWithdrawalsManagerProcessor } from "./types/eth/mhypewithdrawalsmanager.js";
import { HyperbeatRedemptionProcessor } from "./types/eth/hyperbeatredemption.js";
import { BoringOnchainQueueProcessor } from "./types/eth/boringonchainqueue.js";

// Helper function to create filters
export const whitelistedAddresses = HYPEREVM_TRACK_VAULTS;
function createFilters<T>(filterFactory: (addr: string) => T): T[] {
  return whitelistedAddresses.map(filterFactory);
}

export const kHypeWithdrawalQueuedFilters = createFilters((addr) =>
  KHypeStakingManagerProcessor.filters.WithdrawalQueued(null, addr),
);
export const kHypeWithdrawalCancelledFilters = createFilters((addr) =>
  KHypeStakingManagerProcessor.filters.WithdrawalCancelled(addr),
);
export const kHypeWithdrawalConfirmedFilters = createFilters((addr) =>
  KHypeStakingManagerProcessor.filters.WithdrawalConfirmed(addr),
);
export const beHypeWithdrawalQueuedFilters = createFilters((addr) =>
  BeHypeWithdrawalsManagerProcessor.filters.WithdrawalQueued(addr),
);
export const beHypeWithdrawalClaimedFilters = createFilters((addr) =>
  BeHypeWithdrawalsManagerProcessor.filters.WithdrawalClaimed(addr),
);
export const stHypeBurnFilters = createFilters((addr) =>
  StHypeOverseerProcessor.filters.Burn_(addr),
);
export const stHypeRedeemFilters = createFilters((addr) =>
  StHypeOverseerProcessor.filters.Redeem(addr, null, null),
);
export const mHypeWithdrawalQueuedFilters = createFilters((addr) =>
  MHypeWithdrawalsManagerProcessor.filters.WithdrawalQueued(addr),
);
export const mHypeWithdrawalClaimedFilters = createFilters((addr) =>
  MHypeWithdrawalsManagerProcessor.filters.WithdrawalClaimed(addr),
);
export const liqHypeRedeemRequestFilters = createFilters((addr) =>
  HyperbeatRedemptionProcessor.filters.RedeemRequest(null, addr),
);
export const vkhypeWithdrawRequestFilters = createFilters((addr) =>
  BoringOnchainQueueProcessor.filters.OnChainWithdrawRequested(null, addr),
);
export const vkhypWithdrawSolvedFilters = createFilters((addr) =>
  BoringOnchainQueueProcessor.filters.OnChainWithdrawSolved(null, addr),
);
export const vkhypeWithdrawCancelledFilters = createFilters((addr) =>
  BoringOnchainQueueProcessor.filters.OnChainWithdrawCancelled(null, addr),
);
