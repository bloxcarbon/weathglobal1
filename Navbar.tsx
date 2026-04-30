/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type RankingType = 'market_cap' | 'earnings' | 'revenue' | 'employees' | 'pe_ratio' | 'dividend_yield' | 'market_cap_gain';

export interface Asset {
  rank: number;
  name: string;
  symbol: string;
  marketCap: number; // in USD
  price: number;
  change24h: number; // percentage
  change1h?: number;
  change7d?: number;
  volume24h?: number;
  circulatingSupply?: number;
  sparklineUrl?: string;
  country: string;
  countryCode?: string; // ISO 2-letter code
  category: 'Company' | 'Crypto' | 'Commodity';
  sparklineData: number[];
  logoUrl?: string;
  description?: string;
  history?: { year: number; value: number; change?: string }[];
  slug?: string;
  stats?: Record<string, string>;
  // CMC specific metrics
  earnings?: number;
  revenue?: number;
  employees?: number;
  peRatio?: number;
  dividendYield?: number;
  marketCapGain?: number;
  rankingValue?: number; // The value of the current ranking metric
}

export interface Billionaire {
  id?: string;
  rank: number;
  name: string;
  netWorth: number; // in USD
  change24h: number; // in USD
  source: string;
  country: string;
  countryCode?: string;
  industry: string;
  imageUrl?: string;
  description?: string;
  history?: { year: number; value: number }[];
  bios?: string[];
  about?: string[];
  changePercentage: number;
}

export interface Country {
  rank: number;
  name: string;
  countryCode: string; // ISO 2-letter code
  gdp: number; // in USD
  gdpCapita: number; // in USD
  population: number;
  continent: string;
  description?: string;
  history?: { year: number; value: number }[];
}

export type Category = 'All' | 'Companies' | 'Crypto' | 'Commodities' | 'Billionaires' | 'Countries' | 'Population';

export interface IntelligenceBrief {
  id: string;
  title: string;
  summary: string;
  category: string;
  timestamp: string;
  urgency: 'High' | 'Medium' | 'Low';
  favoritesCount?: number;
}
