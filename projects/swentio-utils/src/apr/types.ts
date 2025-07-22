
// i dont think we will have anything beyond 2 value range
type AprType = "SINGLE" | "RANGE";

// Metadata
interface AprMetadata {
  logo: string; // URL
  description: string; // text description
}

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
  aprMetadata: AprMetadata;
}

// Range breakdown APR variant (exactly 2 values)
interface RangeAprOutput {
  apr: [number, number]; // Can include negatives (e.g., [-5, 10])
  aprType: "RANGE";
  aprMetadata: AprMetadata;
}

export type AprOutput = SingleAprOutput | RangeAprOutput;

