import React from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell,
  PieChart,
  Pie
} from 'recharts';

const SECTOR_DATA = [
  { name: 'Tech', dominance: 42, major: 'NVIDIA, Apple', color: '#16a34a' },
  { name: 'Finance', dominance: 28, major: 'JPM, Berkshire', color: '#000000' },
  { name: 'Energy', dominance: 15, major: 'Saudi Aramco, Exxon', color: '#f59e0b' },
  { name: 'Consumer', dominance: 12, major: 'Amazon, LVMH', color: '#ef4444' },
  { name: 'Other', dominance: 3, major: 'Various', color: '#94a3b8' }
];

const TECH_BREAKDOWN = [
  { name: 'NVIDIA', value: 35 },
  { name: 'Apple', value: 30 },
  { name: 'Microsoft', value: 25 },
  { name: 'Alphabet', value: 10 }
];

export const DominanceIndex: React.FC = () => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
      <div className="space-y-8">
        <div>
          <h3 className="text-xl font-serif font-black mb-2 uppercase italic tracking-tighter">Sector Influence</h3>
          <p className="text-[10px] font-black uppercase tracking-widest opacity-40 mb-8">Relative Market Power by Industry</p>
          
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={SECTOR_DATA} layout="vertical" margin={{ left: -20, right: 30 }}>
                <XAxis type="number" hide />
                <YAxis 
                  dataKey="name" 
                  type="category" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.1em' }}
                />
                <Tooltip 
                  cursor={{ fill: 'transparent' }} 
                  contentStyle={{ 
                    borderRadius: '16px', 
                    border: 'none', 
                    boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)',
                    fontSize: '10px',
                    fontWeight: 900,
                    textTransform: 'uppercase',
                    letterSpacing: '0.1em'
                  }}
                />
                <Bar dataKey="dominance" radius={[0, 4, 4, 0]} barSize={24}>
                  {SECTOR_DATA.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {SECTOR_DATA.slice(0, 4).map(sector => (
            <div key={sector.name} className="p-6 bg-gray-50 rounded-3xl border border-gray-100">
              <div className="text-[9px] font-black uppercase tracking-[0.2em] opacity-30 mb-2">{sector.name} Leaders</div>
              <div className="text-xs font-bold text-editorial-ink leading-tight">{sector.major}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-editorial-ink text-editorial-paper p-12 rounded-[48px] shadow-2xl flex flex-col justify-center">
        <h3 className="text-2xl font-serif font-bold mb-2 italic">Tech Supremacy Cycle</h3>
        <p className="text-[10px] font-black uppercase tracking-widest opacity-40 mb-12">Fine-Grained Breakdown of Technology Sector Control</p>
        
        <div className="h-[300px] w-full relative">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={TECH_BREAKDOWN}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={8}
                dataKey="value"
              >
                {TECH_BREAKDOWN.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={index === 0 ? '#16a34a' : '#ffffff'} opacity={index === 0 ? 1 : 0.1 + (index * 0.1)} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-4xl font-serif font-black italic">35%</span>
            <span className="text-[9px] font-black uppercase tracking-widest opacity-40">NVIDIA Stake</span>
          </div>
        </div>

        <div className="mt-8 space-y-3">
          {TECH_BREAKDOWN.map((item, i) => (
            <div key={item.name} className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`w-2 h-2 rounded-full ${i === 0 ? 'bg-editorial-accent' : 'bg-white/20'}`} />
                <span className="text-[10px] font-black uppercase tracking-widest">{item.name}</span>
              </div>
              <span className="text-[10px] font-mono opacity-60">{item.value}%</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
