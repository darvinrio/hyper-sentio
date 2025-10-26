/**
 * State-related types for hypercore
 */

export interface SpotPosition {
  /** The token symbol of the spot position */
  token: string;
  /** The balance of the spot position */
  balance: number;
  /** The USDC value of the spot position */
  usdc_value: number;
}

export interface VaultPosition {
  /** The vault identifier */
  vault: string;
  /** The balance of the vault position */
  balance: number;
  /** The USDC value of the vault position */
  usdc_value: number;
}

export interface PerpPosition {
  /** The token symbol of the perp position */
  token: string;
  /** The size of the perp position */
  size: number;
  /** The leverage of the perp position */
  leverage: number;
  /** The entry price of the perp position */
  entry_price: number;
  /** The USDC value of the perp position */
  usdc_value: number;
}

export interface State {
  /** The wallet address of the user */
  user: string;
  /** The timestamp of the state record */
  time: number;
  /** The spot USDC balance of the user */
  spot_usdc: number;
  /** The perpetual USDC balance of the user */
  perp_usdc: number;
  /** Spot positions indexed by token symbol */
  spot_positions: Record<string, SpotPosition>;
  /** Perp positions indexed by token symbol */
  perp_positions: Record<string, PerpPosition>;
  /** Vault positions indexed by vault identifier */
  vault_positions: Record<string, VaultPosition>;
}

export interface StateUpdate {
  /** The timestamp of the update */
  time: number;
  /** The token symbol for the update */
  token: string;
  /** The vault identifier for the update */
  vault: string;
  /** Whether the update is for a perp position */
  is_perp: boolean;
  /** Whether the update is for a vault position */
  is_vault: boolean;
  /** The change in size or balance */
  delta: number;
}
