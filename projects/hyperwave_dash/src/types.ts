export interface ExcludedProtocol {
  address: string;
  reason: string;
}

export interface ConfigData {
  excluded_protocols: ExcludedProtocol[];
}
