import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import axios from "axios";
import * as cheerio from "cheerio";
import dotenv from "dotenv";
import crypto from "crypto";

dotenv.config();

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception thrown:', err);
});

async function startServer() {
  const app = express();
  const PORT = 3000;

  // In-memory store for favorites ( communal for current session )
  const reportFavorites = new Map<string, number>();

  app.use(express.json());

  // Health check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", time: new Date().toISOString(), env: process.env.NODE_ENV || 'development' });
  });

  // API to fetch Forbes Real-Time Billionaires
  app.get("/api/billionaires", async (req, res) => {
    console.log("Billionaires API requested");
    try {
      // Use Forbes internal API for more reliable data
      const response = await axios.get("https://www.forbes.com/forbesapi/person/rtb/0/-1/true", {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        }
      });

      if (response.data && response.data.personList && response.data.personList.personsLists) {
        const persons = response.data.personList.personsLists;
        console.log(`Successfully fetched ${persons.length} billionaires from Forbes API`);
        const billionaires = persons.map((p: any) => ({
          rank: p.rank,
          name: p.personName,
          // finalWorth is in millions in the API
          netWorthValue: p.finalWorth * 1000000, 
          netWorth: `$${(p.finalWorth / 1000).toFixed(1)} B`,
          age: p.age,
          source: p.source,
          country: p.countryOfCitizenship,
          industry: p.industries ? p.industries[0] : "Various",
          photo: p.squareImage ? `https:${p.squareImage}` : `https://i.pravatar.cc/150?u=${p.personName}`,
          bios: p.bios || [],
          about: p.abouts || [],
          worthChange: p.worthChange || 0,
          worthChangePercentage: p.worthChange ? (p.worthChange / p.finalWorth) * 100 : 0
        }));
        
        // Explicitly sort by rank 1..N
        billionaires.sort((a: any, b: any) => a.rank - b.rank);
        
        return res.json(billionaires);
      }

      // Fallback to scraping if API fails or structure differs
      const htmlResponse = await axios.get("https://www.forbes.com/real-time-billionaires/", {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        }
      });
      const $ = cheerio.load(htmlResponse.data);
      const scrapedBillionaires: any[] = [];

      $('tr.Table_tableRow__lF_U0, tr[role="row"], .table-row').each((i, el) => {
        const rank = $(el).find('td.rank, .rank, td:nth-child(1)').text().trim();
        const name = $(el).find('td.name, .personName, td:nth-child(2)').text().trim();
        const netWorth = $(el).find('td.netWorth, .netWorth, td:nth-child(3)').text().trim();
        const age = $(el).find('td.age, .age, td:nth-child(4)').text().trim();
        const source = $(el).find('td.source, .source, td:nth-child(5)').text().trim();
        const country = $(el).find('td.country, .country, td:nth-child(6)').text().trim();

        if (name) {
          scrapedBillionaires.push({
            rank: parseInt(rank) || i + 1,
            name,
            netWorth,
            age,
            source,
            country: country || "Unknown"
          });
        }
      });

      res.json(scrapedBillionaires);
    } catch (error) {
      console.error("Error fetching Forbes data:", error);
      res.status(500).json({ error: "Failed to fetch billionaire data" });
    }
  });

  // Helper to parse market cap strings (e.g., "$3.02 T" -> 3020000000000)
    const parseMarketValue = (valStr: string): number => {
      if (!valStr) return 0;
      // Preserve negative sign
      const isNegative = valStr.includes('-') && valStr.indexOf('-') < valStr.search(/[0-9]/);
      // Clean everything except numbers, dots, and common multiplier suffixes
      const cleanedText = valStr.replace(/[^0-9.TBMK]/gi, '');
      const numMatch = cleanedText.match(/[0-9.]+/);
      if (!numMatch) return 0;
      
      const value = parseFloat(numMatch[0]);
      if (isNaN(value)) return 0;
      
      const upperStr = valStr.toUpperCase();
      let multiplier = 1;
      if (upperStr.includes('T') || upperStr.includes('TRILLION')) multiplier = 1e12;
      else if (upperStr.includes('B') || upperStr.includes('BILLION')) multiplier = 1e9;
      else if (upperStr.includes('M') || upperStr.includes('MILLION')) multiplier = 1e6;
      else if (upperStr.includes('K') || upperStr.includes('THOUSAND')) multiplier = 1e3;
      
      return isNegative ? -value * multiplier : value * multiplier;
    };

  // In-memory cache for asset data
  const assetCache = new Map<string, { data: any[], timestamp: number }>();
  const CACHE_DURATION = 30 * 60 * 1000; // 30 minutes

  // API to fetch Company Data from CompaniesMarketCap
  app.get("/api/assets", async (req, res) => {
    const rankingType = (req.query.rankingType as string) || 'market_cap';
    console.log(`Assets API requested: ${rankingType}`);

    // Check cache
    const cached = assetCache.get(rankingType);
    if (cached && (Date.now() - cached.timestamp < CACHE_DURATION)) {
      console.log(`Returning cached results for ${rankingType}`);
      return res.json(cached.data);
    }

    const rankingUrls: Record<string, string> = {
      'market_cap': 'https://companiesmarketcap.com/',
      'earnings': 'https://companiesmarketcap.com/earnings/largest-companies-by-earnings/',
      'revenue': 'https://companiesmarketcap.com/revenue/largest-companies-by-revenue/',
      'employees': 'https://companiesmarketcap.com/largest-companies-by-number-of-employees/',
      'pe_ratio': 'https://companiesmarketcap.com/pe-ratio/companies-with-the-lowest-pe-ratio/',
      'dividend_yield': 'https://companiesmarketcap.com/dividend-yield/highest-dividend-yielding-companies/',
      'market_cap_gain': 'https://companiesmarketcap.com/marketcap-gain/largest-companies-by-marketcap-gain/',
    };

    const targetUrl = rankingUrls[rankingType] || rankingUrls.market_cap;

    try {
      console.log(`Fetching CMC data from: ${targetUrl}`);
      const response = await axios.get(targetUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
        },
        timeout: 15000
      });

      if (!response.data || response.data.length < 1000) {
        throw new Error(`Invalid response length from ${targetUrl}`);
      }

      const $ = cheerio.load(response.data);
      const assets: any[] = [];

      $('table.default-table tbody tr').each((i, el) => {
        if (assets.length >= 100) return;

        const rank = $(el).find('td.rank-td').text().trim();
        const nameContainer = $(el).find('td.name-td');
        const name = nameContainer.find('.company-name').text().trim();
        const symbol = nameContainer.find('.company-code').text().trim();
        const detailHref = nameContainer.find('a').attr('href');
        
        // Accurate path extraction
        const detailPath = nameContainer.find('a').attr('href');
        let slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        if (detailPath) {
           const parts = detailPath.split('/').filter(Boolean);
           if (parts.length > 0) slug = parts[0];
        }
        
        // Precise column extraction
        const tds = $(el).find('td');
        
        // Find Market Cap value (usually follows name-td)
        let marketCapText = "";
        let marketCapValue = 0;
        
        // Strategy: iterate tds to find ones with symbols
        let price = "";
        let change = "0.00%";
        
        tds.each((idx, cell) => {
          const text = $(cell).text().trim();
          
          // Market Cap: contains $ and (T, B, or M)
          if (text.includes('$') && (text.includes('T') || text.includes('B') || text.includes('M'))) {
            if (!marketCapText) { 
              marketCapText = text;
              marketCapValue = parseMarketValue(text);
            }
          } 
          // Price: contains $ but not T/B/M (unless it's a very large price, rare for stocks)
          else if (text.includes('$')) {
            price = text;
          }
          // Today Change: contains %
          // Some pages have multiple % columns. We want "Today".
          // Usually, CMC has "Today" change in td with percentage-td or specific colors
          if (text.includes('%')) {
             // If we already have a percentage-td class, trust it
             if ($(cell).hasClass('percentage-td')) {
                change = text;
             } else if (!change || change === "0.00%") {
                change = text;
             }
          }
        });

        // Refine ranking value for specific pages
        let rankingValue = marketCapValue;
        if (rankingType !== 'market_cap') {
          // The ranking metric is usually the first td-right
          const rankingMetricCell = $(el).find('td.td-right').first();
          const rankingMetricText = rankingMetricCell.text().trim();
          
          if (rankingType === 'pe_ratio') {
            rankingValue = parseFloat(rankingMetricText) || 0;
          } else if (rankingType === 'dividend_yield') {
            rankingValue = parseFloat(rankingMetricText.replace('%', '')) || 0;
          } else if (rankingType === 'employees') {
            rankingValue = parseInt(rankingMetricText.replace(/,/g, '')) || 0;
          } else {
            rankingValue = parseMarketValue(rankingMetricText);
          }
        }
        
        const logoUrl = $(el).find('img.company-logo').attr('src');
        const sparklineUrl = $(el).find('.sparkline-td img, .sparkline img, td img.sparkline').attr('src');
        const country = $(el).find('.responsive-hidden').last().text().trim();
        
        const countryToCode: Record<string, string> = {
          'USA': 'us', 'United States': 'us', 'China': 'cn', 'France': 'fr', 
          'Germany': 'de', 'UK': 'gb', 'United Kingdom': 'gb', 'Japan': 'jp', 
          'South Korea': 'kr', 'Netherlands': 'nl', 'Taiwan': 'tw', 'India': 'in',
          'Switzerland': 'ch', 'Ireland': 'ie', 'Denmark': 'dk', 'Australia': 'au',
          'Canada': 'ca', 'Saudi Arabia': 'sa', 'Brazil': 'br', 'Italy': 'it', 
          'Spain': 'es', 'Russia': 'ru', 'Mexico': 'mx', 'Sweden': 'se', 
          'Norway': 'no', 'Singapore': 'sg', 'Belgium': 'be', 'Israel': 'il',
          'UAE': 'ae', 'Finland': 'fi', 'Luxembourg': 'lu', 'Bermuda': 'bm'
        };
        const countryCode = countryToCode[country] || 'us';

        if (name) {
          const finalChange = parseFloat(change.replace(/[^-0-9.]/g, '')) || 0;
          assets.push({
            rank: parseInt(rank) || i + 1,
            name,
            symbol,
            marketCap: marketCapValue,
            price: parseFloat(price.replace(/[^0-9.]/g, '')) || 0,
            change24h: finalChange,
            logoUrl: logoUrl ? (logoUrl.startsWith('http') ? logoUrl : `https://companiesmarketcap.com${logoUrl}`) : null,
            category: 'Company',
            country: country || 'USA',
            countryCode: countryCode, 
            slug: slug,
            detailPath: detailPath || `/${slug}/`,
            rankingValue: rankingValue,
            sparklineUrl: sparklineUrl ? (sparklineUrl.startsWith('http') ? sparklineUrl : `https://companiesmarketcap.com${sparklineUrl}`) : null,
            // Populate specific fields if we have them
            earnings: rankingType === 'earnings' ? rankingValue : undefined,
            revenue: rankingType === 'revenue' ? rankingValue : undefined,
            employees: rankingType === 'employees' ? rankingValue : undefined,
            peRatio: rankingType === 'pe_ratio' ? rankingValue : undefined,
            dividendYield: rankingType === 'dividend_yield' ? rankingValue : undefined,
            marketCapGain: rankingType === 'market_cap_gain' ? rankingValue : undefined,
          });
        }
      });

      console.log(`Successfully scraped ${assets.length} assets for ${rankingType}`);
      
      // Save to cache
      assetCache.set(rankingType, { data: assets, timestamp: Date.now() });
      
      res.json(assets);
    } catch (error) {
      console.error(`Error fetching for ${rankingType}:`, error);
      res.status(500).json({ error: "Failed to fetch asset data from globalwealth stream" });
    }
  });

  // API to fetch Crypto Data from CoinMarketCap's Data API (More accurate and faster)
  app.get("/api/crypto", async (req, res) => {
    console.log("Crypto API requested");
    try {
      // Fetch 500 cryptos
      const response = await axios.get("https://api.coinmarketcap.com/data-api/v3/cryptocurrency/listing?start=1&limit=500&sortBy=market_cap&sortType=desc&convert=USD&cryptoType=all&tagType=all&audited=false&aux=ath,atl,high24h,low24h,num_market_pairs,cmc_rank,date_added,max_supply,circulating_supply,total_supply,volume_7d,volume_30d,self_reported_circulating_supply,self_reported_market_cap", {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
          'Accept': 'application/json',
          'Cache-Control': 'no-cache'
        },
        timeout: 8000
      });

      if (!response.data || !response.data.data || !response.data.data.cryptoCurrencyList) {
        throw new Error("Invalid response from CMC API");
      }

      const cryptos = response.data.data.cryptoCurrencyList.map((coin: any) => {
        const quote = coin.quotes && coin.quotes[0] ? coin.quotes[0] : {};
        const timestamp = Math.floor(Date.now() / 60000); // 1-minute granularity for sparkline
        return {
          rank: coin.cmcRank,
          name: coin.name,
          symbol: coin.symbol,
          marketCap: quote.marketCap || 0,
          price: quote.price || 0,
          change1h: quote.percentChange1h || 0,
          change24h: quote.percentChange24h || 0,
          change7d: quote.percentChange7d || 0,
          volume24h: quote.volume24h || 0,
          circulatingSupply: coin.circulatingSupply || 0,
          logoUrl: `https://s2.coinmarketcap.com/static/img/coins/64x64/${coin.id}.png`,
          sparklineUrl: `https://s3.coinmarketcap.com/generated/sparklines/web/7d/usd/${coin.id}.png?v=${timestamp}`,
          category: 'Crypto',
          slug: coin.slug,
          lastUpdated: quote.lastUpdated || new Date().toISOString()
        };
      });

      console.log(`Successfully fetched ${cryptos.length} cryptos from CMC API`);
      res.json(cryptos);
    } catch (error) {
      console.error("Error fetching CoinMarketCap API data:", error);
      res.status(500).json({ error: "Failed to fetch crypto data" });
    }
  });

  // In-memory cache for asset details
  const detailCache = new Map<string, { data: any, timestamp: number }>();

  // API to fetch detail and history for a specific company or crypto
  app.get("/api/asset-detail/:slug", async (req, res) => {
    try {
      const slug = req.params.slug;
      const isCrypto = req.query.type === 'crypto';
      
      // Check cache
      const cached = detailCache.get(slug);
      if (cached && (Date.now() - cached.timestamp < CACHE_DURATION)) {
        console.log(`Returning cached detail for ${slug}`);
        return res.json(cached.data);
      }

      console.log(`Fetching detail for ${slug} (type: ${isCrypto ? 'crypto' : 'asset'})`);

      if (isCrypto) {
        // Crypto logic remains similar but could be enhanced if CMC crypto pages are needed
        return res.json({
          history: [], 
          description: "Cryptocurrency asset data tracked 24/7 via CoinMarketCap.",
          revenue: 0,
          earnings: 0,
          stats: {}
        });
      }

      // 1. Resolve the correct URL - Try primary slug, fallback to marketcap subpath
      const browserHeaders = {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
        'Cache-Control': 'no-cache',
        'Pragma': 'no-cache',
      };

      let response;
      const urlsToTry = [
        `https://companiesmarketcap.com/${slug}/`,
        `https://companiesmarketcap.com/${slug}/marketcap/`,
        `https://companiesmarketcap.com/marketcap/${slug}/`
      ];

      // If the request includes a direct path preference, try that first
      const detailPath = req.query.path as string;
      if (detailPath && detailPath.startsWith('/')) {
        urlsToTry.unshift(`https://companiesmarketcap.com${detailPath}`);
      }

      for (const url of urlsToTry) {
        try {
          response = await axios.get(url, {
            headers: browserHeaders,
            timeout: 10000,
            validateStatus: (status) => status < 400 // Only proceed if not 4xx
          });
          if (response.data) break;
        } catch (e) {
          console.log(`Attempt failed for ${url}: ${e instanceof Error ? e.message : 'Unknown error'}`);
        }
      }

      if (!response || !response.data) {
        // Final fallback: try to find by searching or just return error
        console.error(`All URL attempts failed for slug: ${slug}`);
        return res.status(404).json({ error: "Company profile not found on CompaniesMarketCap" });
      }

      const $ = cheerio.load(response.data);
      const history: any[] = [];

      // 1. Scrape Key Stats from the sidebar/top cards
      const stats: any = {};
      $('.stats-box, .stat-box').each((i, el) => {
        const label = $(el).find('.stat-label, .stats-label').text().trim();
        const value = $(el).find('.stat-value, .stats-value').text().trim();
        if (label && value) stats[label] = value;
      });

      // Also look for values in the specific "line" elements CMC uses
      $('.line').each((i, el) => {
        const label = $(el).find('.left-side').text().trim();
        const value = $(el).find('.right-side').text().trim();
        if (label && value) stats[label] = value;
      });

      // Scrape for CEO, Founders, Headquarters, Employees from various possible container classes
      $('.company-info-table tr, .company-stats-table tr, .info-table tr, .layout-table tr, .company-info-container tr').each((i, el) => {
        const rowText = $(el).text().toLowerCase();
        const labelCell = $(el).find('th, td:first-child');
        const valueCell = $(el).find('td:last-child, td:nth-child(2)');
        
        let label = labelCell.text().trim().replace(/:$/, '');
        let value = valueCell.text().trim();
        
        if (label && value) stats[label] = value;
      });

      // Try searching for specific cards if table not found
      if (!stats['CEO']) {
         $('.info-box, .stat-card').each((i, el) => {
            const l = $(el).find('.label, .text-muted').text().trim();
            const v = $(el).find('.value, .font-bold').text().trim();
            if (l && v) stats[l] = v;
         });
      }

      // Scrape for specific label patterns in any div/span if not found
      if (!stats['CEO']) {
        $('.company-info div, .company-info span').each((i, el) => {
          const text = $(el).text();
          if (text.includes('CEO:')) {
            stats['CEO'] = text.split('CEO:')[1].trim();
          }
        });
      }

      // 2. Scrape Bio
      let description = $('.company-description').text().trim();
      if (!description) {
        description = $('.company-info p').first().text().trim();
      }
      if (!description) {
        // Fallback to searching for specific text blocks
        $('div').each((i, el) => {
          const text = $(el).text().trim();
          if (text.startsWith(slug.toUpperCase()) && text.length > 100 && text.length < 1000) {
            description = text;
            return false;
          }
        });
      }

      // 3. Scrape History Table
      // Often at /marketcap/ subpage, let's try to find it on main page or fetch subpage
      let historyHtml = response.data;
      const hasHistorySign = response.data.includes('market-cap-table') || response.data.includes('Historical market cap') || response.data.includes('table-history');
      
      if (!hasHistorySign) {
         try {
           const historyResponse = await axios.get(`https://companiesmarketcap.com/${slug}/marketcap/`, {
             headers: { 
               'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36' 
             },
             timeout: 8000
           });
           historyHtml = historyResponse.data;
         } catch (e) {
           console.log(`Could not fetch dedicated history page for ${slug}`);
         }
      }

      const $h = cheerio.load(historyHtml);
      
      // More aggressive table lookup: find any table with 'year' and a price-like value
      $h('table').each((i, table) => {
        const headers = $h(table).find('th, thead td').text().toLowerCase();
        const hasYear = headers.includes('year');
        const hasMarketCap = headers.includes('market cap') || headers.includes('value') || headers.includes('cap');
        
        const rows = $h(table).find('tr');
        if (rows.length < 2) return;
        
        rows.each((j, row) => {
          const tds = $h(row).find('td');
          if (tds.length >= 2) {
            const firstColText = tds.eq(0).text().trim();
            const yText = firstColText.replace(/[^0-9]/g, '');
            const vText = tds.eq(1).text().trim();
            const cText = tds.eq(2).text().trim();
            
            // Year should be 4 digits, value should have currency or be very large
            if (/^\d{4}$/.test(yText)) {
              const yearNum = parseInt(yText);
              const val = parseMarketValue(vText);
              if (val > 0 && !history.some(h => h.year === yearNum)) {
                history.push({
                  year: yearNum,
                  value: val,
                  change: cText || '0%'
                });
              }
            }
          }
        });
      });

      // Fallback: If still empty, try parsing by regex from the whole HTML
      if (history.length === 0) {
        const regex = /"(\d{4})":\s?"(\$[0-9.]+\s?[TBM])"/g;
        let match;
        while ((match = regex.exec(historyHtml)) !== null) {
          const year = parseInt(match[1]);
          if (!history.some(h => h.year === year)) {
            history.push({
              year,
              value: parseMarketValue(match[2]),
              change: '0%'
            });
          }
        }
      }

      // Deduplicate history by year
      const uniqueHistory = Array.from(new Map(history.map(item => [item.year, item])).values())
        .sort((a,b) => a.year - b.year);

      const result = {
        history: uniqueHistory,
        description,
        stats,
        // Detailed Info
        ceo: stats['CEO'] || stats['Chief Executive Officer'] || stats['Executive'] || 'N/A',
        founders: stats['Founders'] || stats['Founder'] || 'N/A',
        headquarters: stats['Headquarters'] || stats['Hq'] || stats['Location'] || 'N/A',
        employeesCount: stats['Employees'] || stats['Staff'] || 'N/A',
        revenue: parseMarketValue(stats['Revenue'] || stats['Total Revenue'] || '0'),
        earnings: parseMarketValue(stats['Earnings'] || stats['Net income'] || '0'),
        peRatio: parseFloat(stats['P/E ratio'] || '0'),
        dividendYield: stats['Dividend yield'] || 'N/A'
      };

      // Save to cache
      detailCache.set(slug, { data: result, timestamp: Date.now() });

      res.json(result);
    } catch (error) {
      console.error(`Error fetching detail for ${req.params.slug}:`, error);
      res.status(500).json({ error: "Failed to fetch company detail from GlobalWealth research" });
    }
  });

  // API for Market Intelligence (News Scraper)
  app.get("/api/intelligence", async (req, res) => {
    console.log(`[${new Date().toISOString()}] News Fetching Requested`);
    
    try {
      // 1. Try Google News RSS for high reliability
      let headlines: string[] = [];
      try {
        const rssResp = await axios.get("https://news.google.com/rss/search?q=business+market+stocks&hl=en-US&gl=US&ceid=US:en", {
          timeout: 5000,
          headers: { 'User-Agent': 'Mozilla/5.0' }
        });
        const $rss = cheerio.load(rssResp.data, { xmlMode: true });
        $rss('item title').each((i, el) => {
          if (headlines.length < 20) {
            headlines.push($rss(el).text());
          }
        });
      } catch (e) {
        console.error("RSS Fetch failed, falling back to scrapers");
      }

      // 2. Secondary scrapers as fallback/supplement
      const sources = [
        { name: "BBC", url: "https://www.bbc.com/news/business", selectors: ["h3", "a h3"] },
        { name: "CNBC", url: "https://www.cnbc.com/business/", selectors: [".Card-title", ".LatestNews-headline"] },
        { name: "AP", url: "https://apnews.com/hub/business", selectors: ["h3", ".Component-headline"] },
        { name: "Guardian", url: "https://www.theguardian.com/uk/business", selectors: ["h3", "a"] }
      ];

      const newsHeaders = {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
        'Referer': 'https://www.google.com/',
        'Connection': 'keep-alive'
      };
      
      if (headlines.length < 10) {
        await Promise.all(sources.map(async (source) => {
          try {
            const resp = await axios.get(source.url, {
              headers: newsHeaders,
              timeout: 8000,
              maxRedirects: 5
            });
            
            const $ = cheerio.load(resp.data);
            let count = 0;
            
            for (const selector of source.selectors) {
              $(selector).each((i, el) => {
                if (count < 8) {
                  const text = $(el).text().trim();
                  if (text && text.length > 25 && !headlines.includes(text)) {
                    headlines.push(`${source.name}: ${text}`);
                    count++;
                  }
                }
              });
              if (count > 0) break;
            }
          } catch (e) {
            console.error(`Scrape Error [${source.name}]:`, e instanceof Error ? e.message : e);
          }
        }));
      }

      // In-memory favoriting logic needs to persist
      // We return the raw headlines and the current favorite counts 
      
      const favoritesData: Record<string, number> = {};
      reportFavorites.forEach((val, key) => {
        favoritesData[key] = val;
      });

      res.json({
        headlines: headlines,
        communalFavorites: favoritesData
      });
    } catch (error) {
      console.error("News Scraper Error:", error);
      res.status(500).json({ error: "Failed to collect news signatures" });
    }
  });

  // API to record a favorite
  app.post("/api/intelligence/favorite", (req, res) => {
    const { id } = req.body;
    if (!id) return res.status(400).json({ error: "Missing report ID" });
    
    const current = reportFavorites.get(id) || 0;
    const nextValue = current + 1;
    reportFavorites.set(id, nextValue);
    
    res.json({ id, favoritesCount: nextValue });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
