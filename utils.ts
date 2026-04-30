/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Navbar } from './components/Navbar';
import { StatsBanner } from './components/StatsBanner';
import { AssetTable } from './components/AssetTable';
import { DetailView } from './components/DetailView';
import { Home as HomePage } from './components/Home';
import { MarketsSidebar } from './components/MarketsSidebar';
import { ASSETS, BILLIONAIRES, COUNTRIES } from './constants';
import { Asset, Billionaire, Country, Category, IntelligenceBrief, RankingType } from './types';
import { motion, AnimatePresence } from 'motion/react';
import { IntelligenceCenter } from './components/IntelligenceCenter';
import { fetchRealTimeBillionaires, fetchRealTimeAssets, fetchRealTimeCrypto } from './services/dataService';
import { 
  TrendingUp, 
  Home as HomeIcon, 
  LayoutGrid, 
  Search,
  Zap,
  Bitcoin,
  ArrowRight,
  Filter
} from 'lucide-react';

export default function App() {
  const [currentView, setCurrentView] = useState<'home' | 'explore' | 'intelligence'>('home');
  const [activeCategory, setActiveCategory] = useState<Category>('All');
  const [rankingType, setRankingType] = useState<RankingType>('market_cap');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');
  const [selectedItem, setSelectedItem] = useState<Asset | Billionaire | Country | null>(null);
  const [selectedBrief, setSelectedBrief] = useState<IntelligenceBrief | null>(null);
  const [billionaires, setBillionaires] = useState<Billionaire[]>(BILLIONAIRES);
  const [assets, setAssets] = useState<Asset[]>(ASSETS);
  const [cryptoAssets, setCryptoAssets] = useState<Asset[]>([]);
  const [isUpdating, setIsUpdating] = useState(false);
  const [density, setDensity] = useState<'compact' | 'standard'>('standard');
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('globalwealth-favorites');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const toggleFavorite = (id: string) => {
    setFavorites(prev => {
      const next = prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id];
      localStorage.setItem('globalwealth-favorites', JSON.stringify(next));
      return next;
    });
  };

  // Debouncing the global search
  React.useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
    }, 300);
    return () => clearTimeout(handler);
  }, [searchQuery]);

  const updateAssets = async (type: RankingType = 'market_cap') => {
    setIsUpdating(true);
    const liveData = await fetchRealTimeAssets(type);
    if (liveData && liveData.length > 0) {
      setAssets(liveData);
    }
    setTimeout(() => setIsUpdating(false), 1000);
  };

  React.useEffect(() => {
    const updateBillionaires = async () => {
      setIsUpdating(true);
      const liveData = await fetchRealTimeBillionaires();
      if (liveData && liveData.length > 0) {
        setBillionaires(liveData);
      }
      // Brief delay for visual feedback
      setTimeout(() => setIsUpdating(false), 1000);
    };

    updateBillionaires();
    const billionaireInterval = setInterval(updateBillionaires, 60000); // Update every 60 seconds

    updateAssets(rankingType);
    const assetInterval = setInterval(() => updateAssets(rankingType), 120000); // Default polling

    const updateCrypto = async () => {
      const liveData = await fetchRealTimeCrypto();
      if (liveData && liveData.length > 0) {
        setCryptoAssets(liveData);
      }
    };

    updateCrypto();
    const cryptoInterval = setInterval(updateCrypto, 60000); // Update every 60 seconds

    return () => {
      clearInterval(billionaireInterval);
      clearInterval(assetInterval);
      clearInterval(cryptoInterval);
    };
  }, []);

  // Effect to re-fetch when ranking type changes
  React.useEffect(() => {
    if (activeCategory === 'Companies' || activeCategory === 'All') {
      updateAssets(rankingType);
    }
  }, [rankingType]);

  const getFilteredData = () => {
    const query = debouncedSearchQuery.toLowerCase();
    if (activeCategory === 'Favorites') {
      return [...assets, ...cryptoAssets, ...billionaires].filter(item => {
        const id = (item as any).slug || (item as any).symbol || (item as any).id || (item as any).name;
        return favorites.includes(id) && item.name.toLowerCase().includes(query);
      }).sort((a: any, b: any) => (b.marketCap || b.netWorth || 0) - (a.marketCap || a.netWorth || 0));
    }

    if (activeCategory === 'Billionaires') {
      return [...billionaires]
        .filter(b => b.name.toLowerCase().includes(query))
        .sort((a, b) => a.rank - b.rank);
    }
    if (activeCategory === 'Countries' || activeCategory === 'Population') {
      const data = COUNTRIES.filter(c => c.name.toLowerCase().includes(query));
      if (activeCategory === 'Population') {
        return [...data].sort((a, b) => b.population - a.population);
      }
      return data;
    }
    
    const combinedAssets = [...assets];
    // If not in a specific category, we combine carefully
    if (activeCategory === 'All') {
      return [...assets, ...cryptoAssets].filter(asset => 
        asset.name.toLowerCase().includes(query) || 
        asset.symbol.toLowerCase().includes(query)
      ).sort((a, b) => b.marketCap - a.marketCap);
    }
    
    if (activeCategory === 'Crypto') {
      return cryptoAssets.filter(asset => 
        asset.name.toLowerCase().includes(query) || 
        asset.symbol.toLowerCase().includes(query)
      );
    }

    return assets.filter(asset => {
      const matchesSearch = asset.name.toLowerCase().includes(query) || 
                           asset.symbol.toLowerCase().includes(query);
      
      if (!matchesSearch) return false;
      
      if (activeCategory === 'Companies' && asset.category === 'Company') return true;
      if (activeCategory === 'Commodities' && asset.category === 'Commodity') return true;
      return false;
    });
  };

  const filteredData = getFilteredData();
  const tableType = activeCategory === 'Billionaires' ? 'Billionaires' : (activeCategory === 'Countries' || activeCategory === 'Population') ? 'Countries' : 'Assets';

  const handleSelect = (item: any) => {
    setSelectedItem(item);
  };

  return (
    <div className="min-h-screen bg-editorial-paper selection:bg-editorial-accent selection:text-white font-sans text-editorial-ink">
      <header className="sticky top-0 z-[60] shadow-sm">
        <StatsBanner />
        
        {/* Sticky Navigation */}
        <nav className="bg-white/90 backdrop-blur-md border-b border-gray-100 px-4 md:px-8 py-3 md:py-4 flex items-center justify-between">
        <div className="flex items-center gap-4 md:gap-8 overflow-hidden">
          <div 
            className="flex-shrink-0 flex items-center gap-2 cursor-pointer" 
            onClick={() => setCurrentView('home')}
          >
            <div className="w-8 h-8 md:w-9 md:h-9 rounded-lg bg-editorial-ink flex items-center justify-center text-white font-serif font-black text-xl md:text-2xl">G</div>
            <span className="hidden lg:block font-serif font-black text-xl tracking-tighter uppercase px-1">GlobalWealth</span>
          </div>
          
          <div className="flex gap-2 md:gap-4 flex-shrink-0">
            <button 
              onClick={() => setCurrentView('home')}
              className={`flex items-center gap-2 px-4 md:px-5 py-2 md:py-2.5 rounded-full text-[9px] md:text-[10px] font-black uppercase tracking-widest transition-all ${currentView === 'home' ? 'bg-editorial-ink text-white' : 'hover:bg-gray-100'}`}
            >
              <HomeIcon size={12} className="md:w-3.5 md:h-3.5" /> <span className="hidden sm:inline">Portal</span>
            </button>
            <button 
              onClick={() => setCurrentView('explore')}
              className={`flex items-center gap-2 px-4 md:px-5 py-2 md:py-2.5 rounded-full text-[9px] md:text-[10px] font-black uppercase tracking-widest transition-all ${currentView === 'explore' ? 'bg-editorial-ink text-white' : 'hover:bg-gray-100'}`}
            >
              <LayoutGrid size={12} className="md:w-3.5 md:h-3.5" /> <span className="hidden sm:inline">Markets</span>
            </button>
            <button 
              onClick={() => setCurrentView('intelligence')}
              className={`flex items-center gap-2 px-4 md:px-5 py-2 md:py-2.5 rounded-full text-[9px] md:text-[10px] font-black uppercase tracking-widest transition-all ${currentView === 'intelligence' ? 'bg-editorial-ink text-white' : 'hover:bg-gray-100'}`}
            >
              <Zap size={12} className="md:w-3.5 md:h-3.5" /> <span className="hidden sm:inline">Intelligence</span>
            </button>
            <button 
              onClick={() => {
                setCurrentView('explore');
                setActiveCategory('Crypto');
              }}
              className={`flex items-center gap-2 px-4 md:px-5 py-2 md:py-2.5 rounded-full text-[9px] md:text-[10px] font-black uppercase tracking-widest transition-all ${currentView === 'explore' && activeCategory === 'Crypto' ? 'bg-bitcoin text-white' : 'hover:bg-orange-50 text-bitcoin'}`}
            >
              <Bitcoin size={12} className="md:w-3.5 md:h-3.5" /> <span className="hidden sm:inline">Crypto 24/7</span>
            </button>
          </div>
          
          <div className="flex items-center gap-2 flex-shrink-0 ml-4 border-l border-gray-100 pl-4 hidden md:flex">
            <button 
              onClick={() => setDensity('standard')}
              className={`px-3 py-1.5 rounded-lg text-[9px] font-bold uppercase transition-all ${density === 'standard' ? 'bg-editorial-ink text-paper' : 'bg-gray-100 text-gray-400'}`}
              title="Standard View"
            >
              Standard
            </button>
            <button 
              onClick={() => setDensity('compact')}
              className={`px-3 py-1.5 rounded-lg text-[9px] font-bold uppercase transition-all ${density === 'compact' ? 'bg-editorial-ink text-paper' : 'bg-gray-100 text-gray-400'}`}
              title="Compact View"
            >
              Compact
            </button>
          </div>
        </div>

        <div className="flex-1 max-w-sm mx-10 relative hidden lg:block">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 opacity-30" size={16} />
          <input 
            type="text" 
            placeholder="Search Intelligence..." 
            className="w-full bg-gray-50 border border-gray-100 px-12 py-2.5 rounded-full text-xs font-medium focus:outline-none focus:ring-2 focus:ring-editorial-accent/20 transition-all placeholder:uppercase placeholder:tracking-widest placeholder:text-[9px]"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              if (currentView !== 'explore') setCurrentView('explore');
            }}
          />
        </div>

        <div className="flex items-center gap-3 md:gap-4">
          <div className="flex items-center gap-2 mr-4 hidden md:flex">
            <div className={`w-2 h-2 rounded-full ${isUpdating ? 'bg-yellow-500 animate-ping' : 'bg-green-500'}`} />
            <span className="text-[9px] font-black uppercase tracking-[0.2em] opacity-60">Live Feed</span>
          </div>
          <button className="hidden sm:block text-[9px] font-black uppercase tracking-widest opacity-40 hover:opacity-100 transition-opacity whitespace-nowrap">Member Login</button>
          <button className="bg-editorial-accent text-editorial-ink px-6 md:px-9 py-2.5 md:py-3.5 rounded-full text-[10px] md:text-[11px] font-black uppercase tracking-[0.2em] shadow-xl shadow-editorial-accent/30 hover:scale-105 active:scale-95 transition-all whitespace-nowrap">Join Intelligence Pro</button>
        </div>
      </nav>
    </header>
      
      <main className="relative">
        <AnimatePresence mode="wait">
          {currentView === 'home' ? (
            <motion.div
              key="home"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <HomePage onExplore={() => setCurrentView('explore')} onSelectAsset={handleSelect} billionaires={billionaires} assets={assets} />
            </motion.div>
          ) : currentView === 'intelligence' ? (
            <motion.div
              key="intelligence"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <IntelligenceCenter 
                billionaires={billionaires} 
                assets={assets} 
                initialBrief={selectedBrief}
                onBriefCleared={() => setSelectedBrief(null)}
              />
            </motion.div>
          ) : (
            <motion.div
              key="explore"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="flex flex-col lg:flex-row min-h-screen"
            >
              {/* Sidebar */}
              <MarketsSidebar onSelectBrief={(brief) => {
                setSelectedBrief(brief);
                setCurrentView('intelligence');
              }} />

              {/* Main Leaderboard */}
              <section className="flex-1 p-6 md:p-14 overflow-hidden flex flex-col">
                <header className="mb-14 border-b border-editorial-ink/10 pb-10">
                  <div className="flex flex-col xl:flex-row items-end justify-between gap-10">
                    <div className="max-w-2xl">
                      <h3 className="text-5xl md:text-7xl font-serif font-black tracking-tight leading-none mb-4 uppercase text-editorial-ink">
                        {activeCategory === 'Billionaires' ? 'The Elite 500' : 
                         activeCategory === 'Population' ? 'National Pulse' :
                         activeCategory === 'Countries' ? 'GDP Rankings' : 
                         'Market Indices'}
                      </h3>
                      <p className="text-base opacity-50 font-medium">
                        Comprehensive tracking of {filteredData.length} records. Real-time Intelligence Feed Active &mdash; 2026.
                      </p>
                    </div>

                    <div className="flex gap-2 flex-wrap justify-end">
                      <CategoryBtn label="All" active={activeCategory === 'All'} onClick={() => setActiveCategory('All')} />
                      <CategoryBtn label="Favorites" active={activeCategory === 'Favorites'} onClick={() => setActiveCategory('Favorites')} />
                      <CategoryBtn label="Company" active={activeCategory === 'Companies'} onClick={() => setActiveCategory('Companies')} />
                      <CategoryBtn label="Crypto" active={activeCategory === 'Crypto'} onClick={() => setActiveCategory('Crypto')} />
                      <CategoryBtn label="Elite" active={activeCategory === 'Billionaires'} onClick={() => setActiveCategory('Billionaires')} />
                      <CategoryBtn label="Economy" active={activeCategory === 'Countries'} onClick={() => setActiveCategory('Countries')} />
                      <CategoryBtn label="People" active={activeCategory === 'Population'} onClick={() => setActiveCategory('Population')} />
                    </div>
                  </div>

                  {(activeCategory === 'Companies' || activeCategory === 'All') && (
                    <div className="mt-10 flex flex-wrap items-center gap-3">
                      <span className="text-[10px] font-black uppercase tracking-widest opacity-40 mr-2 flex items-center gap-2">
                        <Filter size={12} /> Rank By:
                      </span>
                      <RankingBtn label="Market Cap" active={rankingType === 'market_cap'} onClick={() => setRankingType('market_cap')} />
                      <RankingBtn label="Earnings" active={rankingType === 'earnings'} onClick={() => setRankingType('earnings')} />
                      <RankingBtn label="Revenue" active={rankingType === 'revenue'} onClick={() => setRankingType('revenue')} />
                      <RankingBtn label="Employees" active={rankingType === 'employees'} onClick={() => setRankingType('employees')} />
                      <RankingBtn label="P/E Ratio" active={rankingType === 'pe_ratio'} onClick={() => setRankingType('pe_ratio')} />
                      <RankingBtn label="Dividend %" active={rankingType === 'dividend_yield'} onClick={() => setRankingType('dividend_yield')} />
                      <RankingBtn label="Cap Gain" active={rankingType === 'market_cap_gain'} onClick={() => setRankingType('market_cap_gain')} />
                    </div>
                  )}
                </header>

                <AssetTable 
                  assets={filteredData} 
                  type={tableType} 
                  category={activeCategory} 
                  onSelect={handleSelect} 
                  density={density}
                  rankingType={rankingType}
                  favorites={favorites}
                  onToggleFavorite={toggleFavorite}
                />
              </section>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <DetailView 
        item={selectedItem} 
        onClose={() => setSelectedItem(null)} 
        favorites={favorites}
        onToggleFavorite={toggleFavorite}
      />

      <footer className="mt-20 border-t border-black/5 bg-white px-6 md:px-12 py-12 flex flex-col items-center">
        <div className="flex flex-col items-center mb-8">
          <h2 className="font-serif font-black text-6xl tracking-tighter uppercase text-editorial-ink mb-2 italic">GlobalWealth</h2>
          <p className="text-[11px] font-medium text-gray-400">
            &copy; 2026 GlobalWealth Media LLC. All Rights Reserved.
          </p>
        </div>
        
        <div className="flex flex-wrap justify-center gap-x-8 gap-y-4 text-[11px] font-medium text-editorial-ink/60 max-w-5xl text-center">
          <a href="#" className="hover:text-editorial-accent transition-colors">AdChoices</a>
          <a href="#" className="hover:text-editorial-accent transition-colors">Privacy Statement</a>
          <a href="#" className="hover:text-editorial-accent transition-colors flex items-center gap-1">
            <div className="w-5 h-3 bg-blue-600 rounded-full flex items-center px-0.5">
              <div className="w-2 h-2 rounded-full bg-white ml-auto" />
            </div>
            Your Privacy Choices
          </a>
          <a href="#" className="hover:text-editorial-accent transition-colors">Cookie Preferences</a>
          <a href="#" className="hover:text-editorial-accent transition-colors">Digital Terms of Sale</a>
          <a href="#" className="hover:text-editorial-accent transition-colors">Terms of Service</a>
          <a href="#" className="hover:text-editorial-accent transition-colors">Contact Us</a>
          <a href="#" className="hover:text-editorial-accent transition-colors">Send Us Feedback</a>
          <a href="#" className="hover:text-editorial-accent transition-colors">Report a Security Issue</a>
          <a href="#" className="hover:text-editorial-accent transition-colors">Jobs At GlobalWealth</a>
          <a href="#" className="hover:text-editorial-accent transition-colors">Reprints & Permissions</a>
          <a href="#" className="hover:text-editorial-accent transition-colors">GlobalWealth Press Room</a>
          <a href="#" className="hover:text-editorial-accent transition-colors">Advertise</a>
        </div>
        
        <div className="mt-12 pt-8 border-t border-black/5 w-full flex items-center justify-center gap-2 text-[9px] font-black uppercase tracking-[0.3em] opacity-40">
          <TrendingUp size={12} className="text-green-600" />
          <span>Real-time Global Wealth Feed Active</span>
        </div>
      </footer>
    </div>
  );
}

