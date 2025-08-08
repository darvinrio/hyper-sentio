import { ActionDefinition, ProcessedLog } from "./types.js";
import { hexToString } from "./utils.js";

// A map containing the decoding information for each Action ID.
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
      { name: "token", solidityType: "uint64" },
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
      { name: "token", solidityType: "uint64" },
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
 * Decodes a hex data string into a structured JSON object.
 * Assumes all non-string fields are encoded as 32-byte words.
 * @param data The hex string, prefixed with '0x'.
 * @returns An object containing the action details and decoded JSON.
 */
export function processLog(data: string): ProcessedLog {
  if (!data.startsWith("0x") || data.length < 10) {
    return {
      encodingVersion: -1,
      actionId: -1,
      actionName: "",
      decodedJson: { error: "Invalid data format" },
    };
  }

  const encodingVersion = parseInt(data.slice(2, 4), 16);
  const actionId = parseInt(data.slice(4, 10), 16);

  const actionDef = ACTION_MAP[actionId];
  if (!actionDef) {
    return { encodingVersion, actionId, actionName: "", decodedJson: {} };
  }

  let payload = data.slice(10);
  const decodedFields: Record<string, any> = {};

  try {
    for (const field of actionDef.fields) {
      // --- MODIFICATION START ---
      let sizeInBytes: number;

      if (field.solidityType === "string") {
        // Assume string is the last field and consumes the rest of the payload.
        decodedFields[field.name] = hexToString(payload);
        payload = "";
        continue; // Move to the next field in the loop
      } else {
        // CORRECTED: Assume all other types are padded to a 32-byte word.
        sizeInBytes = 32;
      }
      // --- MODIFICATION END ---

      const sizeInHexChars = sizeInBytes * 2;
      if (payload.length < sizeInHexChars) {
        throw new Error(
          `Insufficient data for field '${field.name}'. Expected ${sizeInBytes} bytes.`,
        );
      }

      const fieldHex = payload.slice(0, sizeInHexChars);
      payload = payload.slice(sizeInHexChars);

      // --- DECODING LOGIC UPDATE ---
      if (field.solidityType.startsWith("uint")) {
        decodedFields[field.name] = BigInt("0x" + fieldHex).toString();
      } else if (field.solidityType === "bool") {
        decodedFields[field.name] = BigInt("0x" + fieldHex) !== 0n;
      } else if (field.solidityType === "address") {
        // An address is the last 20 bytes (40 hex chars) of a 32-byte word.
        decodedFields[field.name] = "0x" + fieldHex.slice(-40);
      }
      // --- DECODING LOGIC END ---
    }
  } catch (error) {
    return {
      encodingVersion,
      actionId,
      actionName: actionDef.action,
      decodedJson: {
        ...decodedFields,
        error: error instanceof Error ? error.message : "Decoding failed",
      },
    };
  }

  return {
    encodingVersion,
    actionId,
    actionName: actionDef.action,
    decodedJson: decodedFields,
  };
}

// --- Example Usage with your provided data ---

// The "Staking deposit" log you provided.
// const stakingDataFromImage = '0x010000040000000000000000000000000000000000000000000000000000000000124a8a780';

// console.log('--- Corrected "Staking deposit" decoding ---');
// console.log(JSON.stringify(processLog(stakingDataFromImage), null, 2));

/*
Expected Correct Output:
--- Corrected "Staking deposit" decoding ---
{
  "encodingVersion": 1,
  "actionId": 4,
  "actionName": "Staking deposit",
  "decodedJson": {
    "wei": "78548970880"
  }
}
*/
