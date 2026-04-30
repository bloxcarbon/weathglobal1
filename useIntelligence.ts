import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ShieldAlert, TrendingDown, TrendingUp, Zap } from 'lucide-react';

export const VolatilityPulse: React.FC = () => {
  const [pulse, setPulse] = useState(64);
  const [trend, setTrend] = useState<'up' | 'down'>('up');

  useEffect(() => {
    const interval = setInterval(() => {
      setPulse(prev => {
        const delta = (Math.random() - 0.48) * 8;
        const newVal = Math.min(Math.max(prev + delta, 20), 95);
        setTrend(newVal > prev ? 'up' : 'down');
        return newVal;
      });
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const getStatus = (val: number) => {
    if (val < 40) return { label: 'Low', color: 'text-blue-500', bg: 'bg-blue-500', desc: 'Market Stability High' };
    if (val < 75) return { label: 'Active', color: 'text-editorial-accent', bg: 'bg-editorial-accent', desc: 'Dynamic Price Discovery' };
    return { label: 'High', color: 'text-red-500', bg: 'bg-red-500', desc: 'Critical Volatility Alert' };
  };

  const status = getStatus(pulse);

  return (
    <div className="bg-white border border-gray-100 rounded-[48px] p-8 md:p-12 shadow-sm h-full relative overflow-hidden">
      <div className="relative z-10">
        <div className="flex justify-between items-start mb-12">
          <div>
            <h2 className="text-3xl font-serif font-black mb-2 uppercase italic tracking-tighter">Real-Time Pulse</h2>
            <p className="text-xs font-black uppercase tracking-widest opacity-40">System-Wide Market Volatility Gauge</p>
          </div>
          <div className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest ${status.bg} text-white shadow-lg`}>
            {status.label} RISK
          </div>
        </div>

        <div className="flex flex-col items-center justify-center py-8">
          <div className="relative w-64 h-64 md:w-80 md:h-80">
            {/* SVG Gauge */}
            <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
              <circle
                cx="50" cy="50" r="45"
                fill="transparent"
                stroke="#f3f4f6"
                strokeWidth="8"
              />
              <motion.circle
                cx="50" cy="50" r="45"
                fill="transparent"
                stroke="currentColor"
                strokeWidth="8"
                strokeDasharray="283"
                animate={{ strokeDashoffset: 283 - (283 * pulse) / 100 }}
                transition={{ duration: 1, ease: "easeOut" }}
                className={status.color}
                strokeLinecap="round"
              />
            </svg>
            
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <motion.span 
                key={Math.round(pulse)}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="text-6xl md:text-8xl font-serif font-black tracking-tighter italic"
              >
                {Math.round(pulse)}
              </motion.span>
              <div className="flex items-center gap-2 mt-2">
                {trend === 'up' ? <TrendingUp size={16} className="text-green-500" /> : <TrendingDown size={16} className="text-red-500" />}
                <span className="text-[10px] font-black uppercase tracking-widest opacity-40">Volatility Index</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-3 gap-4 border-t border-gray-50 pt-8">
          <div className="text-center">
            <div className="text-[9px] font-black uppercase tracking-widest opacity-30 mb-1">Status</div>
            <div className={`text-xs font-bold uppercase ${status.color}`}>{status.desc}</div>
          </div>
          <div className="text-center border-x border-gray-50">
            <div className="text-[9px] font-black uppercase tracking-widest opacity-30 mb-1">Peak (24H)</div>
            <div className="text-xs font-bold uppercase">88.4</div>
          </div>
          <div className="text-center">
            <div className="text-[9px] font-black uppercase tracking-widest opacity-30 mb-1">Threshold</div>
            <div className="text-xs font-bold uppercase">Critical &gt; 80</div>
          </div>
        </div>
      </div>

      {/* Decorative patterns */}
      <div className="absolute top-0 right-0 p-8 opacity-[0.03] pointer-events-none">
        <Zap size={200} />
      </div>
      <div className="absolute bottom-0 left-0 p-8 opacity-[0.03] pointer-events-none">
        <ShieldAlert size={200} />
      </div>
    </div>
  );
};
