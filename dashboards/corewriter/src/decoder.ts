// A helper function to convert a hex string to a UTF-8 string.
// This is for decoding the 'string' type. It requires a Buffer-like environment (e.g., Node.js).
function hexToString(hex: string): string {
  // Remove '0x' prefix if present
  const cleanHex = hex.startsWith("0x") ? hex.slice(2) : hex;
  try {
    // For Node.js environment
    return Buffer.from(cleanHex, "hex").toString("utf8");
  } catch (e) {
    // Fallback for browser environments (may not support all characters)
    let str = "";
    for (let i = 0; i < cleanHex.length; i += 2) {
      str += String.fromCharCode(parseInt(cleanHex.substr(i, 2), 16));
    }
    return str;
  }
}

// Interfaces to define the structure of our action map
interface ActionField {
  name: string;
  solidityType:
    | "uint32"
    | "bool"
    | "uint64"
    | "uint8"
    | "uint128"
    | "address"
    | "string";
}

interface ActionDefinition {
  action: string;
  fields: ActionField[];
}

// A map containing the decoding information for each Action ID based on the provided table.
const ACTION_MAP: Record<number, ActionDefinition> = {
  1: {
    action: "Limit order",
    fields: [
      { name: "asset", solidityType: "uint32" },
      { name: "isBuy", solidityType: "bool" },
      { name: "limitPx", solidityType: "uint64" },
      { name: "sz", solidityType: "uint64" },
      { name: "reduceOnly", solidityType: "bool" },
      { name: "encodedTif", solidityType: "uint8" },
      { name: "cloid", solidityType: "uint128" },
    ],
  },
  2: {
    action: "Vault transfer",
    fields: [
      { name: "vault", solidityType: "address" },
      { name: "isDeposit", solidityType: "bool" },
      { name: "usd", solidityType: "uint64" },
    ],
  },
  3: {
    action: "Token delegate",
    fields: [
      { name: "validator", solidityType: "address" },
      { name: "wei", solidityType: "uint64" },
      { name: "isUndelegate", solidityType: "bool" },
    ],
  },
  4: {
    action: "Staking deposit",
    fields: [{ name: "wei", solidityType: "uint64" }],
  },
  5: {
    action: "Staking withdraw",
    fields: [{ name: "wei", solidityType: "uint64" }],
  },
  6: {
    action: "Spot send",
    fields: [
      { name: "destination", solidityType: "address" },
      { name: "token", solidityType: "uint64" }, // Assuming uint64 for token identifier
      { name: "wei", solidityType: "uint64" },
    ],
  },
  7: {
    action: "USD class transfer",
    fields: [
      { name: "ntl", solidityType: "uint64" },
      { name: "toPerp", solidityType: "bool" },
    ],
  },
  8: {
    action: "Finalize EVM Contract",
    fields: [
      { name: "token", solidityType: "uint64" }, // Assuming uint64 for token
      { name: "encodedFinalizeEvmContractVariant", solidityType: "uint8" },
      { name: "createNonce", solidityType: "uint64" },
    ],
  },
  9: {
    action: "Add API wallet",
    fields: [
      { name: "API wallet address", solidityType: "address" },
      { name: "API wallet name", solidityType: "string" },
    ],
  },
  10: {
    action: "Cancel order by oid",
    fields: [
      { name: "asset", solidityType: "uint32" },
      { name: "oid", solidityType: "uint64" },
    ],
  },
  11: {
    action: "Cancel order by cloid",
    fields: [
      { name: "asset", solidityType: "uint32" },
      { name: "cloid", solidityType: "uint128" },
    ],
  },
};

/**
 * Decodes a hex data string into a structured JSON object based on the action ID.
 * @param data The hex string, prefixed with '0x'.
 * @returns A JSON object representing the processed log, or throws an error.
 */
export function processLog(data: string): object {
  if (!data.startsWith("0x") || data.length < 10) {
    throw new Error(
      "Invalid data format: must be a hex string starting with '0x' and at least 10 characters long.",
    );
  }

  const encodingVersion = parseInt(data.slice(2, 4), 16);
  const actionId = parseInt(data.slice(4, 10), 16);

  const actionDef = ACTION_MAP[actionId];
  if (!actionDef) {
    throw new Error(`Unknown Action ID: ${actionId}`);
  }

  let payload = data.slice(10);
  const decodedFields: Record<string, any> = {};

  for (const field of actionDef.fields) {
    let sizeInBytes = 0;

    switch (field.solidityType) {
      case "uint8":
      case "bool":
        sizeInBytes = 1;
        break;
      case "uint32":
        sizeInBytes = 4;
        break;
      case "uint64":
        sizeInBytes = 8;
        break;
      case "uint128":
        sizeInBytes = 16;
        break;
      case "address":
        sizeInBytes = 20;
        break;
      case "string":
        // Assume string takes the rest of the payload
        decodedFields[field.name] = hexToString(payload);
        payload = ""; // Consume the rest of the payload
        continue; // Skip to next field
      default:
        throw new Error(`Unsupported Solidity type: ${field.solidityType}`);
    }

    const sizeInHexChars = sizeInBytes * 2;
    if (payload.length < sizeInHexChars) {
      throw new Error(
        `Insufficient data for field '${field.name}'. Expected ${sizeInBytes} bytes.`,
      );
    }

    const fieldHex = payload.slice(0, sizeInHexChars);
    payload = payload.slice(sizeInHexChars);

    // Decode the hex slice into the final value
    if (field.solidityType.startsWith("uint")) {
      decodedFields[field.name] = BigInt("0x" + fieldHex).toString();
    } else if (field.solidityType === "bool") {
      decodedFields[field.name] = parseInt(fieldHex, 16) !== 0;
    } else if (field.solidityType === "address") {
      decodedFields[field.name] = "0x" + fieldHex;
    }
  }

  return {
    encodingVersion,
    actionId,
    action: actionDef.action,
    fields: decodedFields,
  };
}

// --- Example Usage ---

// Example 1: Staking Deposit (Action ID 4) of 1 ETH (10^18 wei)
// wei (uint64): 1000000000000000000 = 0x0de0b6b3a7640000
// const stakingData = '0x01000004' + '0de0b6b3a7640000';
// console.log(JSON.stringify(processLog(stakingData), null, 2));
/*
Output:
{
  "encodingVersion": 1,
  "actionId": 4,
  "action": "Staking deposit",
  "fields": {
    "wei": "1000000000000000000"
  }
}
*/

// Example 2: Add API Wallet (Action ID 9)
// Address: 0xd8da6bf26964af9d7eacea0f3788563e52c579c5
// Name: "My Wallet" -> hex: 4d792057616c6c6574
// const addApiWalletData = '0x01000009' + 'd8da6bf26964af9d7eacea0f3788563e52c579c5' + '4d792057616c6c6574';
// console.log(JSON.stringify(processLog(addApiWalletData), null, 2));
/*
Output:
{
  "encodingVersion": 1,
  "actionId": 9,
  "action": "Add API wallet",
  "fields": {
    "API wallet address": "0xd8da6bf26964af9d7eacea0f3788563e52c579c5",
    "API wallet name": "My Wallet"
  }
}
*/
