/**
 * State-related types for hypercore
 */

export interface SpotPosition {
  /** The token symbol of the spot position */
  token: string;
  /** The balance of the spot position */
  balance: number;
  /** The USDC value of the spot position */
  usdcValue: number;
}

export interface VaultPosition {
  /** The vault identifier */
  vault: string;
  /** The balance of the vault position */
  balance: number;
  /** The USDC value of the vault position */
  usdcValue: number;
}

export interface PerpPosition {
  /** The token symbol of the perp position */
  token: string;
  /** The size of the perp position */
  size: number;
  /** The leverage of the perp position */
  leverage: number;
  /** The entry price of the perp position */
  entryPrice: number;
  /** The USDC value of the perp position */
  usdcValue: number;
}

export interface State {
  /** The wallet address of the user */
  user: string;
  /** The timestamp of the state record */
  time: number;
  /** The spot USDC balance of the user */
  spotUsdc: number;
  /** The perpetual USDC balance of the user */
  perpUsdc: number;
  /** Spot positions indexed by token symbol */
  spotPositions: Record<string, SpotPosition>;
  /** Perp positions indexed by token symbol */
  perpPositions: Record<string, PerpPosition>;
  /** Vault positions indexed by vault identifier */
  vaultPositions: Record<string, VaultPosition>;
}

export interface StateUpdate {
  /** The timestamp of the update */
  time: bigint;
  /** The token symbol for the update */
  token: string;
  /** The vault identifier for the update */
  vault?: string;
  /** Whether the update is for a perp position */
  isPerp?: boolean;
  /** The change in size or balance */
  delta: number;
}
