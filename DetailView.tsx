import { Asset, Billionaire, Country, Category, RankingType } from '../types';
import { Sparkline } from './Sparkline';
import { motion } from 'motion/react';
import { useState } from 'react';
import { Virtuoso } from 'react-virtuoso';
import { Star } from 'lucide-react';

interface AssetTableProps {
  assets: Asset[] | Billionaire[] | Country[];
  type: 'Assets' | 'Billionaires' | 'Countries';
  onSelect?: (item: any) => void;
  density?: 'compact' | 'standard';
  rankingType?: RankingType;
  favorites?: string[];
  onToggleFavorite?: (id: string) => void;
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05
    }
  }
};

const rowVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0 }
};

export function AssetTable({ assets, type, category, onSelect, density = 'standard', rankingType = 'market_cap', favorites = [], onToggleFavorite }: AssetTableProps & { category: Category }) {
  const isCompact = density === 'compact';
  
  const getRankingLabel = () => {
    switch (rankingType) {
      case 'market_cap': return 'Market Cap';
      case 'earnings': return 'Earnings';
      case 'revenue': return 'Revenue';
      case 'employees': return 'Employees';
      case 'pe_ratio': return 'P/E Ratio';
      case 'dividend_yield': return 'Dividend %';
      case 'market_cap_gain': return 'Cap Gain';
      default: return 'Market Cap';
    }
  };

  return (
    <div className="w-full">
      <div className="grid grid-cols-5 md:grid-cols-12 gap-2 md:gap-4 pb-3 border-b border-editorial-ink/10 text-[9px] md:text-[10px] font-black uppercase tracking-widest opacity-40 sticky top-0 bg-editorial-paper z-10 px-4">
        {type === 'Assets' ? (
          category === 'Crypto' ? (
            <>
              <div className="col-span-1">Rank</div>
              <div className="col-span-2 md:col-span-3">Currency</div>
              <div className="hidden md:block md:col-span-1 text-right">Price</div>
              <div className="hidden md:block md:col-span-1 text-right">1h %</div>
              <div className="col-span-1 text-right">24h %</div>
              <div className="hidden md:block md:col-span-1 text-right">7d %</div>
              <div className="col-span-1 text-right">Market Cap</div>
              <div className="hidden md:block md:col-span-1 text-right">Volume</div>
              <div className="hidden md:block md:col-span-1 text-right">Supply</div>
              <div className="hidden md:block md:col-span-1 text-right">Trend</div>
            </>
          ) : (
            <>
              <div className="col-span-1">Rank</div>
              <div className="col-span-1">#</div>
              <div className="col-span-1 md:col-span-3">Company</div>
              <div className="col-span-1 md:col-span-2 text-right text-editorial-accent">{getRankingLabel()}</div>
              <div className="hidden md:block md:col-span-1 text-right">Price</div>
              <div className="col-span-1 md:col-span-2 text-right">Today</div>
              <div className="hidden md:block md:col-span-2 text-right">Price (30 days)</div>
            </>
          )
        ) : type === 'Billionaires' ? (
          <>
            <div className="col-span-1">Rank</div>
            <div className="col-span-5">Individual</div>
            <div className="col-span-3 text-right text-editorial-accent">Net Worth</div>
            <div className="col-span-3 text-right">24h Change</div>
          </>
        ) : (
          <>
            <div className="col-span-1">Rank</div>
            <div className="col-span-5">Nation</div>
            <div className="col-span-3 text-right text-editorial-accent">{category === 'Population' ? 'Population' : 'GDP'}</div>
            <div className="col-span-3 text-right">{category === 'Population' ? 'GDP' : 'GDP per Capita'}</div>
          </>
        )}
      </div>

      <div className="h-[600px] md:h-[800px] mt-4">
        <Virtuoso
          style={{ height: '100%' }}
          data={assets as any[]}
          itemContent={(index, item: any) => {
            const uniqueKey = (item.id) ? item.id : `${type}-${item.rank || 'no-rank'}-${item.name || 'no-name'}-${index}`;
            const itemId = item.slug || item.symbol || item.id || item.name;
            const isFav = favorites.includes(itemId);
            
            if ('marketCap' in item) {
              const asset = item as Asset;
              
              if (category === 'Crypto') {
                return (
                  <div 
                    key={uniqueKey}
                    className={`grid grid-cols-12 gap-2 md:gap-4 ${isCompact ? 'py-1 md:py-2' : 'py-4 md:py-6'} items-center hover:bg-white hover:border-bitcoin transition-all duration-300 group cursor-pointer px-4 rounded-xl border border-transparent border-b-editorial-ink/5`}
                    onClick={() => onSelect?.(asset)}
                  >
                    <div className={`col-span-1 font-serif ${isCompact ? 'text-sm md:text-base' : 'text-xl md:text-2xl'} font-black text-editorial-accent/20 group-hover:text-bitcoin transition-colors flex items-center gap-2`}>
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleFavorite?.(itemId);
                        }}
                        className={`p-1 rounded-full transition-colors ${isFav ? 'text-bitcoin' : 'text-gray-200 hover:text-bitcoin'}`}
                      >
                        <Star size={14} fill={isFav ? "currentColor" : "none"} />
                      </button>
                      {(index + 1).toString().padStart(2, '0')}
                    </div>
                    
                    <div className="col-span-3 flex items-center gap-3">
                      <div className={`${isCompact ? 'w-6 h-6 md:w-7 md:h-7' : 'w-8 h-8 md:w-10 md:h-10'} flex-shrink-0 bg-white shadow-sm border border-black/5 rounded-full p-1 flex items-center justify-center overflow-hidden`}>
                        <SmartImage src={asset.logoUrl} alt={asset.name} fallbackText={asset.symbol.substring(0, 2)} isCircle />
                      </div>
                      <div className="flex flex-col min-w-0">
                        <div className={`font-black ${isCompact ? 'text-[10px]' : 'text-xs md:text-sm'} tracking-tight uppercase truncate`}>{asset.name}</div>
                        <div className="text-[8px] md:text-[9px] uppercase font-bold text-gray-400">{asset.symbol}</div>
                      </div>
                    </div>

                    <div className={`col-span-1 text-right font-mono ${isCompact ? 'text-[9px]' : 'text-[10px] md:text-xs'} font-bold`}>
                      <motion.span
                        key={asset.price}
                        initial={{ backgroundColor: asset.change24h >= 0 ? 'rgba(34, 197, 94, 0.3)' : 'rgba(239, 68, 68, 0.3)' }}
                        animate={{ backgroundColor: 'rgba(0,0,0,0)' }}
                        transition={{ duration: 1.5 }}
                        className={`px-1 rounded-sm transition-colors duration-500 ${asset.change1h && asset.change1h >= 0 ? 'text-green-600' : 'text-red-600'}`}
                      >
                        ${asset.price < 0.0001 ? asset.price.toFixed(8) : asset.price < 1 ? asset.price.toFixed(6) : asset.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </motion.span>
                    </div>

                    <div className={`col-span-1 text-right font-mono text-[10px] md:text-xs font-bold ${asset.change1h !== undefined && asset.change1h >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {asset.change1h !== undefined ? `${asset.change1h >= 0 ? '+' : '-'}${Math.abs(asset.change1h).toFixed(2)}%` : '--'}
                    </div>

                    <div className={`col-span-1 text-right font-mono text-[10px] md:text-xs font-bold ${asset.change24h >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {asset.change24h >= 0 ? '+' : '-'}{Math.abs(asset.change24h).toFixed(2)}%
                    </div>

                    <div className={`col-span-1 text-right font-mono text-[10px] md:text-xs font-bold ${asset.change7d !== undefined && asset.change7d >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {asset.change7d !== undefined ? `${asset.change7d >= 0 ? '+' : '-'}${Math.abs(asset.change7d).toFixed(2)}%` : '--'}
                    </div>

                    <div className="col-span-1 text-right font-mono text-[9px] md:text-[11px] font-medium opacity-80">
                      {formatCurrency(asset.marketCap)}
                    </div>

                    <div className="col-span-1 text-right font-mono text-[9px] md:text-[11px] font-medium opacity-60">
                      {asset.volume24h ? formatCurrency(asset.volume24h) : '--'}
                    </div>

                    <div className={`col-span-1 text-right font-mono ${isCompact ? 'text-[9px]' : 'text-[10px] md:text-[11px]'} font-medium opacity-40 truncate`}>
                      {asset.circulatingSupply ? `${(asset.circulatingSupply / 1e6).toFixed(1)}M ${asset.symbol}` : '--'}
                    </div>

                    <div className="col-span-1 h-full flex items-center justify-end">
                      {asset.sparklineUrl ? (
                        <img 
                          src={asset.sparklineUrl} 
                          alt="7d trend" 
                          className="w-full max-w-[80px] h-10 object-contain"
                          style={{ 
                            filter: asset.change7d !== undefined && asset.change7d < 0 
                              ? 'invert(15%) sepia(95%) saturate(6932%) hue-rotate(358deg) brightness(95%) contrast(112%)' 
                              : 'invert(52%) sepia(48%) saturate(6441%) hue-rotate(121deg) brightness(98%) contrast(101%)'
                          }}
                        />
                      ) : asset.sparklineData && (
                        <div className="w-full max-w-[80px]">
                          <Sparkline data={asset.sparklineData} color={asset.change7d !== undefined && asset.change7d >= 0 ? '#16a34a' : '#dc2626'} />
                        </div>
                      )}
                    </div>
                  </div>
                );
              }

              return (
                <div 
                  key={uniqueKey}
                  className="grid grid-cols-5 md:grid-cols-12 gap-2 md:gap-4 py-4 md:py-6 items-center hover:bg-white hover:border-editorial-accent/20 transition-all duration-300 group cursor-pointer px-4 rounded-xl border-b border-editorial-ink/5"
                  onClick={() => onSelect?.(asset)}
                >
                  <div className="col-span-1 font-serif text-xl md:text-2xl font-black text-editorial-accent/30 group-hover:text-editorial-accent transition-colors flex items-center gap-2">
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleFavorite?.(itemId);
                      }}
                      className={`p-1 rounded-full transition-colors ${isFav ? 'text-editorial-accent' : 'text-gray-200 hover:text-editorial-accent'}`}
                    >
                      <Star size={14} fill={isFav ? "currentColor" : "none"} />
                    </button>
                    {(index + 1).toString()}
                  </div>
                  <div className="col-span-1">
                     <span className="text-[10px] md:text-sm font-bold opacity-30">{(index + 1)}</span>
                  </div>
                  <div className="col-span-1 md:col-span-3 flex items-center gap-3 md:gap-4">
                    <div className="w-8 h-8 md:w-12 md:h-12 flex-shrink-0 bg-white shadow-lg shadow-black/5 rounded-lg md:rounded-xl p-1 md:p-1.5 flex items-center justify-center relative overflow-hidden group-hover:scale-110 transition-transform duration-500">
                      <SmartImage src={asset.logoUrl} alt={asset.name} fallbackText={asset.symbol.substring(0, 2)} />
                    </div>
                    <div className="flex flex-col min-w-0">
                      <div className="font-black text-[10px] md:text-base tracking-tight uppercase truncate leading-tight">{asset.name}</div>
                      <div className="text-[8px] md:text-[10px] uppercase opacity-40 font-bold tracking-widest leading-none mt-0.5">
                        {asset.symbol}
                      </div>
                    </div>
                  </div>
                  <div className="col-span-1 md:col-span-2 text-right font-serif text-[11px] md:text-xl font-bold tracking-tighter text-editorial-ink group-hover:text-editorial-accent transition-colors">
                    {rankingType === 'employees' 
                      ? (asset.rankingValue || 0).toLocaleString()
                      : rankingType === 'pe_ratio'
                      ? (asset.rankingValue || 0).toFixed(2)
                      : rankingType === 'dividend_yield'
                      ? `${(asset.rankingValue || 0).toFixed(2)}%`
                      : formatCurrency(asset.rankingValue || asset.marketCap)}
                  </div>
                  <div className="hidden md:flex md:col-span-1 justify-end items-center">
                    <div className="text-sm font-mono font-medium text-editorial-ink opacity-70">
                      ${asset.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </div>
                  </div>
                  <div className="col-span-1 md:col-span-2 text-right flex flex-col items-end">
                    <div className={`font-black tracking-tighter text-[11px] md:text-base flex items-center gap-1 ${asset.change24h >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {asset.change24h >= 0 ? '▲' : '▼'} {Math.abs(asset.change24h).toFixed(2)}%
                    </div>
                  </div>
                  <div className="hidden md:flex md:col-span-2 h-full items-center justify-end">
                    {asset.sparklineUrl ? (
                      <img 
                        src={asset.sparklineUrl} 
                        alt="trend" 
                        className="w-full max-w-[90px] h-10 object-contain opacity-80 group-hover:opacity-100 transition-opacity"
                        style={{ 
                          filter: asset.change24h < 0 
                            ? 'invert(15%) sepia(95%) saturate(6932%) hue-rotate(358deg) brightness(95%) contrast(112%)' 
                            : 'invert(52%) sepia(48%) saturate(6441%) hue-rotate(121deg) brightness(98%) contrast(101%)'
                        }}
                      />
                    ) : asset.sparklineData && (
                      <div className="w-full max-w-[90px]">
                        <Sparkline data={asset.sparklineData} color={asset.change24h >= 0 ? '#16a34a' : '#dc2626'} />
                      </div>
                    )}
                  </div>
                </div>
              );
            } else if ('netWorth' in item) {
              const billionaire = item as Billionaire;
              return (
                <div 
                  key={uniqueKey}
                  className="grid grid-cols-4 md:grid-cols-12 gap-2 md:gap-4 py-6 md:py-8 items-center hover:bg-white hover:shadow-2xl hover:shadow-editorial-accent/5 transition-all duration-300 group cursor-pointer px-4 rounded-xl border border-transparent hover:border-editorial-accent/20"
                  onClick={() => onSelect?.(billionaire)}
                >
                  <div className="col-span-1 font-serif text-2xl md:text-3xl font-black text-editorial-accent/30 group-hover:text-editorial-accent transition-colors flex items-center gap-2">
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleFavorite?.(itemId);
                      }}
                      className={`p-1 rounded-full transition-colors ${isFav ? 'text-editorial-accent' : 'text-gray-200 hover:text-editorial-accent'}`}
                    >
                      <Star size={16} fill={isFav ? "currentColor" : "none"} />
                    </button>
                    {(billionaire.rank || index + 1).toString().padStart(2, '0')}
                  </div>
                  <div className="col-span-2 md:col-span-5 flex items-center gap-3 md:gap-6">
                    <div className="w-10 h-10 md:w-16 md:h-16 flex-shrink-0 bg-white shadow-xl shadow-black/5 rounded-xl md:rounded-2xl p-0.5 md:p-1 flex items-center justify-center relative overflow-hidden group-hover:scale-110 transition-transform duration-500 border border-black/5">
                      <SmartImage src={billionaire.imageUrl} alt={billionaire.name} fallbackText={billionaire.name[0]} isCircle={false} />
                    </div>
                    <div className="flex flex-col min-w-0">
                      <div className="font-black text-sm md:text-lg tracking-tight uppercase truncate">{billionaire.name}</div>
                      <div className="flex items-center gap-2 text-[8px] md:text-[10px] uppercase opacity-60 font-bold tracking-widest mt-0.5 md:mt-1">
                        <span className="bg-editorial-ink/5 px-2 py-0.5 rounded italic truncate max-w-[80px] md:max-w-none">{billionaire.source}</span>
                        {billionaire.countryCode && (
                          <img 
                            src={`https://flagcdn.com/w20/${billionaire.countryCode?.toLowerCase()}.png`} 
                            alt={billionaire.country} 
                            className="w-3 md:w-4 h-auto grayscale group-hover:grayscale-0 transition-all shadow-sm"
                          />
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="col-span-1 md:col-span-3 text-right font-serif text-lg md:text-2xl font-bold tracking-tighter text-editorial-ink group-hover:text-editorial-accent transition-colors">
                    {formatCurrency(billionaire.netWorth)}
                  </div>
                  <div className="hidden md:block col-span-3 text-right">
                    <div className={`font-black tracking-tighter text-base ${billionaire.change24h >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {billionaire.change24h >= 0 ? '+' : '-'}{formatCurrency(Math.abs(billionaire.change24h))}
                    </div>
                    <div className="text-[10px] uppercase font-black tracking-widest text-editorial-accent opacity-40 group-hover:opacity-100 transition-opacity">{billionaire.industry}</div>
                  </div>
                </div>
              );
            } else {
              const country = item as Country;
              return (
                <div 
                  key={uniqueKey}
                  className="grid grid-cols-4 md:grid-cols-12 gap-2 md:gap-4 py-6 md:py-8 items-center hover:bg-white hover:shadow-2xl hover:shadow-editorial-accent/5 transition-all duration-300 group cursor-pointer px-4 rounded-xl border border-transparent hover:border-editorial-accent/20"
                  onClick={() => onSelect?.(country)}
                >
                  <div className="col-span-1 font-serif text-2xl md:text-3xl font-black text-editorial-accent/30 group-hover:text-editorial-accent transition-colors flex items-center gap-2">
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleFavorite?.(itemId);
                      }}
                      className={`p-1 rounded-full transition-colors ${isFav ? 'text-editorial-accent' : 'text-gray-200 hover:text-editorial-accent'}`}
                    >
                      <Star size={16} fill={isFav ? "currentColor" : "none"} />
                    </button>
                    {(index + 1).toString().padStart(2, '0')}
                  </div>
                  <div className="col-span-2 md:col-span-5 flex items-center gap-3 md:gap-6">
                    <div className="w-10 h-7 md:w-16 md:h-10 flex-shrink-0 bg-white shadow-xl shadow-black/5 rounded md:rounded-lg overflow-hidden relative group-hover:scale-110 transition-transform duration-500 border border-black/5">
                      <img 
                        src={`https://flagcdn.com/w160/${country.countryCode?.toLowerCase()}.png`} 
                        alt={country.name} 
                        className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all scale-110"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div className="flex flex-col min-w-0">
                      <div className="font-black text-sm md:text-lg tracking-tight uppercase group-hover:text-editorial-accent transition-all duration-300 truncate">{country.name}</div>
                      <div className="flex items-center gap-2 text-[8px] md:text-[10px] uppercase opacity-50 font-bold tracking-widest mt-0.5">
                        <span className="text-editorial-accent font-black">{country.continent}</span>
                        {category !== 'Population' && (
                          <>
                            <span>&bull;</span>
                            <span className="hidden md:inline">Pop: {(country.population / 1e6).toFixed(1)}M</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="col-span-1 md:col-span-3 text-right font-serif text-lg md:text-2xl font-bold tracking-tighter text-editorial-ink group-hover:text-editorial-accent transition-colors">
                    {category === 'Population' ? `${(country.population / 1e9).toFixed(2)} B` : formatCurrency(country.gdp)}
                  </div>
                  <div className="hidden md:block col-span-3 text-right">
                    <div className="font-black tracking-tighter text-base opacity-80 group-hover:text-editorial-accent transition-colors">
                      {category === 'Population' ? formatCurrency(country.gdp) : `$${country.gdpCapita.toLocaleString()}`}
                    </div>
                    <div className="text-[10px] uppercase opacity-30 font-black tracking-widest group-hover:opacity-60 transition-opacity">
                      {category === 'Population' ? 'Total GDP' : 'GDP per Capita'}
                    </div>
                  </div>
                </div>
              );
            }
          }}
        />
      </div>
    </div>
  );
}

function SmartImage({ src, alt, fallbackText, isCircle = false }: { src?: string, alt: string, fallbackText: string, isCircle?: boolean }) {
  const [error, setError] = useState(false);

  if (!src || error) {
    return (
      <div className={`w-full h-full flex items-center justify-center font-bold text-xs uppercase bg-black text-white ${isCircle ? 'rounded-full' : ''}`}>
        {fallbackText}
      </div>
    );
  }

  return (
    <img 
      src={src} 
      alt={alt} 
      className={`w-full h-full object-contain p-1 grayscale group-hover:grayscale-0 transition-all ${isCircle ? 'rounded-full' : ''}`} 
      referrerPolicy="no-referrer" 
      onError={() => setError(true)}
    />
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
