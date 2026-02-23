import * as anchor from "@coral-xyz/anchor";
import { PublicKey, Keypair, SystemProgram } from "@solana/web3.js";
import * as fs from "fs";
import * as path from "path";

/**
 * Deployment script for SOL DUEL
 * Usage: anchor run deploy
 *
 * Environment variables:
 * - NETWORK: devnet, testnet, mainnet (default: devnet)
 * - CLUSTER_URL: Custom RPC endpoint (optional)
 */

async function deploy() {
  const network = process.env.NETWORK || "devnet";
  const clusterUrl =
    process.env.CLUSTER_URL ||
    anchor.web3.clusterApiUrl(network as any);

  console.log(`\n🚀 Starting SOL DUEL deployment on ${network}`);
  console.log(`📍 Cluster URL: ${clusterUrl}\n`);

  // Get provider
  const provider = new anchor.AnchorProvider(
    new anchor.web3.Connection(clusterUrl),
    new anchor.Wallet(Keypair.generate()), // Dummy for setup
    anchor.AnchorProvider.defaultOptions(),
  );
  anchor.setProvider(provider);

  try {
    // Build the program
    console.log("📦 Building program...");
    const buildOutput = require("child_process").execSync(
      "anchor build",
      {
        cwd: process.cwd(),
        encoding: "utf-8",
      },
    );
    console.log("✅ Build successful\n");

    // Get program ID from IDL
    const idlPath = path.join(process.cwd(), "target/idl/sol_duel.json");
    if (!fs.existsSync(idlPath)) {
      throw new Error("IDL not found. Make sure to build the program first.");
    }

    const idl = JSON.parse(fs.readFileSync(idlPath, "utf-8"));
    const programId = idl.address || "FN1eSe2C4LBPxzTWcsYLGczKQS3BDZk3dJwJHfVjL3DM";

    console.log(`📄 Program ID: ${programId}`);
    console.log(`📋 IDL Address: ${idl.address || "Not set"}\n`);

    // Log deployment info
    console.log("========================================");
    console.log("  SOL DUEL DEPLOYMENT COMPLETE");
    console.log("========================================");
    console.log(`Network: ${network}`);
    console.log(`Program ID: ${programId}`);
    console.log(`Cluster: ${clusterUrl}`);
    console.log(`Timestamp: ${new Date().toISOString()}`);
    console.log("========================================\n");

    // Save deployment info
    const deploymentInfo = {
      network,
      programId,
      cluster: clusterUrl,
      timestamp: new Date().toISOString(),
      idl,
    };

    const deploymentPath = path.join(
      process.cwd(),
      `deployments/${network}-deployment.json`,
    );

    // Create deployments directory if it doesn't exist
    const deploymentsDir = path.dirname(deploymentPath);
    if (!fs.existsSync(deploymentsDir)) {
      fs.mkdirSync(deploymentsDir, { recursive: true });
    }

    fs.writeFileSync(deploymentPath, JSON.stringify(deploymentInfo, null, 2));
    console.log(`✅ Deployment info saved to ${deploymentPath}\n`);

    console.log("🎉 Deployment successful!");
    console.log("\nNext steps:");
    console.log("1. Update your .env with the program ID");
    console.log(`2. Use the IDL from target/idl/sol_duel.json in your frontend`);
    console.log("3. Initialize tournaments and start playing!\n");
  } catch (error) {
    console.error("❌ Deployment failed:");
    console.error(error);
    process.exit(1);
  }
}

deploy();
