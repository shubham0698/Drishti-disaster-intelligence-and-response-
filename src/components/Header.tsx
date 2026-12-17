import React, { useState, useEffect } from 'react';
import { Shield, Radio, Satellite, AlertTriangle, Cpu, Route, Sparkles, Sliders, MessageSquare, Play, FileText, Database, Terminal } from 'lucide-react';
import { useLocale } from '../context/LocaleContext';
import { LanguageSelector } from './LanguageSelector';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenBroadcast: () => void;
  onStartDemo: () => void;
  isDemoPlaying: boolean;
  activeAlertCount: number;
  onOpenChat?: () => void;
  isChatOpen?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  onOpenBroadcast,
  onStartDemo,
  isDemoPlaying,
  activeAlertCount,
  onOpenChat,
  isChatOpen
}) => {
  const { t } = useLocale();
  const [time, setTime] = useState<string>('');
  const [date, setDate] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString('en-IN', { hour12: false }));
      setDate(now.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase());
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const NAV_TABS = [
    { id: 'command_center', key: 'nav.command_center', fallback: 'Command Center GIS', icon: Shield },
    { id: 'tool_runtimes', key: 'nav.tool_runtimes', fallback: 'Tool Runtimes & Sandbox', icon: Terminal },
    { id: 'sql_studio', key: 'nav.sql_studio', fallback: 'SQL Data Hub & Check-in', icon: Database },
    { id: 'satellite_sar', key: 'nav.satellite_sar', fallback: 'Sentinel-1 SAR Lab', icon: Satellite },
    { id: 'ml_risk', key: 'nav.ml_risk', fallback: 'Hydrological Risk AI', icon: Cpu },
    { id: 'sensor_anomaly', key: 'nav.sensor_anomaly', fallback: 'IoT Sensor Trust', icon: Radio },
    { id: 'resource_solver', key: 'nav.resource_solver', fallback: 'Tactical Optimizer', icon: Sparkles },
    { id: 'evac_router', key: 'nav.evac_router', fallback: 'Safe Evacuation Router', icon: Route },
    { id: 'digital_twin', key: 'nav.digital_twin', fallback: 'Digital Twin Simulator', icon: Sliders },
    { id: 'citizen_sos', key: 'nav.citizen_sos', fallback: 'Citizen SOS & Reports', icon: MessageSquare },
    { id: 'judge_deck', key: 'nav.judge_deck', fallback: 'SIH Pitch & SITREP', icon: FileText }
  ];

  return (
    <header className="flex flex-col border-b border-neutral-800 bg-[#0d0d0d] select-none z-30 shadow-md">
      {/* Top Bar */}
      <div className="flex items-center justify-between px-5 py-3 gap-4 flex-wrap lg:flex-nowrap">
        {/* Left: Branding & Tagline */}
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-blue-600 rounded flex items-center justify-center font-black text-xl text-white shadow-lg shadow-blue-600/30">
            D
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight text-white font-display">
                {t('app.name', 'DRISHTI')}
              </h1>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-500/10 border border-blue-500/30 text-blue-400 font-mono">
                {t('app.badge', 'SIH 2026 • PROTOTYPE')}
              </span>
            </div>
            <p className="text-[10px] text-neutral-400 uppercase tracking-[0.18em] font-medium">
              {t('app.tagline', 'Disaster Risk Intelligence & Geospatial Response System')}
            </p>
          </div>
        </div>

        {/* Center / Right: Language, Telemetry & Actions */}
        <div className="flex items-center gap-4 ml-auto">
          {/* Regional Language Selector */}
          <LanguageSelector />

          {/* AI Copilot Trigger */}
          {onOpenChat && (
            <button
              onClick={onOpenChat}
              className={`flex items-center gap-2 px-3 py-1.5 rounded text-xs font-bold font-mono transition-all uppercase tracking-wider ${
                isChatOpen
                  ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-lg shadow-cyan-500/30 border border-cyan-400/60'
                  : 'bg-neutral-800 hover:bg-neutral-700 text-cyan-300 border border-cyan-500/30 hover:border-cyan-400'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>AI Copilot</span>
            </button>
          )}

          {/* Quick Demo Trigger */}
          <button
            onClick={onStartDemo}
            className={`flex items-center gap-2 px-3 py-1.5 rounded text-xs font-bold font-mono transition-all uppercase tracking-wider ${
              isDemoPlaying
                ? 'bg-purple-600 text-white animate-pulse shadow-lg shadow-purple-600/40'
                : 'bg-neutral-800 hover:bg-neutral-700 text-neutral-200 border border-neutral-700'
            }`}
          >
            <Play className={`w-3.5 h-3.5 ${isDemoPlaying ? 'fill-current' : ''}`} />
            <span>{isDemoPlaying ? t('header.demo_playing', 'Demo Playing (12-Step)') : t('header.demo_btn', '12-Step Demo (60s)')}</span>
          </button>

          {/* Broadcast Red Alert Button */}
          <button
            onClick={onOpenBroadcast}
            className="flex items-center gap-2 px-3 py-1.5 rounded text-xs font-bold font-mono bg-red-600/90 hover:bg-red-600 text-white border border-red-500/50 shadow-lg shadow-red-600/30 transition-all uppercase tracking-wider"
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>{t('header.broadcast_btn', 'Broadcast CAP Alert')}</span>
            {activeAlertCount > 0 && (
              <span className="w-4 h-4 rounded-full bg-white text-red-600 text-[10px] font-black flex items-center justify-center">
                {activeAlertCount}
              </span>
            )}
          </button>

          {/* Location Context */}
          <div className="hidden xl:block text-right border-l border-neutral-800 pl-4">
            <p className="text-[10px] text-neutral-500 uppercase font-semibold">{t('header.location_focus', 'Location Focus')}</p>
            <p className="text-xs font-medium text-neutral-200">{t('header.location_name', 'NER-EOC Shillong (8 NE States)')}</p>
          </div>

          {/* Engine Status Indicator */}
          <div className="hidden md:flex items-center gap-2 px-2.5 py-1 bg-neutral-900 border border-neutral-800 rounded font-mono text-[11px]">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
            <span className="font-bold text-neutral-300 uppercase tracking-wider">
              {t('header.engine_status', 'Autonomous GIS Engine')}
            </span>
          </div>

          {/* Real-time Clock */}
          <div className="hidden sm:block text-right border-l border-neutral-800 pl-4 font-mono">
            <p className="text-[10px] text-neutral-500">{date}</p>
            <p className="text-xs font-bold text-neutral-200">{time} IST</p>
          </div>
        </div>
      </div>

      {/* Navigation Sub-bar */}
      <div className="flex items-center px-4 overflow-x-auto border-t border-neutral-800 bg-[#0a0a0a] gap-1 py-1 text-xs font-medium">
        {NAV_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded text-xs font-medium whitespace-nowrap transition-colors ${
                isActive
                  ? 'bg-blue-600/15 text-blue-400 border border-blue-500/40 font-bold'
                  : 'text-neutral-400 hover:text-neutral-200 hover:bg-neutral-800/60'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-blue-400' : 'text-neutral-500'}`} />
              <span>{t(tab.key, tab.fallback)}</span>
            </button>
          );
        })}
      </div>
    </header>
  );
};

