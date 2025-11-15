import 'dotenv/config';
import { ethers } from 'ethers';
import { GraphQLService } from './services/graphql.js';
import { BlockchainService } from './services/blockchain.js';
import { SwapperService } from './services/swapper.js';
import { RewardsService } from './services/rewards.js';
import { BASE_CHAIN_ID } from './config/constants.js';

class SwapBot {
  constructor() {
    this.validateConfig();
    this.initializeServices();
  }

  validateConfig() {
    const required = ['PRIVATE_KEY', 'RPC_URL', 'SWAP_AMOUNT', 'SLIPPAGE'];
    const missing = required.filter(key => !process.env[key]);
    
    if (missing.length > 0) {
      throw new Error(`Missing required env variables: ${missing.join(', ')}`);
    }
  }

  initializeServices() {
    // Initialize provider and wallet
    this.provider = new ethers.JsonRpcProvider(process.env.RPC_URL);
    this.wallet = new ethers.Wallet(process.env.PRIVATE_KEY, this.provider);
    
    // Initialize services
    this.graphql = new GraphQLService();
    this.blockchain = new BlockchainService(this.provider, this.wallet);
    this.swapper = new SwapperService(this.graphql, this.blockchain);
    this.rewards = new RewardsService();
    
    // Config
    this.swapAmount = parseFloat(process.env.SWAP_AMOUNT);
    this.slippage = parseFloat(process.env.SLIPPAGE);
    this.interval = parseInt(process.env.SWAP_INTERVAL || '60000');
    this.checkRewardsInterval = parseInt(process.env.CHECK_REWARDS_INTERVAL || '3600000'); // Default: 1 hour
    this.lastRewardsCheck = 0;
    
    // Stop conditions
    this.targetChest = process.env.TARGET_CHEST || null;
    this.targetPoints = process.env.TARGET_POINTS ? parseInt(process.env.TARGET_POINTS) : null;
    this.targetChestTier = process.env.TARGET_CHEST_TIER ? parseInt(process.env.TARGET_CHEST_TIER) : null;
    this.maxSwaps = process.env.MAX_SWAPS ? parseInt(process.env.MAX_SWAPS) : null;
    this.swapCount = 0;
    this.shouldStop = false;
  }

  async verifyNetwork() {
    const network = await this.provider.getNetwork();
    if (Number(network.chainId) !== BASE_CHAIN_ID) {
      throw new Error(`Wrong network! Expected Base (${BASE_CHAIN_ID}), got ${network.chainId}`);
    }
    console.log(`✅ Connected to Base network`);
  }

  async displayInfo() {
    console.log('\n📊 Bot Configuration:');
    console.log(`Wallet: ${this.wallet.address}`);
    console.log(`Swap Amount: ${this.swapAmount} tokens`);
    console.log(`Slippage: ${this.slippage}%`);
    console.log(`Interval: ${this.interval}ms`);
    
    // Display stop conditions
    if (this.targetChest || this.targetPoints || this.targetChestTier || this.maxSwaps) {
      console.log('\n🎯 Stop Conditions:');
      if (this.targetChest) console.log(`Target Chest: ${this.targetChest}`);
      if (this.targetChestTier) console.log(`Target Chest Tier: ${this.targetChestTier}/3 stars`);
      if (this.targetPoints) console.log(`Target Points: ${this.targetPoints.toLocaleString()}`);
      if (this.maxSwaps) console.log(`Max Swaps: ${this.maxSwaps}`);
    } else {
      console.log('\n♾️  Running infinitely (no stop conditions)');
    }
    
    const balance = await this.provider.getBalance(this.wallet.address);
    console.log(`\nETH Balance: ${ethers.formatEther(balance)} ETH`);
  }

  async executeSwapCycle() {
    // Get quote first
    const quote = await this.swapper.getQuote(this.swapAmount, this.slippage);
    console.log(`\n💱 Quote: ${quote.fromAmount} ${quote.fromToken} → ${quote.toAmount} ${quote.toToken}`);
    console.log(`Price Impact: ${quote.priceImpact}%`);
    
    // Execute swap
    await this.swapper.executeSwap(this.swapAmount, this.slippage);
    
    // Increment swap counter
    this.swapCount++;
    
    // Show progress
    if (this.maxSwaps) {
      console.log(`Progress: ${this.swapCount}/${this.maxSwaps} swaps`);
    }
  }

