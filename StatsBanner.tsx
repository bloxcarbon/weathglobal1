import React from 'react';
import { Search, Menu } from 'lucide-react';
import { motion } from 'motion/react';

export function Navbar({ onSearch }: { onSearch?: (q: string) => void }) {
  return (
    <header className="px-8 py-6 flex items-baseline justify-between border-b border-editorial-ink/10 sticky top-0 z-50 backdrop-blur-md bg-editorial-paper/80">
      <div className="flex flex-col group cursor-pointer">
        <h1 className="text-4xl font-serif font-black tracking-tighter leading-[0.8] text-editorial-ink uppercase group-hover:text-editorial-accent transition-colors duration-500">
          Global<br/><span className="text-editorial-accent group-hover:text-editorial-ink transition-colors duration-300">Wealth</span>
        </h1>
        <p className="mt-4 text-[10px] uppercase tracking-[0.3em] opacity-40 font-black group-hover:opacity-100 transition-opacity">
          The Global Wealth Index
        </p>
      </div>
      
      <div className="flex flex-col items-end gap-6 h-full">
        <nav className="hidden md:flex gap-8 text-[11px] uppercase font-black tracking-tighter">
          {['Companies', 'Crypto', 'Commodities', 'Billionaires', 'Countries', 'Population'].map((item) => (
            <motion.a 
              key={item}
              href={`#${item.toLowerCase()}`}
              whileHover={{ y: -2 }}
              className="hover:text-editorial-accent transition-colors relative group"
            >
              {item === 'Countries' ? 'GDP' : item}
              <motion.span 
                className="absolute -bottom-1 left-0 w-0 h-0.5 bg-editorial-accent transition-all group-hover:w-full"
                layoutId="nav-underline"
              />
            </motion.a>
          ))}
        </nav>
        
        <div className="flex items-center gap-4">
          <div className="relative group hidden sm:block">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-editorial-ink opacity-40 group-focus-within:opacity-100 transition-opacity" />
            <input 
              type="text" 
              placeholder="Search index..." 
              onChange={(e) => onSearch?.(e.target.value)}
              className="pr-10 pl-2 py-1 bg-transparent border-b border-black/20 focus:border-black text-[10px] uppercase tracking-widest font-bold w-48 transition-all outline-none"
            />
          </div>
          <button className="md:hidden p-1 text-editorial-ink hover:opacity-50 transition-opacity">
            <Menu className="w-6 h-6" />
          </button>
        </div>
      </div>
    </header>
  );
}
