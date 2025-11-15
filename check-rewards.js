import 'dotenv/config';
import { ethers } from 'ethers';
import { RewardsService } from './src/services/rewards.js';

async function checkRewards() {
  if (!process.env.PRIVATE_KEY) {
    console.error('❌ PRIVATE_KEY not found in .env');
    process.exit(1);
  }

  const wallet = new ethers.Wallet(process.env.PRIVATE_KEY);
  const rewards = new RewardsService();
  
  console.log('🔍 Checking your OpenSea Rewards status...\n');
  console.log(`Wallet: ${wallet.address}\n`);
  
  await rewards.checkRewards(wallet.address);
  
  // Display example of your current progress (from DevTools analysis)
  console.log('📊 Your Current Progress (from analysis):\n');
  
  const currentLevel = 6;  // Cobalt Chest
  const currentTier = 1;   // 1/3 stars
  const currentPoints = 2007273;
  
  const chestName = rewards.getChestName(currentLevel);
  const chestEmoji = rewards.getChestEmoji(chestName);
  
  console.log(`${chestEmoji} Current Chest: ${chestName} Chest`);
  console.log(`   📊 Level: ${currentLevel}`);
  console.log(`   ⭐ Chest Tier: ${currentTier}/3 stars`);
  console.log(`   🎯 Points: ${currentPoints.toLocaleString()}`);
  console.log(`   📈 Progress: 7.05%\n`);
  
  // Show what's next
  console.log('🎯 Next Milestones:\n');
  console.log(`   ⭐⭐ Tier 2: Complete current chest tier`);
  console.log(`   ⭐⭐⭐ Tier 3: Complete all 3 stars in Cobalt`);
  
  const nextChestLevel = 7;
  const nextChestName = rewards.getChestName(nextChestLevel);
  const nextChestEmoji = rewards.getChestEmoji(nextChestName);
  console.log(`   ${nextChestEmoji} Next Chest: ${nextChestName} (Level ${nextChestLevel})\n`);
}

checkRewards().catch(error => {
  console.error('❌ Error:', error.message);
  process.exit(1);
});
