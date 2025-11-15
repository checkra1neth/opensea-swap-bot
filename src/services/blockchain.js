import { ethers } from 'ethers';
import { ERC20_ABI } from '../config/constants.js';

export class BlockchainService {
  constructor(provider, wallet) {
    this.provider = provider;
    this.wallet = wallet;
  }

  async getGasParams() {
    const feeData = await this.provider.getFeeData();
    
    // Base uses EIP-1559, but fallback to legacy if needed
    if (feeData.maxFeePerGas && feeData.maxPriorityFeePerGas) {
      return {
        maxFeePerGas: feeData.maxFeePerGas,
        maxPriorityFeePerGas: feeData.maxPriorityFeePerGas,
        gasPrice: feeData.gasPrice
      };
    } else if (feeData.gasPrice) {
      // Legacy transaction
      return {
        gasPrice: feeData.gasPrice,
        maxFeePerGas: null,
        maxPriorityFeePerGas: null
      };
    } else {
      throw new Error('Unable to get gas parameters from network');
    }
  }

  async getTokenBalance(tokenAddress) {
    const contract = new ethers.Contract(tokenAddress, ERC20_ABI, this.provider);
    const balance = await contract.balanceOf(this.wallet.address);
    return balance;
  }

  async checkAndApprove(tokenAddress, spenderAddress, amount) {
    const contract = new ethers.Contract(tokenAddress, ERC20_ABI, this.wallet);
    
    const allowance = await contract.allowance(this.wallet.address, spenderAddress);
    
    if (allowance < amount) {
      console.log(`Approving ${tokenAddress} for spending...`);
      const approveTx = await contract.approve(spenderAddress, ethers.MaxUint256);
      await approveTx.wait();
      console.log(`Approval confirmed: ${approveTx.hash}`);
    }
  }

  async executeSwap(txData, gasParams) {
    // Estimate gas if not provided
    let gasLimit;
    if (txData.gasLimit) {
      gasLimit = txData.gasLimit;
    } else {
      try {
        const estimatedGas = await this.provider.estimateGas({
          to: txData.to,
          data: txData.data,
          value: txData.value || '0x0',
          from: this.wallet.address
        });
        // Add 20% buffer to estimated gas
        gasLimit = (estimatedGas * 120n) / 100n;
      } catch (error) {
        gasLimit = 500000n;
      }
    }

    const tx = {
      to: txData.to,
      data: txData.data,
      value: txData.value || '0x0',
      gasLimit: gasLimit
    };

    // Add gas params based on what's available
    if (gasParams.maxFeePerGas && gasParams.maxPriorityFeePerGas) {
      // EIP-1559 transaction
      tx.maxFeePerGas = gasParams.maxFeePerGas;
      tx.maxPriorityFeePerGas = gasParams.maxPriorityFeePerGas;
    } else if (gasParams.gasPrice) {
      // Legacy transaction
      tx.gasPrice = gasParams.gasPrice;
    }

    const transaction = await this.wallet.sendTransaction(tx);
    const receipt = await transaction.wait();
    
    return receipt;
  }

  formatAmount(amount, decimals) {
    return ethers.parseUnits(amount.toString(), decimals);
  }

  parseAmount(amount, decimals) {
    return ethers.formatUnits(amount, decimals);
  }
}
