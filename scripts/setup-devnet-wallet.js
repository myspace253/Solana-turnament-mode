#!/usr/bin/env node

/**
 * Devnet Wallet Setup Helper
 * Generates and validates wallet configuration for .env.local
 * 
 * Usage:
 *   node scripts/setup-devnet-wallet.js
 */

import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import readline from 'readline'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(__dirname, '..')
const envPath = path.join(projectRoot, '.env.local')

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
})

function prompt(question) {
  return new Promise((resolve) => {
    rl.question(question, resolve)
  })
}

async function main() {
  console.log('\n🎮 SOL DUEL - Devnet Wallet Setup\n')
  console.log('This script helps you configure your devnet wallet for testing.\n')

  const publicKey = await prompt(
    '📍 Enter your Solana devnet public key (from "solana address"): '
  )

  if (!publicKey || publicKey.length < 40) {
    console.error('❌ Invalid public key format. Expected 43-44 character address.')
    process.exit(1)
  }

  console.log('\n📝 Now paste your private key (from "cat ~/.config/solana/devnet-wallet.json")')
  console.log('   It should look like: [123, 45, 67, 89, ...]\n')

  const privateKeyStr = await prompt('🔑 Paste your private key array: ')

  let privateKeyArray
  try {
    privateKeyArray = JSON.parse(privateKeyStr)
    if (!Array.isArray(privateKeyArray) || privateKeyArray.length !== 64) {
      throw new Error('Invalid array format or length')
    }
  } catch (error) {
    console.error('❌ Invalid private key format. Expected JSON array of 64 numbers.')
    console.error('   Example: [123, 45, 67, 89, ...]')
    process.exit(1)
  }

  const programId = await prompt(
    '🎮 Enter your deployed program ID (or press Enter to skip): '
  )

  // Read existing .env.local or create new content
  let envContent = ''
  if (fs.existsSync(envPath)) {
    envContent = fs.readFileSync(envPath, 'utf-8')
  }

  // Update or add configuration
  const envLines = envContent.split('\n')
  const configMap = {}

  for (const line of envLines) {
    if (line.startsWith('NEXT_PUBLIC_') || line.startsWith('TEST_WALLET_')) {
      const [key] = line.split('=')
      configMap[key] = line
    }
  }

  // Set values
  configMap['NEXT_PUBLIC_SOLANA_NETWORK'] = 'NEXT_PUBLIC_SOLANA_NETWORK=devnet'
  configMap['NEXT_PUBLIC_SOLANA_RPC_URL'] = 'NEXT_PUBLIC_SOLANA_RPC_URL=https://api.devnet.solana.com'
  configMap['NEXT_PUBLIC_TEST_WALLET_PUBLIC_KEY'] = `NEXT_PUBLIC_TEST_WALLET_PUBLIC_KEY=${publicKey}`
  configMap['TEST_WALLET_SECRET_KEY'] = `TEST_WALLET_SECRET_KEY=${JSON.stringify(privateKeyArray)}`

  if (programId) {
    configMap['NEXT_PUBLIC_PROGRAM_ID'] = `NEXT_PUBLIC_PROGRAM_ID=${programId}`
  }

  // Write back to file
  const newContent = Object.values(configMap).join('\n')
  fs.writeFileSync(envPath, newContent)

  console.log('\n✅ Configuration saved to .env.local\n')
  console.log('Environment Variables:')
  console.log(`  NEXT_PUBLIC_SOLANA_NETWORK=devnet`)
  console.log(`  NEXT_PUBLIC_SOLANA_RPC_URL=https://api.devnet.solana.com`)
  console.log(`  NEXT_PUBLIC_TEST_WALLET_PUBLIC_KEY=${publicKey}`)
  console.log(`  TEST_WALLET_SECRET_KEY=[${privateKeyArray.slice(0, 3).join(', ')}, ...]`)
  if (programId) {
    console.log(`  NEXT_PUBLIC_PROGRAM_ID=${programId}`)
  }

  console.log('\n🚀 Next steps:')
  console.log('  1. npm run dev          # Start the development server')
  console.log('  2. Open http://localhost:3000')
  console.log('  3. Test the tournament platform\n')

  rl.close()
}

main().catch((error) => {
  console.error('❌ Error:', error.message)
  process.exit(1)
})
