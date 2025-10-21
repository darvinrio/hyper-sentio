export interface PartnerPointsInfo {
  name: string;
  points: number;
}

export type Id = "hwhype_points" | "hwusd_points";

export interface PointInfoConfig {
  vault: string;
}
