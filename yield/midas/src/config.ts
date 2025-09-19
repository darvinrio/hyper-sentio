import { EthChainId } from "@sentio/sdk/eth";
import { Id, VaultConfig } from "./types.js";

export const configs: Record<Id, VaultConfig> = {
  hyperbeat_usdt_999: {
    network: EthChainId.HYPER_EVM,
    vaultName: "HyperBeat USDT",
    vaultAddress: "0x5e105266db42f78FA814322Bce7f388B4C2e61eb",
    vaultDecimals: 18,
    oracleAddress: "0xAc3d811f5ff30Aa3ab4b26760d0560faf379536A",
    oracleDecimals: 8,
    startBlock: 3270686,
  },
  hyperbeat_usdc_999: {
    network: EthChainId.HYPER_EVM,
    vaultName: "HyperBeat USDC",
    vaultAddress: "0x057ced81348D57Aad579A672d521d7b4396E8a61",
    vaultDecimals: 18,
    oracleAddress: "0xc82CAd78983436BddfcAf0F21316207D87b87462",
    oracleDecimals: 8,
    startBlock: 10226740,
  },
  hyperbeat_dnhype_999: {
    network: EthChainId.HYPER_EVM,
    vaultName: "HyperBeat dnHYPE",
    vaultAddress: "0x949a7250Bb55Eb79BC6bCC97fCd1C473DB3e6F29",
    vaultDecimals: 18,
    oracleAddress: "0xEB3459316211aB3e2bfee836B989f50fe08AA469",
    oracleDecimals: 8,
    startBlock: 11445176,
  },
  hyperbeat_lsthype_999: {
    network: EthChainId.HYPER_EVM,
    vaultName: "HyperBeat lstHYPE",
    vaultAddress: "0x81e064d0eB539de7c3170EDF38C1A42CBd752A76",
    vaultDecimals: 18,
    oracleAddress: "0x2b959a9Deb8e62FaaEA1b226F3bbcbcC0Af31560",
    oracleDecimals: 8,
    startBlock: 8115617,
  },
  hyperbeat_dnpump_999: {
    network: EthChainId.HYPER_EVM,
    vaultName: "HyperBeat dnPUMP",
    vaultAddress: "0x8858A307a85982c2B3CB2AcE1720237f2f09c39B",
    vaultDecimals: 18,
    oracleAddress: "0x707e99655f24747ceceb298b3aaf7fa721ec77fc",
    oracleDecimals: 8,
    startBlock: 12423459,
  },
  hyperbeat_wvlp_999: {
    network: EthChainId.HYPER_EVM,
    vaultName: "HyperBeat wVLP",
    vaultAddress: "0xD66d69c288d9a6FD735d7bE8b2e389970fC4fD42",
    vaultDecimals: 18,
    oracleAddress: "0xA9fFe62E785324cb39cB5E2B3Ef713674391d31F",
    oracleDecimals: 8,
    startBlock: 10921614,
  },
};