  async checkRewardsIfNeeded() {
    const now = Date.now();
    if (now - this.lastRewardsCheck >= this.checkRewardsInterval) {
      const activeChests = await this.rewards.checkRewards(this.wallet.address);
      this.lastRewardsCheck = now;
      
      // Check if we reached target with fresh data
      if (activeChests?.items?.[0]?.userProgress) {
        await this.checkStopConditionsWithData(activeChests.items[0].userProgress);
      }
    }
  }
  
  async checkStopConditionsWithData(userProgress) {
    // Check swap count
    if (this.maxSwaps && this.swapCount >= this.maxSwaps) {
      console.log(`\n🎉 Target reached! Completed ${this.swapCount} swaps.`);
      this.shouldStop = true;
      return;
    }
    
    if (!userProgress) return;
    
    const currentLevel = userProgress.currentLevel;
    const currentPoints = userProgress.totalPoints;
    const currentChestTier = userProgress.currentTier;
    const currentChestName = this.rewards.getChestName(currentLevel);
    
    // Check chest target
    if (this.targetChest) {
      const targetLevel = this.getChestLevel(this.targetChest);
      if (targetLevel && currentLevel >= targetLevel) {
        console.log(`\n🎉 Target Chest "${this.targetChest}" reached! Current: ${currentChestName} (Level ${currentLevel})`);
        console.log(`🎯 Final Points: ${currentPoints.toLocaleString()}\n`);
        this.shouldStop = true;
        return;
      }
    }
    
    // Check chest tier target (stars within current chest)
    if (this.targetChestTier && currentChestTier >= this.targetChestTier) {
      console.log(`\n🎉 Target Tier ${this.targetChestTier}/3 ⭐ reached in ${currentChestName}!`);
      this.shouldStop = true;
      return;
    }
    
    // Check points target
    if (this.targetPoints && currentPoints >= this.targetPoints) {
      console.log(`\n🎉 Target Points ${this.targetPoints.toLocaleString()} reached! Current: ${currentPoints.toLocaleString()}`);
      this.shouldStop = true;
      return;
    }
  }
  
  async checkStopConditions() {
    // Check swap count
    if (this.maxSwaps && this.swapCount >= this.maxSwaps) {
      console.log(`\n🎉 Target reached! Completed ${this.swapCount} swaps.`);
      this.shouldStop = true;
      return;
    }
    
    // Check rewards progress
    try {
      const activeChests = await this.rewards.getActiveTreasureChestsData(this.wallet.address);
      
      if (activeChests && activeChests.length > 0) {
        const chest = activeChests[0];
        await this.checkStopConditionsWithData(chest.userProgress);
      }
    } catch (error) {
      // Silently ignore errors when checking rewards
    }
  }

  async start() {
    console.log('🚀 OpenSea Swap Bot Starting...\n');
    
    await this.verifyNetwork();
    await this.displayInfo();
    
    // Check rewards on startup
    await this.rewards.checkRewards(this.wallet.address);
    
    console.log('\n🔄 Starting swap cycles...\n');
    
    while (!this.shouldStop) {
      try {
        // Check rewards periodically
        await this.checkRewardsIfNeeded();
        
        // Check swap count before executing
        if (this.maxSwaps && this.swapCount >= this.maxSwaps) {
          await this.checkStopConditions();
          break;
        }
        
        await this.executeSwapCycle();
        
        console.log(`\n⏳ Waiting ${this.interval / 1000}s until next swap...\n`);
        await this.sleep(this.interval);
        
      } catch (error) {
        console.error(`\n❌ Swap failed: ${error.message.split('\n')[0]}`);
        console.log(`Retrying in ${this.interval / 1000}s...\n`);
        await this.sleep(this.interval);
      }
    }
    
    if (this.shouldStop) {
      console.log('\n🏁 Bot stopped. Target reached!');
      console.log(`Total swaps completed: ${this.swapCount}`);
      console.log('\n✨ Session complete! ✨\n');
      process.exit(0);
    }
  }

  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
  
  getChestLevel(chestName) {
    const chestLevels = {
      'Wood': 1,
      'Iron': 2,
      'Steel': 3,
      'Titanium': 4,
      'Chromium': 5,
      'Cobalt': 6,
      'Amethyst': 7,
      'Topaz': 8,
      'Sapphire': 9,
      'Ruby': 10,
      'Ember': 11,
      'Solar': 12,
      'Diamond': 13
    };
    return chestLevels[chestName] || null;
  }
}

// Start bot
const bot = new SwapBot();
bot.start().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
