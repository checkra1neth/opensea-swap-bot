import { TOKENS } from '../config/constants.js';

export class SwapperService {
  constructor(graphqlService, blockchainService) {
    this.graphql = graphqlService;
    this.blockchain = blockchainService;
    this.currentDirection = 'USDT_TO_USDC'; // USDT_TO_USDC or USDC_TO_USDT
  }

  async executeSwap(amount, slippage) {
    const { fromToken, toToken } = this.getSwapPair();
    
    console.log(`\n🔄 Swapping ${amount} ${fromToken.symbol} → ${toToken.symbol}`);
    console.log(`Slippage: ${slippage}%`);

    // Format amount for balance check (in base units)
    const formattedAmount = this.blockchain.formatAmount(amount, fromToken.decimals);
    
    // Check balance
    const balance = await this.blockchain.getTokenBalance(fromToken.address);
    if (balance < formattedAmount) {
      throw new Error(`Insufficient ${fromToken.symbol} balance`);
    }

    // Get swap quote and transaction data
    // IMPORTANT: OpenSea API expects amount in human-readable units (e.g., "100"), NOT base units
    const swapData = await this.graphql.getSwapQuote(
      fromToken,
      toToken,
      amount.toString(), // Pass amount as-is, API will convert to base units
      slippage,
      this.blockchain.wallet.address
    );

    // Check for liquidity errors
    if (swapData.quote?.swapRoutes?.[0]?.__typename === 'SwapRouteInsufficientLiquidityError') {
      throw new Error(`Insufficient liquidity for ${amount} ${fromToken.symbol}`);
    }

    if (!swapData.swapActions || !swapData.swapActions.actions || swapData.swapActions.actions.length === 0) {
      throw new Error('No swap actions returned from API');
    }

    if (swapData.swapActions.errors && swapData.swapActions.errors.length > 0) {
      throw new Error(`Swap errors: ${JSON.stringify(swapData.swapActions.errors)}`);
    }

    // Get transaction data from first action
    const swapAction = swapData.swapActions.actions.find(a => a.__typename === 'SwapAssetsAction');
    
    if (!swapAction || !swapAction.transactionSubmissionData) {
      throw new Error('No transaction data in swap action');
    }

    const txData = swapAction.transactionSubmissionData;

    // Check and approve token
    await this.blockchain.checkAndApprove(
      fromToken.address,
      txData.to,
      formattedAmount
    );

    // Get current gas params from network
    const gasParams = await this.blockchain.getGasParams();

    // Execute swap
    const receipt = await this.blockchain.executeSwap(txData, gasParams);
    
    console.log(`✅ Swap completed! TX: ${receipt.hash.substring(0, 10)}...`);

    // Toggle direction for next swap
    this.toggleDirection();

    return receipt;
  }

  getSwapPair() {
    if (this.currentDirection === 'USDT_TO_USDC') {
      return {
        fromToken: TOKENS.USDT,
        toToken: TOKENS.USDC
      };
    } else {
      return {
        fromToken: TOKENS.USDC,
        toToken: TOKENS.USDT
      };
    }
  }

  toggleDirection() {
    this.currentDirection = this.currentDirection === 'USDT_TO_USDC' 
      ? 'USDC_TO_USDT' 
      : 'USDT_TO_USDC';
  }

  async getQuote(amount, slippage) {
    const { fromToken, toToken } = this.getSwapPair();
    
    // IMPORTANT: OpenSea API expects amount in human-readable units (e.g., "100"), NOT base units
    const swapData = await this.graphql.getSwapQuote(
      fromToken,
      toToken,
      amount.toString(), // Pass amount as-is, API will convert to base units
      slippage,
      this.blockchain.wallet.address
    );

    if (!swapData.quote || !swapData.quote.swapRoutes || swapData.quote.swapRoutes.length === 0) {
      throw new Error('No swap routes available');
    }

    const route = swapData.quote.swapRoutes[0];
    
    // Check for liquidity errors
    if (route.__typename === 'SwapRouteInsufficientLiquidityError') {
      throw new Error('Insufficient liquidity for this swap. Try decreasing amount or increasing slippage.');
    }

    return {
      fromAmount: amount,
      toAmount: this.blockchain.parseAmount(route.toQuantity, toToken.decimals),
      priceImpact: route.swapImpact?.percent || '0',
      fromToken: fromToken.symbol,
      toToken: toToken.symbol,
      provider: route.swapProvider
    };
  }
}
