import React, { useState, useEffect } from 'react';
import { ArrowUpRight, ArrowDownRight, Clock } from 'lucide-react';
import { motion } from 'motion/react';

export function StatsBanner() {
  const [countdown, setCountdown] = useState(60);
  const now = new Date();
  const formattedDate = now.toLocaleDateString('en-US', { 
    month: 'short', 
    day: 'numeric', 
    year: 'numeric'
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => (prev <= 1 ? 60 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="w-full border-b border-editorial-ink/10 py-3 md:py-4 flex items-center bg-editorial-ink text-editorial-paper overflow-hidden relative shadow-2xl">
      <div className="px-4 md:px-12 border-r border-editorial-paper/10 flex items-center gap-3 md:gap-4 z-20 bg-editorial-ink shadow-[10px_0_20px_rgba(0,0,0,0.3)] shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-2.5 h-2.5 md:w-3 md:h-3 rounded-full bg-editorial-accent animate-pulse shadow-[0_0_10px_rgba(22,163,74,0.5)] flex-shrink-0" />
          <div className="flex flex-col min-w-0">
            <span className="text-[9px] md:text-sm font-black uppercase tracking-[0.15em] md:tracking-[0.2em] whitespace-nowrap leading-tight">
              Market Intelligence — {formattedDate}
            </span>
            <div className="flex items-center gap-1.5 md:gap-2 text-[8px] md:text-[9px] font-bold opacity-50 uppercase tracking-widest">
              <Clock size={8} className="md:w-2.5 md:h-2.5" />
              <span>Next update in {countdown}s</span>
            </div>
          </div>
        </div>
      </div>
      
      <motion.div 
        animate={{ x: [0, -1500] }}
        transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
        className="flex gap-20 px-12 items-center whitespace-nowrap"
      >
        {[...Array(6)].map((_, i) => (
          <React.Fragment key={i}>
            <StatItem label="Global Indices" value="$114.28T" change="+0.42%" isPositive />
            <StatItem label="Daily Liquidity" value="$482.1B" />
            <StatItem label="USD Dominance" value="42.81%" />
            <StatItem label="Digital Gold (BTC)" value="$64,251" change="+3.2%" isPositive />
            <StatItem label="Spot Gold" value="$2,342" change="-0.12%" isPositive={false} />
            <StatItem label="US S&P 500" value="5,214.8" change="+0.84%" isPositive />
          </React.Fragment>
        ))}
      </motion.div>
    </div>
  );
}

function StatItem({ label, value, change, isPositive }: { label: string, value: string, change?: string, isPositive?: boolean }) {
  return (
    <div className="flex items-center gap-3 group cursor-pointer hover:bg-white/5 px-3 py-2 transition-colors rounded-lg">
      <span className="text-[10px] md:text-xs uppercase tracking-[0.2em] opacity-40 group-hover:opacity-100 transition-opacity">{label}</span>
      <span className="text-sm md:text-lg font-black font-serif tracking-tighter text-white">{value}</span>
      {change && (
        <span className={`flex items-center text-[10px] md:text-xs font-black px-2 py-0.5 rounded ${isPositive ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
          {isPositive ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
          {change}
        </span>
      )}
    </div>
  );
}
