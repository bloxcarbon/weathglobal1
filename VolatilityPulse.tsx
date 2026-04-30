import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { TableVirtuoso } from 'react-virtuoso';
import { BillionaireMap } from './BillionaireMap';
import { DominanceIndex } from './DominanceIndex';
import { VolatilityPulse } from './VolatilityPulse';
import { 
  Zap, 
  Map as MapIcon, 
  BarChart3, 
  Info,
  ShieldAlert,
  List as ListIcon,
  Search,
  Play,
  Pause,
  RotateCcw,
  Volume2,
  Newspaper,
  Clock,
  ArrowLeft,
  ChevronRight,
  Heart,
  Loader2
} from 'lucide-react';

import { GoogleGenAI, Type } from "@google/genai";
import { Billionaire, Asset, IntelligenceBrief } from '../types';
import { useIntelligence } from '../hooks/useIntelligence';
import { SponsoredContent } from './SponsoredContent';

// Simple hash function for IDs
const simpleHash = (str: string) => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return Math.abs(hash).toString(16);
};

export const IntelligenceCenter: React.FC<{ 
  billionaires: Billionaire[], 
  assets: Asset[], 
  initialBrief?: IntelligenceBrief | null,
  onBriefCleared?: () => void
}> = ({ billionaires, assets, initialBrief, onBriefCleared }) => {
  const [activeTab, setActiveTab] = useState<'heatmap' | 'dominance' | 'pulse' | 'reports'>(initialBrief ? 'reports' : 'pulse');
  const { briefs, loading, error, progress: synthesisProgress, favorite: recordFavorite } = useIntelligence();
  const [selectedBrief, setSelectedBrief] = useState<IntelligenceBrief | null>(initialBrief || null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [userFavorites, setUserFavorites] = useState<string[]>(() => {
    const saved = localStorage.getItem('user_report_favorites');
    return saved ? JSON.parse(saved) : [];
  });
  const speechRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    localStorage.setItem('user_report_favorites', JSON.stringify(userFavorites));
  }, [userFavorites]);

  useEffect(() => {
    if (initialBrief) {
      setSelectedBrief(initialBrief);
      setActiveTab('reports');
    }
  }, [initialBrief]);

  const handleReturn = () => {
    setSelectedBrief(null);
    if (onBriefCleared) onBriefCleared();
  };

  const handleSpeech = (text: string) => {
    if (isPlaying) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9;
    utterance.pitch = 1.1;
    utterance.onend = () => setIsPlaying(false);
    speechRef.current = utterance;
    window.speechSynthesis.speak(utterance);
    setIsPlaying(true);
  };

  const handleFavorite = async (briefId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    
    // Optimistic UI update
    const isFavorited = userFavorites.includes(briefId);
    
    if (isFavorited) {
      setUserFavorites(prev => prev.filter(id => id !== briefId));
    } else {
      setUserFavorites(prev => [...prev, briefId]);
      await recordFavorite(briefId);
      if (selectedBrief?.id === briefId) {
        // Sync the count and local state
        const updatedBrief = briefs.find(b => b.id === briefId);
        if (updatedBrief) setSelectedBrief(updatedBrief);
      }
    }
  };

  useEffect(() => {
    return () => window.speechSynthesis.cancel();
  }, []);

  return (
    <div className="flex-1 bg-editorial-paper min-h-screen">
      <header className="p-8 md:p-12 border-b border-editorial-ink/10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div>
            <div className="flex items-center gap-3 text-editorial-accent mb-4">
              <Zap size={20} className="fill-current" />
              <span className="text-[11px] font-black uppercase tracking-[0.3em]">Advanced Intelligence</span>
            </div>
            <h1 className="text-5xl md:text-8xl font-serif font-black tracking-tighter uppercase leading-[0.9]">
              Strategic <br />
              <span className="italic font-normal text-editorial-accent">Command</span>
            </h1>
          </div>
          
          <div className="flex flex-col gap-4 items-end">
            <div className="flex bg-gray-100 p-1.5 rounded-2xl w-full md:w-auto">
              <TabButton 
                active={activeTab === 'pulse'} 
                onClick={() => setActiveTab('pulse')} 
                icon={<ShieldAlert size={14} />} 
                label="Pulse" 
              />
              <TabButton 
                active={activeTab === 'reports'} 
                onClick={() => setActiveTab('reports')} 
                icon={<Newspaper size={14} />} 
                label="Reports" 
              />
              <TabButton 
                active={activeTab === 'heatmap'} 
                onClick={() => setActiveTab('heatmap')} 
                icon={<MapIcon size={14} />} 
                label="Heatmap" 
              />
              <TabButton 
                active={activeTab === 'dominance'} 
                onClick={() => setActiveTab('dominance')} 
                icon={<BarChart3 size={14} />} 
                label="Dominance" 
              />
            </div>
          </div>
        </div>
      </header>

      <main className="p-4 md:p-12">
        <div className="max-w-7xl mx-auto">
          <AnimatePresence mode="wait">
            {activeTab === 'pulse' && (
              <motion.div 
                key="pulse"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="grid grid-cols-1 lg:grid-cols-3 gap-8"
              >
                <div className="lg:col-span-2">
                  <VolatilityPulse />
                </div>
                <div className="space-y-8">
                  <div className="bg-editorial-ink text-editorial-paper p-8 rounded-[32px] shadow-2xl relative overflow-hidden group">
                    <div className="relative z-10">
                          <h3 className="text-xl font-serif font-bold mb-4 italic">Intelligence Briefing</h3>
                          {loading ? (
                            <div className="flex flex-col gap-4">
                              <div className="w-full h-4 bg-white/10 animate-pulse rounded" />
                              <div className="w-3/4 h-4 bg-white/10 animate-pulse rounded" />
                              <div className="flex items-center gap-2">
                                <Loader2 size={12} className="animate-spin opacity-40" />
                                <p className="text-[10px] font-black uppercase opacity-40">{synthesisProgress || "Processing..."}</p>
                              </div>
                            </div>
                          ) : error ? (
                            <div className="space-y-4">
                              <p className="text-xs text-red-400 font-medium leading-relaxed italic">
                                {error}
                              </p>
                              <button 
                                onClick={() => window.location.reload()}
                                className="text-[10px] font-black uppercase tracking-widest text-white/40 hover:text-white transition-colors"
                              >
                                Reconnect Uplink
                              </button>
                            </div>
                          ) : briefs.length > 0 ? (
                            <div className="space-y-4">
                              <p className="text-sm opacity-60 leading-relaxed font-medium">
                                {briefs[0].title}
                              </p>
                              <button 
                                onClick={() => {
                                  setSelectedBrief(briefs[0]);
                                  setActiveTab('reports');
                                }}
                                className="text-[10px] font-black uppercase tracking-widest text-editorial-accent hover:underline flex items-center gap-2"
                              >
                                Read Full Report <ChevronRight size={12} />
                              </button>
                            </div>
                          ) : (
                            <p className="text-sm opacity-60 leading-relaxed mb-6 font-medium">
                              Syncing with global news nodes...
                            </p>
                          )}
                      <div className="mt-8 flex items-center gap-4 text-[10px] font-black uppercase tracking-widest text-editorial-accent">
                        <div className="w-2 h-2 rounded-full bg-editorial-accent animate-ping" />
                        Live Analysis Feed
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white border border-gray-100 p-8 rounded-[32px] shadow-sm">
                    <h3 className="text-xs font-black uppercase tracking-widest mb-6 border-b border-gray-50 pb-4">Real-time Signals</h3>
                    <div className="space-y-6">
                      {briefs.slice(1, 4).map((brief, idx) => (
                        <TriggerItem key={idx} label={brief.title} impact={brief.urgency} trend={idx % 2 === 0 ? 'up' : 'down'} />
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'reports' && (
              <motion.div 
                key="reports"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                {selectedBrief ? (
                  <div className="max-w-3xl mx-auto">
                    <button 
                      onClick={handleReturn}
                      className="mb-8 flex items-center gap-2 text-xs font-black uppercase tracking-widest text-gray-400 hover:text-editorial-ink transition-colors"
                    >
                      <ArrowLeft size={14} /> Back to Reports
                    </button>
                    
                    <div className="bg-white border border-gray-100 rounded-[48px] p-8 md:p-16 shadow-xl">
                      <div className="flex items-center justify-between mb-8">
                        <span className="px-3 py-1 bg-editorial-accent/10 text-editorial-accent text-[10px] font-black uppercase tracking-widest rounded-full">
                          {selectedBrief.category}
                        </span>
                        <div className="flex items-center gap-2 text-gray-400 text-[10px] font-bold">
                          <Clock size={12} />
                          {selectedBrief.timestamp || 'RECENT'}
                        </div>
                      </div>
                      
                      <h2 className="text-4xl md:text-6xl font-serif font-black uppercase tracking-tighter leading-none mb-10">
                        {selectedBrief.title}
                      </h2>
                      
                      <div className="flex items-center gap-6 mb-12 py-6 border-y border-gray-50">
                        <button 
                          onClick={() => handleSpeech(`${selectedBrief.title}. ${selectedBrief.summary}`)}
                          className={`w-14 h-14 rounded-full flex items-center justify-center transition-all ${isPlaying ? 'bg-red-50 text-red-600 scale-90' : 'bg-editorial-accent text-white shadow-lg shadow-editorial-accent/30 hover:scale-110'}`}
                        >
                          {isPlaying ? <Pause size={24} /> : <Play size={24} className="ml-1" />}
                        </button>
                        <div>
                          <div className="text-[10px] font-black uppercase tracking-widest mb-1 text-gray-400">Audio Synthesis</div>
                          <div className="text-xs font-bold">{isPlaying ? 'Playing Briefing...' : 'Listen to Report'}</div>
                        </div>
                      </div>

                      <div className="prose prose-lg max-w-none">
                        <p className="text-xl leading-relaxed text-editorial-ink/80 font-medium whitespace-pre-line">
                          {selectedBrief.summary}
                        </p>
                      </div>

                      <div className="mt-12 flex items-center gap-4">
                        <button 
                          onClick={(e) => handleFavorite(selectedBrief.id, e)}
                          className={`flex items-center gap-3 px-6 py-3 rounded-2xl text-xs font-black uppercase tracking-widest transition-all ${
                            userFavorites.includes(selectedBrief.id)
                              ? 'bg-red-50 text-red-600'
                              : 'bg-gray-50 text-gray-400 hover:bg-gray-100'
                          }`}
                        >
                          <Heart size={16} className={userFavorites.includes(selectedBrief.id) ? 'fill-current' : ''} />
                          {userFavorites.includes(selectedBrief.id) ? 'Favorited' : 'Favorite Report'}
                          <span className="ml-2 pl-3 border-l border-current opacity-40">
                            {selectedBrief.favoritesCount || 0}
                          </span>
                        </button>
                      </div>

                      <div className="mt-16 pt-8 border-t border-gray-50 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-editorial-ink flex items-center justify-center text-white text-xs font-black">AI</div>
                          <div>
                            <div className="text-[10px] font-black uppercase tracking-widest">GlobalWealth AI</div>
                            <div className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Verification Node: SEC-02</div>
                          </div>
                        </div>
                        <div className={`text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full ${selectedBrief.urgency === 'High' ? 'bg-red-50 text-red-600' : 'bg-blue-50 text-blue-600'}`}>
                          Urgency: {selectedBrief.urgency}
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {loading && briefs.length === 0 ? (
                      [1, 2, 3, 4].map((i) => (
                        <div key={i} className="bg-white border border-gray-100 rounded-[32px] p-8 animate-pulse">
                          <div className="h-4 bg-gray-100 rounded w-1/4 mb-6" />
                          <div className="h-8 bg-gray-100 rounded w-full mb-4" />
                          <div className="h-20 bg-gray-100 rounded w-full mb-4" />
                          <div className="flex items-center gap-2">
                            <Loader2 size={12} className="animate-spin text-gray-200" />
                            <div className="h-2 bg-gray-100 rounded w-1/2" />
                          </div>
                        </div>
                      ))
                    ) : error ? (
                      <div className="md:col-span-2 text-center py-20 bg-white border border-gray-100 rounded-[48px]">
                        <ShieldAlert className="mx-auto text-red-500 mb-4" size={48} />
                        <h3 className="text-2xl font-serif font-black uppercase mb-2">Transmission Interrupted</h3>
                        <p className="text-gray-400 font-medium mb-8">{error}</p>
                        <button 
                          onClick={() => window.location.reload()}
                          className="px-8 py-3 bg-editorial-ink text-white rounded-full text-[10px] font-black uppercase tracking-widest"
                        >
                          Retry Uplink
                        </button>
                      </div>
                    ) : briefs.length === 0 ? (
                      <div className="md:col-span-2 text-center py-20 bg-white border border-gray-100 rounded-[48px]">
                         <Newspaper className="mx-auto text-gray-200 mb-4" size={48} />
                         <h3 className="text-xl font-serif font-black uppercase mb-2 opacity-30">No Briefs Available</h3>
                      </div>
                    ) : (
                      briefs.map((brief, idx) => (
                        <React.Fragment key={idx}>
                          {idx === 3 && (
                            <div className="md:col-span-2">
                              <SponsoredContent type="inline" />
                            </div>
                          )}
                          <motion.div 
                            key={idx}
                            whileHover={{ y: -10 }}
                            onClick={() => setSelectedBrief(brief)}
                            className="bg-white border border-gray-100 rounded-[32px] p-8 shadow-sm hover:shadow-xl transition-all cursor-pointer group"
                          >
                          <div className="flex justify-between items-center mb-6">
                            <span className="text-[10px] font-black uppercase tracking-widest text-editorial-accent opacity-60">
                              {brief.category}
                            </span>
                            <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded ${brief.urgency === 'High' ? 'bg-red-50 text-red-600' : 'bg-gray-100 text-gray-400'}`}>
                              {brief.urgency}
                            </span>
                          </div>
                          <h3 className="text-2xl font-serif font-black uppercase tracking-tighter leading-tight group-hover:text-editorial-accent transition-colors mb-4">
                            {brief.title}
                          </h3>
                          <p className="text-sm opacity-50 line-clamp-3 mb-6 font-medium leading-relaxed">
                            {brief.summary}
                          </p>
                          <div className="flex items-center justify-between pt-6 border-t border-gray-50">
                            <div className="flex items-center gap-4 text-[10px] font-bold text-gray-300">
                              <div className="flex items-center gap-2">
                                <Clock size={12} />
                                {brief.timestamp || 'RECENT'}
                              </div>
                              <div className={`flex items-center gap-1 transition-colors ${userFavorites.includes(brief.id) ? 'text-red-500' : ''}`} onClick={(e) => handleFavorite(brief.id, e)}>
                                <Heart size={12} className={userFavorites.includes(brief.id) ? 'fill-current' : ''} />
                                {brief.favoritesCount || 0}
                              </div>
                            </div>
                            <span className="text-[10px] font-black uppercase tracking-widest text-editorial-accent flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              View Detail <ChevronRight size={12} />
                            </span>
                          </div>
                        </motion.div>
                      </React.Fragment>
                      ))
                    )}
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === 'heatmap' && (
              <motion.div 
                key="heatmap"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.05 }}
                className="bg-white border border-gray-100 rounded-[48px] p-8 md:p-16 shadow-xl overflow-hidden"
              >
                <div className="mb-12">
                  <h2 className="text-3xl font-serif font-black mb-2 uppercase italic tracking-tighter">Billionaire Heatmap</h2>
                  <p className="text-xs font-black uppercase tracking-widest opacity-40">Concentration of Top 100 Net Worth Individuals</p>
                </div>
                <BillionaireMap billionaires={billionaires} />
              </motion.div>
            )}

            {activeTab === 'dominance' && (
              <motion.div 
                key="dominance"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                <div className="bg-white border border-gray-100 rounded-[48px] p-8 md:p-12 shadow-sm">
                  <div className="mb-12">
                    <h2 className="text-3xl font-serif font-black mb-2 uppercase italic tracking-tighter">Sector Dominance Index</h2>
                    <p className="text-xs font-black uppercase tracking-widest opacity-40">Corporate Influence Across Global Markets</p>
                  </div>
                  <DominanceIndex />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
};

function TabButton({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) {
  return (
    <button 
      onClick={onClick}
      className={`flex items-center gap-2 px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
        active 
          ? 'bg-white text-editorial-ink shadow-sm' 
          : 'text-gray-400 hover:text-editorial-ink'
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

function TriggerItem({ label, impact, trend }: { label: string, impact: string, trend: 'up' | 'down', key?: any }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm font-bold text-gray-400 truncate max-w-[200px]">{label}</span>
      <div className="flex items-center gap-4">
        <span className={`text-[10px] font-black uppercase tracking-widest ${
          impact === 'High' ? 'text-red-500' : impact === 'Medium' ? 'text-orange-500' : 'text-blue-500'
        }`}>{impact}</span>
        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
          trend === 'up' ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'
        }`}>
          {trend === 'up' ? <Zap size={14} /> : <ShieldAlert size={14} />}
        </div>
      </div>
    </div>
  );
}
