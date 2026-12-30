require("dotenv").config();

const fs = require("fs");
const path = require("path");
const {
  JsonRpcProvider,
  keccak256
} = require("ethers");
const solc = require("solc");

const TARGET_CHAIN_ID = 11155111n;
const DEFAULT_ADDRESS = "0x8C9c154579Ebec42f8974719383f639096BEE8b9";

function loadSource(file) {
  return {
    content: fs.readFileSync(path.join(__dirname, "..", file), "utf8")
  };
}

function findImports(importPath) {
  try {
    return {
      contents: fs.readFileSync(
        path.join(__dirname, "..", "node_modules", importPath),
        "utf8"
      )
    };
  } catch {
    return { error: "Import not found: " + importPath };
  }
}

async function main() {
  const address = process.argv[2] || process.env.PXS_TOKEN_ADDRESS || DEFAULT_ADDRESS;
  const rpcUrl = process.env.SEPOLIA_RPC_URL;

  if (!/^0x[0-9a-fA-F]{40}$/.test(address)) {
    throw new Error("Provide a valid contract address.");
  }
  if (!rpcUrl) {
    throw new Error("Set SEPOLIA_RPC_URL in your local, git-ignored .env file.");
  }

  const input = {
    language: "Solidity",
    sources: {
      "contracts/PXS.sol": loadSource("contracts/PXS.sol"),
      "contracts/PXSMerkleDistributor.sol": loadSource("contracts/PXSMerkleDistributor.sol")
    },
    settings: {
      evmVersion: "paris",
      optimizer: { enabled: true, runs: 200 },
      outputSelection: {
        "contracts/PXS.sol": {
          PXS: ["evm.deployedBytecode.object"]
        }
      }
    }
  };

  const output = JSON.parse(solc.compile(JSON.stringify(input), { import: findImports }));
  const errors = (output.errors || []).filter(item => item.severity === "error");
  if (errors.length) {
    throw new Error(errors.map(item => item.formattedMessage).join("\n"));
  }

  const localObject = output.contracts?.["contracts/PXS.sol"]?.PXS?.evm?.deployedBytecode?.object;
  if (!localObject) throw new Error("Compiler did not produce PXS deployed runtime bytecode.");

  const localCode = "0x" + localObject;
  const provider = new JsonRpcProvider(rpcUrl);

  try {
    const network = await provider.getNetwork();
    if (network.chainId !== TARGET_CHAIN_ID) {
      throw new Error("Wrong network: expected Sepolia 11155111, received " + network.chainId);
    }

    const deployedCode = await provider.getCode(address);
    if (deployedCode === "0x") throw new Error("No contract bytecode exists at the supplied address.");

    const localHash = keccak256(localCode);
    const deployedHash = keccak256(deployedCode);

    console.log("NETWORK: Ethereum Sepolia (11155111)");
    console.log("CONTRACT:", address);
    console.log("SOLC:", solc.version());
    console.log("OPTIMIZER: enabled, 200 runs");
    console.log("EVM TARGET: Paris");
    console.log("LOCAL RUNTIME BYTECODE BYTES:", (localCode.length - 2) / 2);
    console.log("DEPLOYED RUNTIME BYTECODE BYTES:", (deployedCode.length - 2) / 2);
    console.log("LOCAL RUNTIME HASH:", localHash);
    console.log("DEPLOYED RUNTIME HASH:", deployedHash);

    if (localCode.toLowerCase() !== deployedCode.toLowerCase()) {
      console.log("SOURCE MATCH: NOT CONFIRMED");
      console.log("The exact runtime bytecode differs under this repository's pinned compiler settings.");
      process.exitCode = 2;
      return;
    }

    console.log("SOURCE MATCH: EXACT RUNTIME BYTECODE MATCH");
    console.log("NOTE: This verifies runtime bytecode only. It does not prove deployer identity, constructor input, or transaction history.");
  } finally {
    await provider.destroy();
  }
}

main().catch(error => {
  console.error("SOURCE VERIFICATION FAILED:", error.message);
  process.exitCode = 1;
});
