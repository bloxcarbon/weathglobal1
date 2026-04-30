import React, { useMemo, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, TrendingUp, Building2, Landmark as LandmarkIcon, Star, MapPin, Users, User, Briefcase } from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip 
} from 'recharts';
import { Asset, Billionaire, Country } from '../types';
import { fetchAssetDetail } from '../services/dataService';

interface DetailViewProps {
  item: Asset | Billionaire | Country | null;
  onClose: () => void;
  favorites?: string[];
  onToggleFavorite?: (id: string) => void;
}

export function DetailView({ item, onClose, favorites = [], onToggleFavorite }: DetailViewProps) {
  const [details, setDetails] = useState<{ 
    history: any[], 
    description: string, 
    revenue: number, 
    earnings: number, 
    stats?: Record<string, string>,
    ceo?: string,
    founders?: string,
    headquarters?: string,
    employeesCount?: string,
    dividendYield?: string
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  useEffect(() => {
    if (item) {
      const loadDetails = async () => {
        setDetails(null);
        setLoading(true);
        setError(null);
        const target = item as any;
        const type = 'marketCap' in item && item.category === 'Crypto' ? 'crypto' : 'asset';
        
        let slug = target.slug;
        if (!slug) {
          slug = target.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        }
        
        try {
          const data = await fetchAssetDetail(slug, type, target.detailPath);
          if (data) {
            setDetails(data);
          } else {
            setError("No detailed data available for this asset.");
          }
        } catch (e) {
          console.error("Error fetching detail:", e);
          setError("Real-time market profile temporarily unavailable.");
        } finally {
          setLoading(false);
        }
      };
      loadDetails();
    } else {
      setDetails(null);
      setError(null);
    }
  }, [item?.name, (item as any)?.slug]);

  const extendedData = useMemo(() => {
    if (!item) return [];
    if (details && details.history && details.history.length > 0) {
      return details.history;
    }
    return [];
  }, [item, details]);

  if (!item) return null;

  const startYear = extendedData.length > 0 ? extendedData[0].year : '2001';
  const endYear = extendedData.length > 0 ? extendedData[extendedData.length - 1].year : '2026';

  const formatValueFull = (val: number) => {
    if (val >= 1e12) return `$${(val / 1e12).toFixed(3)} T`;
    if (val >= 1e9) return `$${(val / 1e9).toFixed(2)} B`;
    if (val >= 1e6) return `$${(val / 1e6).toFixed(1)} M`;
    return `$${val.toLocaleString()}`;
  };

  const getMetric = (label: string) => {
    if (!details || !details.stats) return 'N/A';
    const key = Object.keys(details.stats).find(k => k.toLowerCase().includes(label.toLowerCase()));
    return key ? details.stats[key] : 'N/A';
  };

  const isBillionaire = 'netWorth' in item;
  const isAsset = 'marketCap' in item;
  const isCrypto = isAsset && (item as Asset).category === 'Crypto';
  const countryName = 'country' in item ? (item as any).country : item.name;

  return (
    <AnimatePresence>
      {item && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center p-0 md:p-4 overflow-hidden">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
          />
          
          <motion.div 
            initial={{ opacity: 0, y: 100, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.95 }}
            className="relative w-full h-full md:max-w-6xl md:h-[95vh] bg-white md:rounded-2xl shadow-2xl overflow-hidden flex flex-col"
          >
            {/* Header Mirroring CMC */}
            <div className="bg-white px-6 md:px-10 py-6 border-b border-gray-100 flex justify-between items-center">
              <div className="flex items-center gap-6">
                <div className="w-14 h-14 md:w-20 md:h-20 flex-shrink-0 flex items-center justify-center rounded-2xl bg-gray-50 border border-gray-100 p-3">
                  {'logoUrl' in item && item.logoUrl ? (
                    <img src={item.logoUrl} alt="" className="w-full h-full object-contain" referrerPolicy="no-referrer" />
                  ) : 'imageUrl' in item && (item as any).imageUrl ? (
                    <img src={(item as any).imageUrl} alt="" className="w-full h-full object-cover rounded-xl" referrerPolicy="no-referrer" />
                  ) : <Building2 className="w-10 h-10 opacity-20 text-gray-400" />}
                </div>
                <div>
                  <h1 className="text-2xl md:text-3xl font-sans font-bold text-gray-900 leading-tight flex items-center gap-3">
                    {item.name} <span className="text-gray-400 font-normal">({(item as any).symbol || (item as any).source || ''})</span>
                    <button 
                      onClick={() => onToggleFavorite?.((item as any).slug || (item as any).symbol || (item as any).id || (item as any).name)}
                      className={`p-2 rounded-full transition-all ${favorites.includes((item as any).slug || (item as any).symbol || (item as any).id || (item as any).name) ? 'text-bitcoin scale-110' : 'text-gray-200 hover:text-gray-400'}`}
                    >
                      <Star size={24} fill={favorites.includes((item as any).slug || (item as any).symbol || (item as any).id || (item as any).name) ? "currentColor" : "none"} />
                    </button>
                  </h1>
                  <div className="flex items-center gap-4 mt-1">
                    <span className="text-sm font-bold text-gray-500 flex items-center gap-1 uppercase tracking-wider">
                      Ranked #{item.rank} in the world
                    </span>
                    {(item as any).countryCode && (
                       <div className="flex items-center gap-2 text-sm text-gray-400 font-medium">
                         <img src={`https://flagcdn.com/w20/${(item as any).countryCode?.toLowerCase() || 'us'}.png`} className="w-4 h-auto shadow-xs" alt="" />
                         {countryName}
                       </div>
                    )}
                  </div>
                </div>
              </div>
              <button 
                onClick={onClose} 
                className="p-3 hover:bg-gray-100 rounded-full transition-all active:scale-90"
              >
                <X size={28} className="text-gray-400" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 md:p-10 space-y-12">
              {/* Stats Cards Mirroring CMC Key Metrics */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <StatCard 
                  label="Market Cap" 
                  value={getMetric('Market cap') !== 'N/A' ? getMetric('Market cap') : formatValueFull((item as any).marketCap || 0)} 
                  sub="Current valuation"
                />
                <StatCard 
                  label="Price" 
                  value={getMetric('Price') !== 'N/A' ? getMetric('Price') : `$${(item as any).price?.toLocaleString()}`} 
                  sub="Per unit"
                />
                {!isCrypto && (
                  <>
                    <StatCard 
                      label="P/E Ratio" 
                      value={getMetric('P/E ratio')} 
                      sub="Price/Earnings"
                    />
                    <StatCard 
                      label="Revenue" 
                      value={getMetric('Revenue') !== 'N/A' ? getMetric('Revenue') : 'N/A'} 
                      sub="Annual income"
                    />
                  </>
                )}
                {isCrypto && (
                  <>
                    <StatCard 
                      label="Volume (24h)" 
                      value={getMetric('Volume') !== 'N/A' ? getMetric('Volume') : (item as any).volume24h ? formatValueFull((item as any).volume24h) : 'N/A'} 
                      sub="Trading flow"
                    />
                    <StatCard 
                      label="ATH" 
                      value={getMetric('All time high') || 'N/A'} 
                      sub="Lifetime peak"
                    />
                  </>
                )}
              </div>

              {/* Chart Section - MIRRORING THE REFERENCE IMAGE */}
              <div className="space-y-6">
                <div className="border-l-4 border-[#ffa21d] pl-6 py-2">
                  <h2 className="text-xl md:text-3xl font-sans font-bold text-gray-900 tracking-tight">
                    Market cap history of {item.name} from {startYear} to {endYear}
                  </h2>
                </div>

                <div className="h-[450px] w-full bg-white relative border border-gray-100 rounded-2xl p-4 md:p-8">
                  {loading && (
                    <div className="absolute inset-0 flex items-center justify-center bg-white/70 backdrop-blur-[1px] z-20">
                      <div className="flex flex-col items-center gap-4">
                        <div className="w-10 h-10 border-3 border-[#ffa21d] border-t-transparent rounded-full animate-spin" />
                        <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Mirroring CMC Data...</span>
                      </div>
                    </div>
                  )}

                  {error && !loading && (
                    <div className="absolute inset-0 flex items-center justify-center bg-gray-50/50 backdrop-blur-[1px] z-20 px-10 text-center">
                      <div className="flex flex-col items-center gap-2">
                        <TrendingUp className="text-gray-300 w-12 h-12 mb-2" />
                        <span className="text-sm font-bold text-gray-500 uppercase tracking-widest">Data Stream Interrupted</span>
                        <p className="text-xs text-gray-400 max-w-xs">{error}</p>
                      </div>
                    </div>
                  )}
                  
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={extendedData} margin={{ top: 10, right: 20, left: 20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorHistory" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#ffa21d" stopOpacity={0.2}/>
                          <stop offset="95%" stopColor="#ffa21d" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                      <XAxis 
                        dataKey="year" 
                        axisLine={{ stroke: '#e5e7eb' }} 
                        tickLine={false} 
                        tick={{ fontSize: 13, fill: '#6b7280', fontWeight: 500 }} 
                        padding={{ left: 30, right: 30 }}
                        minTickGap={60}
                      />
                      <YAxis 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fontSize: 12, fill: '#6b7280', fontWeight: 500 }}
                        tickFormatter={(val) => {
                          if (val >= 1e12) return `$${(val / 1e12).toFixed(0)}T`;
                          if (val >= 1e9) return `$${(val / 1e9).toFixed(0)}B`;
                          return `$${val}`;
                        }}
                        orientation="left"
                      />
                      <Tooltip 
                        content={({ active, payload, label }) => {
                          if (active && payload && payload.length) {
                            return (
                              <div className="bg-white p-4 rounded-xl shadow-2xl border border-gray-100 flex flex-col gap-1 min-w-[160px] animate-in zoom-in-95 duration-200">
                                <span className="text-sm font-black text-editorial-ink">{label}</span>
                                <span className="text-sm font-black text-[#ffa21d]">
                                  Market Cap : {formatValueFull(payload[0].value as number)}
                                </span>
                              </div>
                            );
                          }
                          return null;
                        }}
                      />
                      <Area 
                        type="monotone" 
                        dataKey="value" 
                        stroke="#ffa21d" 
                        strokeWidth={5}
                        fillOpacity={1} 
                        fill="url(#colorHistory)" 
                        animationDuration={1500}
                        activeDot={{ r: 6, strokeWidth: 4, stroke: '#fff', fill: '#ffa21d' }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                  <div className="absolute bottom-6 right-10 text-[10px] font-bold text-gray-400 opacity-50">
                    globalwealth.com
                  </div>
                </div>
              </div>

              {/* Bio and Table - CMC Mirror */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pt-12 border-t border-gray-100">
                <div className="lg:col-span-8 space-y-10">
                   {/* Efficient Bio Section with CEO/Founder Info */}
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                     <InfoBox icon={<User size={16} />} label="CEO" value={details?.ceo} />
                     <InfoBox icon={<Users size={16} />} label="Founders" value={details?.founders} />
                     <InfoBox icon={<MapPin size={16} />} label="Headquarters" value={details?.headquarters} />
                     <InfoBox icon={<Briefcase size={16} />} label="Employees" value={details?.employeesCount} />
                   </div>

                   <div className="space-y-6">
                      <h3 className="text-2xl font-bold text-gray-900 border-b-4 border-[#ffa21d] w-fit pr-10 pb-3 leading-none">About {item.name}</h3>
                      <div className="prose prose-lg max-w-none text-gray-600 leading-relaxed space-y-6 font-normal">
                        {details?.description ? (
                          <p className="whitespace-pre-line text-lg">{details.description}</p>
                        ) : error ? (
                          <p className="text-gray-400 italic bg-gray-50 p-6 rounded-2xl border border-gray-100">
                             General corporate profile could not be retrieved at this time. Please check the official investor relations page for {item.name}.
                          </p>
                        ) : (
                          <div className="space-y-4">
                            <div className="h-4 bg-gray-100 rounded w-full animate-pulse" />
                            <div className="h-4 bg-gray-100 rounded w-[90%] animate-pulse" />
                            <div className="h-4 bg-gray-100 rounded w-[95%] animate-pulse" />
                            <p className="text-sm italic text-gray-400">Loading historical profile from primary sources...</p>
                          </div>
                        )}
                      </div>
                   </div>

                   {/* Historical Table */}
                   <div className="pt-8">
                     <h3 className="text-2xl font-bold text-gray-900 mb-8 flex items-center gap-3">
                       <TrendingUp className="text-[#ffa21d]" />
                       End of year market cap history
                     </h3>
                     <div className="overflow-hidden border border-gray-100 rounded-2xl shadow-sm">
                       <table className="w-full text-left text-base">
                         <thead className="bg-gray-50 border-b border-gray-100">
                           <tr className="font-bold text-gray-900">
                             <th className="px-8 py-5">Year</th>
                             <th className="px-8 py-5">Market Cap</th>
                             <th className="px-8 py-5 text-right">Change</th>
                           </tr>
                         </thead>
                         <tbody className="divide-y divide-gray-50">
                           {extendedData.slice().reverse().map((row, i) => (
                             <tr key={row.year} className="hover:bg-gray-50 transition-colors group">
                               <td className="px-8 py-5 font-bold text-gray-900 underline decoration-gray-200 underline-offset-4">{row.year}</td>
                               <td className="px-8 py-5 text-gray-600 font-mono font-medium">{formatValueFull(row.value)}</td>
                               <td className={`px-8 py-5 font-bold text-right ${row.change?.startsWith('-') ? 'text-red-500' : 'text-green-600'}`}>
                                 {row.change || '0%'}
                               </td>
                             </tr>
                           ))}
                           {extendedData.length === 0 && !loading && (
                             <tr>
                               <td colSpan={3} className="px-8 py-12 text-center text-gray-400 italic">No historical records available for this ticker.</td>
                             </tr>
                           )}
                         </tbody>
                       </table>
                     </div>
                   </div>
                </div>

                {/* Sidebar Contextual Data */}
                <div className="lg:col-span-4 space-y-10">
                  <div className="bg-gray-50 rounded-3xl p-8 border border-gray-100 shadow-xs">
                    <h4 className="text-xs font-black uppercase tracking-[0.2em] text-gray-400 mb-6">Ticker Intelligence</h4>
                    <div className="space-y-6">
                       <MetricLine label="Global Category" value={(item as any).category} />
                       <MetricLine label="Market Index" value="World Core" />
                       {details?.stats && Object.entries(details.stats).slice(0, 10).map(([label, value]) => {
                         if (label.length > 50) return null;
                         return (
                           <div key={label} className="flex justify-between items-center border-b border-gray-200/50 pb-3">
                             <span className="text-xs font-bold text-gray-500">{label}</span>
                             <span className="text-xs font-bold text-gray-900 text-right ml-4">{String(value)}</span>
                           </div>
                         );
                       })}
                       <MetricLine label="Last Scrape" value="Real-time (30m)" />
                    </div>
                  </div>

                  <div className="bg-[#fff7ed] rounded-3xl p-8 border border-orange-100">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center">
                        <TrendingUp size={20} className="text-[#ffa21d]" />
                      </div>
                      <h4 className="text-lg font-bold text-orange-900">Alpha Report</h4>
                    </div>
                    <p className="text-sm text-orange-800/80 leading-relaxed mb-6 font-medium">
                      Asset performance for {(item as any).symbol} matches broader sector trends. Analysis suggests high institutional weighting in the current market cycle.
                    </p>
                    <div className="space-y-2">
                       <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-[#ffa21d]">
                         <span>Liquidity Score</span>
                         <span>88/100</span>
                       </div>
                       <div className="w-full bg-orange-100 h-2 rounded-full overflow-hidden">
                          <div className="bg-[#ffa21d] h-full w-[88%]" />
                       </div>
                    </div>
                  </div>
                  
                  <div className="p-8 border border-dashed border-gray-200 rounded-3xl text-center">
                    <LandmarkIcon className="w-8 h-8 mx-auto mb-4 opacity-10 text-gray-600" />
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-loose">
                      Independent Data Aggregate<br/>Not Financial Advice
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

function StatCard({ label, value, sub }: { label: string, value: string, sub: string }) {
  return (
    <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all border-b-4 border-b-transparent hover:border-b-[#ffa21d]">
      <div className="text-[11px] font-black uppercase tracking-wider text-gray-400 mb-2">{label}</div>
      <div className="text-xl md:text-2xl font-bold text-gray-900 truncate tracking-tight">{value}</div>
      <div className="text-xs text-gray-400 font-medium mt-1 truncate">{sub}</div>
    </div>
  );
}

function InfoBox({ icon, label, value }: { icon: React.ReactNode, label: string, value?: string }) {
  if (!value || value === 'N/A') return null;
  return (
    <div className="flex items-center gap-4 bg-gray-50 rounded-2xl p-4 border border-gray-100">
      <div className="w-10 h-10 rounded-xl bg-white border border-gray-200 flex items-center justify-center text-gray-400">
        {icon}
      </div>
      <div>
        <div className="text-[10px] font-black uppercase tracking-widest text-gray-400">{label}</div>
        <div className="text-sm font-bold text-gray-900">{value}</div>
      </div>
    </div>
  );
}

function MetricLine({ label, value }: { label: string, value: string }) {
  if (label.length > 50) return null;
  return (
    <div className="flex justify-between items-center border-b border-gray-200/50 pb-3">
      <span className="text-xs font-bold text-gray-500">{label}</span>
      <span className="text-xs font-bold text-gray-900 text-right ml-4">{value}</span>
    </div>
  );
}
