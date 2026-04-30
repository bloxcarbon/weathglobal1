import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Newspaper, 
  Clock, 
  Globe2, 
  TrendingUp, 
  CheckCircle2, 
  MessageSquare,
  ChevronRight,
  TrendingDown,
  Activity,
  Zap,
  Heart
} from 'lucide-react';
import { IntelligenceBrief } from '../types';
import { useIntelligence } from '../hooks/useIntelligence';
import { SponsoredContent } from './SponsoredContent';

export const MarketsSidebar: React.FC<{ onSelectBrief?: (brief: IntelligenceBrief) => void }> = ({ onSelectBrief }) => {
  const [selectedPoll, setSelectedPoll] = useState<number | null>(null);
  const [countdown, setCountdown] = useState(300);
  const { briefs, loading } = useIntelligence();

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => (prev <= 1 ? 300 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const sessions = [
    { name: "New York", status: "Open", time: "11:42 AM", active: true },
    { name: "London", status: "Closed", time: "04:42 PM", active: false },
    { name: "Tokyo", status: "Closed", time: "01:42 AM", active: false },
  ];

  return (
    <aside className="hidden lg:flex w-[380px] border-r border-gray-100 flex-col sticky top-[108px] bg-white self-start h-[calc(100vh-108px)] overflow-y-auto custom-scrollbar shadow-[20px_0_40px_-20px_rgba(0,0,0,0.02)]">
      {/* Editorial Header */}
      <div className="p-8 border-b border-gray-100">
        <div className="text-[9px] uppercase font-black tracking-[0.2em] mb-6 text-editorial-accent flex items-center gap-3">
          <div className="w-6 h-0.5 bg-editorial-accent" />
          Intelligence Brief
        </div>
        <h2 className="text-4xl font-serif leading-[1.1] mb-6 font-black tracking-tighter text-editorial-ink">
          Global <span className="italic font-normal text-editorial-accent">Capital</span> & Trade
        </h2>
        <div className="flex items-center gap-2 text-[9px] font-black uppercase tracking-widest text-gray-400">
          <Globe2 size={10} />
          <div className="flex items-center gap-2">
            <span>Verified Network Connection</span>
            <span className="text-editorial-accent opacity-100 flex items-center gap-1">
              <Clock size={10} />
              Refreshes in {formatTime(countdown)}
            </span>
          </div>
        </div>
      </div>

      {/* Global Market Status */}
      <div className="p-8 border-b border-editorial-ink/5 bg-gray-50/50">
        <div className="flex justify-between items-center mb-10">
          <h3 className="text-[13px] font-black uppercase tracking-widest flex items-center gap-2">
            <Clock size={16} className="text-editorial-accent" />
            Market Sessions
          </h3>
          <span className="text-[10px] font-bold opacity-40 uppercase tracking-widest">UTC -05:00</span>
        </div>
        <div className="space-y-6">
          {sessions.map((session) => (
            <div key={session.name} className="flex items-center justify-between group cursor-default">
              <div className="flex items-center gap-4">
                <div className={`w-2 h-2 rounded-full ${session.active ? 'bg-green-500 animate-pulse ring-4 ring-green-500/10' : 'bg-gray-300'}`} />
                <span className="text-sm font-black uppercase tracking-tight">{session.name}</span>
              </div>
              <div className="flex items-center gap-6 text-[11px] font-black uppercase tracking-widest opacity-60">
                <span className="group-hover:text-editorial-accent transition-colors">{session.status}</span>
                <span className="w-20 text-right font-mono opacity-100 text-editorial-ink">{session.time}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Top Headlines Section */}
      <div className="p-8 border-b border-gray-100">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-[11px] font-black uppercase tracking-widest flex items-center gap-2">
            <Activity size={14} className="text-editorial-accent" />
            Neural Market Feed
          </h3>
          <div className="flex items-center gap-2">
            {loading && <div className="w-1.5 h-1.5 bg-editorial-accent rounded-full animate-ping" />}
            <span className="text-[9px] font-black uppercase tracking-widest text-gray-400">Live</span>
          </div>
        </div>
        <div className="space-y-6">
          <AnimatePresence mode="popLayout">
            {(briefs.length > 0 ? briefs.slice(0, 4) : [
              { title: "Syncing with London Node...", category: "System", timestamp: "Now" },
              { title: "Verifying CNN/BBC sources...", category: "System", timestamp: "Now" }
            ]).map((news, idx) => (
              <motion.div 
                key={news.title}
                initial={{ opacity: 0, x: -10, y: 10 }}
                animate={{ opacity: 1, x: 0, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.4, delay: idx * 0.1 }}
                className="group cursor-pointer"
                onClick={() => onSelectBrief?.(news as IntelligenceBrief)}
              >
                <div className="flex justify-between items-start mb-2">
                  <div className="flex gap-2">
                    <span className="text-[9px] font-black uppercase tracking-widest text-editorial-accent bg-editorial-accent/5 px-2 py-0.5 rounded">
                      {news.category}
                    </span>
                    {(news as IntelligenceBrief).favoritesCount !== undefined && (
                      <span className="text-[9px] font-black uppercase tracking-widest text-red-500 bg-red-50 px-2 py-0.5 rounded flex items-center gap-1">
                        <Heart size={8} className="fill-current" />
                        {(news as IntelligenceBrief).favoritesCount}
                      </span>
                    )}
                  </div>
                  <span className="text-[9px] font-bold opacity-30 uppercase">{(news as IntelligenceBrief).timestamp || 'NOW'}</span>
                </div>
                <h4 className="text-sm font-bold leading-snug group-hover:text-editorial-accent transition-colors flex items-start gap-2">
                  {news.title}
                  {idx % 3 === 0 && <TrendingUp size={12} className="text-green-500 mt-1 flex-shrink-0" />}
                </h4>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* Trending Mini-Grid */}
      <div className="p-8 border-b border-gray-100 bg-gray-50/30">
        <h3 className="text-[11px] font-black uppercase tracking-widest mb-6 flex items-center gap-2">
          <TrendingUp size={14} className="text-editorial-accent" />
          Rising Interest
        </h3>
        <div className="grid grid-cols-2 gap-4">
          {[
            { name: "Gold", val: "+1.2%", color: "text-green-600" },
            { name: "USD/JPY", val: "-0.4%", color: "text-red-600" },
            { name: "Brent Oil", val: "+0.8%", color: "text-green-600" },
            { name: "S&P 500", val: "+0.2%", color: "text-green-600" }
          ].map(asset => (
            <div key={asset.name} className="bg-white p-4 border border-gray-100 rounded-2xl shadow-sm">
              <div className="text-[9px] font-black uppercase opacity-30 mb-1">{asset.name}</div>
              <div className={`text-sm font-bold ${asset.color}`}>{asset.val}</div>
            </div>
          ))}
        </div>

        {/* Global Terminal Ad */}
        <SponsoredContent type="sidebar" />
      </div>

      {/* Sentiment Poll */}
      <div className="p-8 border-b border-editorial-ink/5 bg-editorial-ink text-editorial-paper relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-110 transition-transform">
          <MessageSquare size={120} strokeWidth={1} />
        </div>
        <div className="relative z-10">
          <div className="text-[9px] font-black uppercase tracking-[0.2em] opacity-50 mb-4">Intelligence Poll</div>
          <h4 className="text-xl font-serif font-black mb-6 leading-tight">What is your sentiment for the S&P 500 next quarter?</h4>
          <div className="space-y-2">
            {[
              { id: 1, label: "Aggressive Growth", value: "42%" },
              { id: 2, label: "Steady Consolidation", value: "35%" },
              { id: 3, label: "Bearish Correction", value: "23%" }
            ].map((option) => (
              <button 
                key={option.id}
                onClick={() => setSelectedPoll(option.id)}
                className={`w-full p-4 rounded-xl text-left text-xs font-black uppercase tracking-widest transition-all border ${selectedPoll === option.id ? 'bg-editorial-paper text-editorial-ink border-transparent' : 'border-white/10 hover:bg-white/5'}`}
              >
                <div className="flex justify-between">
                  <span>{option.label}</span>
                  {selectedPoll && <span>{option.value}</span>}
                </div>
                {selectedPoll === option.id && (
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: "100%" }}
                    className="h-1 bg-editorial-ink mt-2 rounded-full"
                  />
                )}
              </button>
            ))}
          </div>
          <div className="mt-6 flex items-center gap-2 text-[9px] font-bold opacity-40 uppercase tracking-widest">
            <CheckCircle2 size={12} />
            <span>12,492 Votes Collected</span>
          </div>
        </div>
      </div>

      {/* Footer Insight */}
      <div className="p-8 flex-1 flex flex-col justify-end">
        <div className="p-6 bg-gray-50 border border-gray-100 rounded-3xl">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-full bg-editorial-ink text-white flex items-center justify-center text-[10px] font-black">AI</div>
            <div>
              <div className="text-[9px] font-black uppercase tracking-widest opacity-40">GlobalWealth Bot</div>
              <div className="text-[10px] font-bold underline">Market Signal: High</div>
            </div>
          </div>
          <p className="text-[11px] leading-relaxed opacity-60 font-medium italic">
            "We're seeing significant institutional accumulation in emerging green infrastructure tech."
          </p>
        </div>
      </div>
    </aside>
  );
};
