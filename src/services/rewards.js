import axios from 'axios';
import { OPENSEA_API } from '../config/constants.js';

export class RewardsService {
  constructor() {
    this.endpoint = OPENSEA_API.graphql;
  }

  async getOpenableTreasureChests(walletAddress) {
    const query = `
      query useOpenableTreasureChestsQuery {
        openableTreasureChests {
          items {
            id
            isOpenable
            name
            userRewards {
              id
              claimedAt
              __typename
            }
            userTokenRewards {
              id
              claimedAt
              address
              airdrop
              balance {
                usdValue
                quantity
                currency {
                  name
                  symbol
                  imageUrl
                  contractAddress
                  decimals
                  chain {
                    identifier
                    name
                    __typename
                  }
                  __typename
                }
                __typename
              }
              __typename
            }
            userProgress {
              totalPoints
              hasExceededLevelCap
              currentLevel
              currentTier
              progressPercent
              __typename
            }
            userTreasures {
              name
              description
              imageUrl
              __typename
            }
            __typename
          }
          __typename
        }
        mostRecentlyEndedTreasureChest {
          id
          isOpenable
          name
          userProgress {
            totalPoints
            currentLevel
            currentTier
            progressPercent
            __typename
          }
          __typename
        }
      }
    `;

    try {
      const response = await axios.post(
        this.endpoint,
        {
          operationName: 'useOpenableTreasureChestsQuery',
          query,
          variables: {}
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/graphql-response+json, application/graphql+json, application/json',
            'x-app-id': 'os2-web'
          }
        }
      );

      return response.data.data;
    } catch (error) {
      console.error('Failed to get treasure chests:', error.message);
      return null;
    }
  }

  async getActiveTreasureChests(walletAddress = null) {
    const query = `
      query useActiveTreasureChestsQuery {
        activeTreasureChests {
          items {
            id
            endDate
            name
            chestLevels {
              level
              pointsRequired
              __typename
            }
            userProgress {
              totalPoints
              hasExceededLevelCap
              currentLevel
              currentTier
              progressPercent
              __typename
            }
            isOpenable
            __typename
          }
          __typename
        }
      }
    `;

    try {
      const headers = {
        'Content-Type': 'application/json',
        'Accept': 'application/graphql-response+json, application/graphql+json, application/json',
        'x-app-id': 'os2-web',
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
        'Referer': 'https://opensea.io/rewards',
        'Origin': 'https://opensea.io'
      };
      
      // Add cookie if available
      if (process.env.OPENSEA_COOKIE) {
        headers['Cookie'] = process.env.OPENSEA_COOKIE;
      }
      
      const response = await axios.post(
        this.endpoint,
        {
          operationName: 'useActiveTreasureChestsQuery',
          query,
          variables: {}
        },
        { headers }
      );

      return response.data.data.activeTreasureChests;
    } catch (error) {
      console.error('Failed to get active treasure chests:', error.message);
      return null;
    }
  }

  async getUserProgress(treasureChestId, walletAddress) {
    const query = `
      query UseUserProgressQuery($treasureChestId: String!, $address: Address!) {
        userProgress(address: $address, treasureChestId: $treasureChestId) {
          totalPoints
          hasExceededLevelCap
          currentLevel
          currentTier
          tierDisplayName
          progressPercent
          __typename
        }
      }
    `;

    try {
      const response = await axios.post(
        this.endpoint,
        {
          operationName: 'UseUserProgressQuery',
          query,
          variables: {
            treasureChestId,
            address: walletAddress,
            _authKey: `authenticated:${walletAddress}`
          }
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/graphql-response+json, application/graphql+json, application/json',
            'x-app-id': 'os2-web'
          }
        }
      );

      return response.data.data.userProgress;
    } catch (error) {
      console.error('Failed to get user progress:', error.message);
      return null;
    }
  }

  displayTreasureChestInfo(chestData) {
    if (!chestData) {
      console.log('\n📦 No treasure chest data available');
      return;
    }

    console.log('\n🎁 ═══════════════════════════════════════════════');
    console.log('   OPENSEA REWARDS - TREASURE CHESTS');
    console.log('═══════════════════════════════════════════════\n');

    // Openable chests
    if (chestData.openableTreasureChests?.items?.length > 0) {
      chestData.openableTreasureChests.items.forEach(chest => {
        console.log(`📦 ${chest.name}`);
        console.log(`   Status: ${chest.isOpenable ? '🟢 OPENABLE' : '🔒 Locked'}`);
        
        if (chest.userProgress) {
          const progress = chest.userProgress;
          console.log(`   Level: ${progress.currentLevel} (Tier ${progress.currentTier})`);
          console.log(`   Points: ${progress.totalPoints.toLocaleString()}`);
          console.log(`   Progress: ${progress.progressPercent.toFixed(2)}%`);
        }

        // Token rewards
        if (chest.userTokenRewards?.length > 0) {
          console.log(`   \n   💰 Token Rewards:`);
          chest.userTokenRewards.forEach(reward => {
            const claimed = reward.claimedAt ? '✅ CLAIMED' : '⏳ PENDING';
            console.log(`      ${claimed} - ${reward.balance.quantity} ${reward.balance.currency.symbol} ($${parseFloat(reward.balance.usdValue).toFixed(2)})`);
          });
        }

        // NFT rewards
        if (chest.userRewards?.length > 0) {
          console.log(`   \n   🖼️  NFT Rewards: ${chest.userRewards.length} items`);
        }

        // Treasures (badges)
        if (chest.userTreasures?.length > 0) {
          console.log(`   \n   🏆 Treasures/Badges:`);
          chest.userTreasures.forEach(treasure => {
            console.log(`      ${treasure.name}`);
          });
        }

        console.log('');
      });
    }

    // Most recently ended chest
    if (chestData.mostRecentlyEndedTreasureChest) {
      const chest = chestData.mostRecentlyEndedTreasureChest;
      console.log(`📦 ${chest.name} (ENDED)`);
      if (chest.userProgress) {
        console.log(`   Final Level: ${chest.userProgress.currentLevel}`);
        console.log(`   Final Points: ${chest.userProgress.totalPoints.toLocaleString()}`);
      }
      console.log('');
    }

    console.log('═══════════════════════════════════════════════\n');
  }

  displayCurrentProgress(activeChests) {
    if (!activeChests?.items?.length) {
      console.log('📦 No active treasure chests\n');
      return;
    }

    const chest = activeChests.items[0];
    
    if (!chest.userProgress) {
      console.log('⚠️  No progress data available');
      console.log('💡 Add OPENSEA_COOKIE to .env to see real progress\n');
      console.log('Current: Running without authentication');
      console.log('Target: 🟡 Topaz Chest (Level 8)\n');
      return;
    }

    const progress = chest.userProgress;
    const currentChestName = this.getChestName(progress.currentLevel);
    const currentChestEmoji = this.getChestEmoji(currentChestName);
    
    // Target Topaz = Level 8
    const topazLevel = 8;
    const topazPoints = 7665000;
    const pointsToTopaz = topazPoints - progress.totalPoints;
    const percentToTopaz = (progress.totalPoints / topazPoints * 100).toFixed(2);
    
    console.log('═══════════════════════════════════════════════');
    console.log(`  ${currentChestEmoji} CURRENT PROGRESS`);
    console.log('═══════════════════════════════════════════════\n');
    
    console.log(`📦 Chest: ${currentChestName} (Level ${progress.currentLevel})`);
    console.log(`⭐ Stars: ${progress.currentTier}/3`);
    console.log(`🎯 Points: ${progress.totalPoints.toLocaleString()}`);
    console.log(`📅 Season Ends: ${new Date(chest.endDate).toLocaleString()}\n`);
    
    console.log('═══════════════════════════════════════════════');
    console.log('  🟡 PROGRESS TO TOPAZ');
    console.log('═══════════════════════════════════════════════\n');
    
    if (progress.currentLevel >= topazLevel) {
      console.log('🎉 TOPAZ REACHED! You are at or beyond Topaz!\n');
    } else {
      console.log(`🎯 Target: Topaz Chest (Level ${topazLevel})`);
      console.log(`📊 Need: ${topazPoints.toLocaleString()} points`);
      console.log(`✅ Have: ${progress.totalPoints.toLocaleString()} points`);
      console.log(`⏳ Remaining: ${pointsToTopaz.toLocaleString()} points`);
      console.log(`📈 Progress: ${percentToTopaz}%\n`);
      
      // Show intermediate chests if any
      if (progress.currentLevel < topazLevel - 1) {
        const nextLevel = progress.currentLevel + 1;
        const nextChestName = this.getChestName(nextLevel);
        const nextChestEmoji = this.getChestEmoji(nextChestName);
        console.log(`➡️  Next: ${nextChestEmoji} ${nextChestName} (Level ${nextLevel})\n`);
      }
    }
    
    console.log('═══════════════════════════════════════════════\n');
  }
  
  getChestName(level) {
    const chestNames = {
      1: 'Wood',
      2: 'Iron',
      3: 'Steel',
      4: 'Titanium',
      5: 'Chromium',
      6: 'Cobalt',
      7: 'Amethyst',
      8: 'Topaz',
      9: 'Sapphire',
      10: 'Ruby',
      11: 'Ember',
      12: 'Solar',
      13: 'Diamond'
    };
    return chestNames[level] || `Level ${level}`;
  }
  
  getChestEmoji(chestName) {
    const chestEmojis = {
      'Wood': '🪵',
      'Iron': '⚙️',
      'Steel': '🔩',
      'Titanium': '🔘',
      'Chromium': '⚪',
      'Cobalt': '🔷',
      'Amethyst': '💜',
      'Topaz': '🟡',
      'Sapphire': '💙',
      'Ruby': '🔴',
      'Ember': '🔥',
      'Solar': '☀️',
      'Diamond': '💎'
    };
    return chestEmojis[chestName] || '📦';
  }

  async checkRewards(walletAddress) {
    console.log('\n🎁 Checking OpenSea Rewards...\n');

    // Get only active chests
    const activeChests = await this.getActiveTreasureChests(walletAddress);

    // Display current progress
    this.displayCurrentProgress(activeChests);

    return activeChests;
  }
  
  // Method to get active chests data without display (for stop conditions check)
  async getActiveTreasureChestsData(walletAddress) {
    const data = await this.getActiveTreasureChests(walletAddress);
    return data?.activeTreasureChests?.items || [];
  }
}
