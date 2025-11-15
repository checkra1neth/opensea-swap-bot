import axios from 'axios';
import { OPENSEA_API } from '../config/constants.js';

export class GraphQLService {
  constructor() {
    this.endpoint = OPENSEA_API.graphql;
  }

  async getSwapQuote(fromAsset, toAsset, fromAmount, slippageTolerance, walletAddress) {
    const query = `
      query useSwapQuote($fromAssets: [AssetQuantityInput!]!, $toAssets: [AssetQuantityInput!]!, $address: Address!, $slippageTolerance: Float, $recipient: Address) {
        tokenSwap(
          fromAssets: $fromAssets
          toAssets: $toAssets
          address: $address
          slippageTolerance: $slippageTolerance
          recipient: $recipient
        ) {
          quote {
            slippageTolerance
            swapRoutes {
              __typename
              ... on SwapRoute {
                swapProvider
                toQuantity
                fromQuantity
                toAsset {
                  __typename
                  ... on Currency {
                    contractAddress
                    symbol
                    decimals
                    __typename
                  }
                }
                fromAsset {
                  ... on Currency {
                    contractAddress
                    symbol
                    decimals
                    __typename
                  }
                  __typename
                }
                pricePerFromAsset {
                  usd
                  __typename
                }
                pricePerToAsset {
                  usd
                  __typename
                }
                swapImpact {
                  percent
                  usd
                  __typename
                }
                costs {
                  costType
                  cost {
                    usd
                    token {
                      unit
                      symbol
                      __typename
                    }
                    __typename
                  }
                  __typename
                }
                estimatedDurationMs
                __typename
              }
            }
            __typename
          }
          swapActions {
            errors {
              __typename
            }
            actions {
              __typename
              ... on SwapAssetsAction {
                transactionSubmissionData {
                  chain {
                    networkId
                    identifier
                    __typename
                  }
                  to
                  data
                  value
                  __typename
                }
                __typename
              }
            }
            __typename
          }
          __typename
        }
      }
    `;

    const requestData = {
      operationName: 'useSwapQuote',
      query,
      variables: {
        fromAssets: [{
          asset: {
            contractAddress: fromAsset.address,
            chain: fromAsset.chain
          },
          quantity: fromAmount
        }],
        toAssets: [{
          asset: {
            contractAddress: toAsset.address,
            chain: toAsset.chain
          }
        }],
        address: walletAddress,
        slippageTolerance: slippageTolerance,
        recipient: walletAddress
      }
    };

    try {
      const response = await axios.post(
        this.endpoint,
        requestData,
        {
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/graphql-response+json, application/graphql+json, application/json',
            'x-app-id': 'os2-web'
          }
        }
      );

      if (response.data.errors) {
        throw new Error(`GraphQL errors: ${JSON.stringify(response.data.errors)}`);
      }

      return response.data.data.tokenSwap;
    } catch (error) {
      throw new Error(`Failed to get swap quote: ${error.message}`);
    }
  }
}
