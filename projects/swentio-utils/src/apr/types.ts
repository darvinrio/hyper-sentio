import { AprMetaDataId } from "./metadata.js";

// TO BE SHOWN ON ROWS

// Single total APR variant
interface SingleTotalAprOutput {
  apr: number; // Can be negative (e.g., -5)
  aprType: "SINGLE";
}

// Range total APR variant (exactly 2 values)
interface RangeTotalAprOutput {
  apr: [number, number]; // Can include negatives (e.g., [-5, 10])
  aprType: "RANGE";
}

export type TotalAprOutput = SingleTotalAprOutput | RangeTotalAprOutput;

// TO BE SHOWN ON HOVER

// Single breakdown APR variant
interface SingleAprOutput {
  apr: number; // Can be negative (e.g., -5)
  aprType: "SINGLE";
  aprMetadata: AprMetaDataId;
}

// Range breakdown APR variant (exactly 2 values)
interface RangeAprOutput {
  apr: [number, number]; // Can include negatives (e.g., [-5, 10])
  aprType: "RANGE";
  aprMetadata: AprMetaDataId;
}

export type AprOutput = SingleAprOutput | RangeAprOutput;

