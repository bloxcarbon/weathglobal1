import React from 'react';
import { motion } from 'motion/react';
import { TrendingUp, ArrowRight, ShieldCheck, Globe, Zap, DollarSign } from 'lucide-react';
import { Asset, Billionaire } from '../types';
import { SponsoredContent } from './SponsoredContent';

interface HomeProps {
  onExplore: () => void;
  onSelectAsset: (asset: any) => void;
  billionaires: Billionaire[];
  assets: Asset[];
}

export function Home({ onExplore, onSelectAsset, billionaires, assets }: HomeProps) {
  const topAssets = assets.slice(0, 3);
  const topNames = billionaires.slice(0, 4);

  return (
    <div className="flex-1">
      {/* Hero Section */}
      <section className="relative h-[80vh] flex items-center px-8 md:px-20 overflow-hidden bg-editorial-ink text-editorial-paper rounded-br-[100px] mb-20">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-0 right-0 w-2/3 h-full bg-gradient-to-l from-editorial-accent/50 to-transparent" />
          <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
            <motion.path 
              d="M0 100 C 20 0 50 0 100 100" 
              stroke="white" 
              fill="transparent" 
              strokeWidth="0.1"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 3, repeat: Infinity, repeatType: "reverse" }}
            />
          </svg>
        </div>

        <div className="relative z-10 max-w-4xl">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-3 mb-6"
          >
            <span className="w-12 h-0.5 bg-editorial-accent" />
            <span className="text-xs font-black uppercase tracking-[0.3em] text-editorial-accent">Global Wealth Intelligence</span>
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-5xl sm:text-7xl md:text-9xl font-serif font-black leading-[0.85] md:leading-[0.9] tracking-tighter mb-8 break-words"
          >
            GLOBAL <br />
            <span className="text-editorial-accent italic font-normal">WEALTH</span> <br />
            INDEX
          </motion.h1>

          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-lg md:text-xl opacity-60 max-w-xl mb-12 font-medium leading-relaxed"
          >
            The definitive real-time dashboard for sovereign nations, industry titans, and emerging digital assets. Tracking $150T+ in global liquidity.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
            className="flex flex-col sm:flex-row gap-6"
          >
            <button 
              onClick={onExplore}
              className="px-10 py-5 bg-editorial-accent text-editorial-ink font-black uppercase tracking-widest text-xs flex items-center gap-4 hover:bg-white transition-all transform hover:-translate-y-1"
            >
              Enter Marketplace <ArrowRight size={16} />
            </button>
            <div className="flex -space-x-4 items-center">
              {[1, 2, 3, 4].map(n => (
                <div key={n} className="w-10 h-10 rounded-full border-4 border-editorial-ink bg-gray-800 flex items-center justify-center text-[10px] font-black overflow-hidden bg-cover bg-center" style={{ backgroundImage: `url(https://i.pravatar.cc/100?img=${n + 20})` }} />
              ))}
              <span className="pl-8 text-[10px] font-black uppercase tracking-widest opacity-40">14k+ Pro Users</span>
            </div>
          </motion.div>
        </div>

        {/* Floating Numbers */}
        <div className="hidden lg:block absolute right-0 top-1/2 -translate-y-1/2 p-20 space-y-12 opacity-50 font-serif">
          <div className="text-right">
            <div className="text-xs uppercase font-black tracking-widest opacity-40 mb-2">Market Volatility</div>
            <div className="text-6xl font-black">LOW</div>
          </div>
          <div className="text-right">
            <div className="text-xs uppercase font-black tracking-widest opacity-40 mb-2">Active Indices</div>
            <div className="text-6xl font-black">4,281</div>
          </div>
        </div>
      </section>

      {/* Featured Grid */}
      <section className="px-8 md:px-20 mb-32">
        <SponsoredContent type="banner" />
        
        <div className="flex items-end justify-between mb-12">
          <div>
            <h2 className="text-4xl font-serif font-black tracking-tight mb-2">Market Leaders</h2>
            <p className="text-sm opacity-50 font-medium">Daily top performers and strategic market shifts.</p>
          </div>
          <button onClick={onExplore} className="text-xs font-black uppercase tracking-widest border-b-2 border-editorial-accent pb-1 hover:text-editorial-accent transition-colors">View All Indicators</button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {topAssets.map((asset, i) => (
            <motion.div 
              key={asset.symbol}
              whileHover={{ y: -10 }}
              onClick={() => onSelectAsset(asset)}
              className="p-10 bg-white border border-gray-100 rounded-[40px] hover:shadow-2xl hover:shadow-editorial-accent/5 transition-all cursor-pointer group"
            >
              <div className="flex justify-between items-start mb-12">
                <div className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center border border-gray-100 overflow-hidden">
                  <img src={asset.logoUrl} alt="" className="w-8 h-8 object-contain group-hover:scale-125 transition-transform duration-500" />
                </div>
                <div className="flex items-center gap-1 text-green-600 font-black text-sm">
                  <TrendingUp size={14} /> +{asset.change24h}%
                </div>
              </div>
              <h3 className="text-3xl font-serif font-black mb-1">{asset.name}</h3>
              <p className="text-[10px] font-black uppercase tracking-widest opacity-30 mb-8">{asset.symbol} &bull; {asset.category}</p>
              <div className="pt-8 border-t border-gray-50 flex justify-between items-end">
                <div>
                  <div className="text-[8px] font-black uppercase opacity-30 mb-1">Market Cap</div>
                  <div className="text-xl font-serif font-bold text-editorial-ink">${(asset.marketCap / 1e12).toFixed(2)}T</div>
                </div>
                <div className="w-8 h-8 rounded-full bg-editorial-accent/10 flex items-center justify-center text-editorial-accent opacity-0 group-hover:opacity-100 transition-opacity">
                  <ArrowRight size={14} />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Billionaire Marquee / List */}
      <section className="bg-gray-50 py-32 mb-32 overflow-hidden">
        <div className="px-8 md:px-20 mb-12 flex items-center gap-4">
          <div className="w-8 h-8 rounded-full bg-editorial-ink flex items-center justify-center text-white">
            <DollarSign size={14} />
          </div>
          <h2 className="text-xl font-serif font-black tracking-tight uppercase">Elite Wealth Tier</h2>
        </div>
        
        <div className="flex gap-8 px-8 md:px-20 overflow-x-auto pb-12 scrollbar-hide">
          {billionaires.slice(0, 20).map((person, idx) => (
            <motion.div 
              key={person.id || `billionaire-${idx}`}
              whileHover={{ scale: 1.02 }}
              onClick={() => onSelectAsset(person)}
              className="flex-shrink-0 w-[400px] bg-white p-8 rounded-[32px] shadow-sm border border-gray-100 flex gap-6 cursor-pointer"
            >
              <img src={person.imageUrl} className="w-24 h-24 rounded-2xl object-cover bg-gray-100" alt="" />
              <div className="flex flex-col justify-between flex-1">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="text-lg font-black uppercase tracking-tight truncate max-w-[150px]">{person.name}</h4>
                    <p className="text-[10px] font-bold opacity-40 uppercase tracking-widest">{person.source}</p>
                  </div>
                  <div className={`text-[10px] font-black ${person.change24h >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                    {person.change24h >= 0 ? '▲' : '▼'} {(person.changePercentage || 0).toFixed(2)}%
                  </div>
                </div>
                <div className="flex justify-between items-end">
                  <div className="text-2xl font-serif font-black text-editorial-accent">
                    ${(person.netWorth / 1e9).toFixed(1)}B
                  </div>
                  <div className="text-[8px] font-black uppercase opacity-30 tracking-tighter">
                    RTB {person.rank}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Philosophy Section */}
      <section className="px-8 md:px-20 mb-32 grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
        <div className="relative">
          <div className="aspect-[4/5] rounded-[100px] overflow-hidden bg-editorial-ink border-[20px] border-white shadow-2xl">
            <img src="https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?auto=format&fit=crop&q=80&w=2070" className="w-full h-full object-cover opacity-50 grayscale hover:grayscale-0 transition-all duration-700" alt="" />
          </div>
          <div className="absolute -bottom-10 -right-10 bg-editorial-accent text-editorial-ink p-12 rounded-[50px] shadow-2xl">
            <Zap size={40} className="mb-4" />
            <div className="text-4xl font-serif font-black">99.9%</div>
            <div className="text-[10px] font-black uppercase tracking-widest opacity-60">Uptime Reliability</div>
          </div>
        </div>
        
        <div className="space-y-12">
          <div className="space-y-4">
            <h2 className="text-6xl font-serif font-black leading-tight">The Modern <br />Gold Standard.</h2>
            <p className="text-lg opacity-60 font-medium leading-relaxed">
              We provide institutional-grade data transparency for a decentralized future. Our indices are calculated using hyper-precise algorithmic verification.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-12">
            <div>
              <ShieldCheck className="text-editorial-accent mb-4" size={32} />
              <h4 className="text-sm font-black uppercase tracking-widest mb-2">Verified Data</h4>
              <p className="text-xs opacity-50 leading-relaxed font-medium">Cross-referenced with global stock exchanges and sovereign reports.</p>
            </div>
            <div>
              <Globe className="text-editorial-accent mb-4" size={32} />
              <h4 className="text-sm font-black uppercase tracking-widest mb-2">Global Reach</h4>
              <p className="text-xs opacity-50 leading-relaxed font-medium">Coverage across 195 nations and all major digital asset classes.</p>
            </div>
          </div>

          <button 
            onClick={onExplore}
            className="group flex items-center gap-6 text-xs font-black uppercase tracking-[0.3em] hover:text-editorial-accent transition-all"
          >
            Start Analyzing <div className="w-12 h-12 rounded-full border border-gray-200 flex items-center justify-center group-hover:bg-editorial-accent group-hover:border-editorial-accent transition-all"><ArrowRight size={16} /></div>
          </button>
        </div>
      </section>
    </div>
  );
}
