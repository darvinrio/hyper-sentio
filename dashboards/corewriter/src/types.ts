export interface ActionField {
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

export interface ActionDefinition {
  action: string;
  fields: ActionField[];
}

export interface ProcessedLog {
  encodingVersion: number;
  actionId: number;
  actionName: string;
  decodedJson: Record<string, any>;
}
