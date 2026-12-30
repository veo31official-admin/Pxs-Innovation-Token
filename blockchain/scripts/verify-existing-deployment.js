require("dotenv").config();

const { JsonRpcProvider, Contract } = require("ethers");

const ERC20_ABI = [
  "function name() view returns (string)",
  "function symbol() view returns (string)",
  "function decimals() view returns (uint8)",
  "function totalSupply() view returns (uint256)",
  "function owner() view returns (address)"
];

async function main() {
  const address = process.argv[2] || process.env.PXS_TOKEN_ADDRESS;
  const rpcUrl = process.env.SEPOLIA_RPC_URL;

  if (!address || !/^0x[0-9a-fA-F]{40}$/.test(address)) {
    throw new Error("Provide a valid contract address: npm run verify:sepolia -- <address>");
  }
  if (!rpcUrl) throw new Error("Set SEPOLIA_RPC_URL in your local .env file.");

  const provider = new JsonRpcProvider(rpcUrl);
  try {
    const network = await provider.getNetwork();
    if (network.chainId !== 11155111n) {
      throw new Error(`Wrong network: expected Sepolia chain ID 11155111, received ${network.chainId}`);
    }

    const code = await provider.getCode(address);
    if (code === "0x") throw new Error("No contract bytecode exists at this address on Sepolia.");

    const token = new Contract(address, ERC20_ABI, provider);
    const [name, symbol, decimals, totalSupply] = await Promise.all([
      token.name(),
      token.symbol(),
      token.decimals(),
      token.totalSupply()
    ]);

    console.log("NETWORK: Ethereum Sepolia (11155111)");
    console.log("CONTRACT:", address);
    console.log("BYTECODE: present (" + ((code.length - 2) / 2) + " bytes)");
    console.log("NAME:", name);
    console.log("SYMBOL:", symbol);
    console.log("DECIMALS:", decimals.toString());
    console.log("TOTAL SUPPLY (raw):", totalSupply.toString());
    console.log("TOTAL SUPPLY (tokens):", (Number(totalSupply) / (10 ** Number(decimals))).toLocaleString("en-US", { maximumFractionDigits: 18 }));

    const expectedName = process.env.PXS_EXPECTED_TOKEN_NAME;
    const expectedSymbol = process.env.PXS_EXPECTED_TOKEN_SYMBOL || "PXS";
    const expectedSupply = process.env.PXS_EXPECTED_TOTAL_SUPPLY;

    const mismatches = [];
    if (expectedName && name !== expectedName) mismatches.push(`name expected "${expectedName}"`);
    if (symbol !== expectedSymbol) mismatches.push(`symbol expected "${expectedSymbol}"`);
    if (expectedSupply && totalSupply !== BigInt(expectedSupply) * (10n ** BigInt(decimals))) {
      mismatches.push(`total supply expected ${expectedSupply} whole tokens`);
    }

    if (mismatches.length) {
      console.error("VERIFICATION RESULT: MISMATCH");
      mismatches.forEach(item => console.error("-", item));
      process.exitCode = 2;
      return;
    }

    console.log("VERIFICATION RESULT: BASIC ON-CHAIN READS PASSED");
    console.log("NOTE: This does not prove source-code equivalence, deployer identity, or transaction history.");
  } finally {
    await provider.destroy();
  }
}

main().catch(error => {
  console.error("VERIFICATION FAILED:", error.message);
  process.exitCode = 1;
});
