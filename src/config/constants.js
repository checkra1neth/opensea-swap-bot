export const BASE_CHAIN_ID = 8453;
export const BASE_CHAIN_IDENTIFIER = 'base';

export const TOKENS = {
  USDT: {
    address: '0xfde4C96c8593536E31F229EA8f37b2ADa2699bb2',
    decimals: 6,
    symbol: 'USDT',
    chain: BASE_CHAIN_IDENTIFIER
  },
  USDC: {
    address: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913',
    decimals: 6,
    symbol: 'USDC',
    chain: BASE_CHAIN_IDENTIFIER
  }
};

export const OPENSEA_API = {
  graphql: 'https://gql.opensea.io/graphql'
};

export const ERC20_ABI = [
  'function approve(address spender, uint256 amount) external returns (bool)',
  'function allowance(address owner, address spender) external view returns (uint256)',
  'function balanceOf(address account) external view returns (uint256)',
  'function decimals() external view returns (uint8)'
];
