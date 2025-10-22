import { BigDecimal } from "@sentio/sdk";
import { Decimal } from "decimal.js";

// Set higher precision for financial calculations
Decimal.set({
  precision: 28, // Higher precision for financial calculations
  rounding: Decimal.ROUND_HALF_UP, // Standard rounding mode
});

export function computeExp(x: BigDecimal): BigDecimal {
  // Use full precision, don't truncate to 6 decimal places
  const exponent = x.toString();
  const expedValue = new Decimal(exponent).exp();
  // Return with appropriate precision, don't round prematurely
  return BigDecimal(expedValue.toString());
}