function RankingBtn({ label, active, onClick }: { label: string, active: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={`px-4 py-1.5 border rounded-lg text-[9px] font-black uppercase tracking-widest transition-all duration-300 ${
        active 
          ? 'bg-editorial-accent text-editorial-ink border-editorial-accent shadow-md shadow-editorial-accent/20' 
          : 'bg-editorial-paper text-editorial-ink border-editorial-ink/10 hover:border-editorial-accent/50'
      }`}
    >
      {label}
    </button>
  );
}

function CategoryBtn({ label, active, onClick }: { label: string, active: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={`px-6 py-2 border rounded-full text-[10px] font-black uppercase tracking-widest transition-all duration-300 ${
        active 
          ? 'bg-editorial-ink text-editorial-paper border-editorial-ink shadow-lg shadow-editorial-ink/20' 
          : 'bg-white text-editorial-ink border-black/5 hover:border-editorial-accent hover:text-editorial-accent'
      }`}
    >
      {label}
    </button>
  );
}

const AssetCard: React.FC<{ asset: Asset }> = ({ asset }) => {
  return (
    <div className="border border-black p-6 bg-white hover:bg-black hover:text-white transition-all cursor-pointer group">
      <div className="flex items-start justify-between mb-4">
        <span className="text-[10px] font-black uppercase tracking-widest opacity-40 group-hover:opacity-60">Rank #{asset.rank}</span>
        <span className={`text-xs font-black tracking-tighter ${asset.change24h >= 0 ? 'text-green-600' : 'text-red-600'}`}>
          {asset.change24h >= 0 ? '+' : ''}{asset.change24h}%
        </span>
      </div>
      
      <div className="mb-8">
        <h3 className="font-serif text-2xl font-black mb-1">{asset.name}</h3>
        <p className="text-[10px] uppercase tracking-[0.2em] opacity-40 font-black">{asset.symbol}</p>
      </div>
      
      <div className="flex items-end justify-between">
        <div>
          <p className="text-[9px] font-black uppercase tracking-widest opacity-30 mb-1">Market Cap</p>
          <p className="text-xl font-serif font-black tracking-tight">
            {formatCurrency(asset.marketCap)}
          </p>
        </div>
      </div>
    </div>
  );
}

function formatCurrency(value: number) {
  if (value >= 1e12) return `$${(value / 1e12).toFixed(2)} T`;
  if (value >= 1e9) {
    const bValue = value / 1e9;
    if (bValue < 0.1) return `$${(value / 1e6).toFixed(2)} M`;
    return `$${bValue.toFixed(2)} B`;
  }
  if (value >= 1e6) return `$${(value / 1e6).toFixed(2)} M`;
  if (value >= 1e3) return `$${(value / 1e3).toFixed(1)} K`;
  return `$${value.toLocaleString()}`;
}
