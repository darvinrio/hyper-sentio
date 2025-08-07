// A helper function to convert a hex string to a UTF-8 string.
export function hexToString(hex: string): string {
  const cleanHex = hex.startsWith("0x") ? hex.slice(2) : hex;
  try {
    // For Node.js environment
    return Buffer.from(cleanHex, "hex").toString("utf8");
  } catch (e) {
    // Fallback for browser environments
    let str = "";
    for (let i = 0; i < cleanHex.length; i += 2) {
      str += String.fromCharCode(parseInt(cleanHex.substr(i, 2), 16));
    }
    return str;
  }
}
