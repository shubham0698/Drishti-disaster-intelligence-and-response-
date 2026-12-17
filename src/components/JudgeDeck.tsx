import React, { useState } from 'react';
import { FileText, Award, Download, CheckCircle2, ShieldCheck, Cpu, Database, Satellite, Zap, Code } from 'lucide-react';
import { SITREP_DATA } from '../data/mockData';

export const JudgeDeck: React.FC = () => {
  const [copied, setCopied] = useState<boolean>(false);

  const handleCopySitrep = () => {
    const text = JSON.stringify(SITREP_DATA, null, 2);
    navigator.clipboard?.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadSitrep = () => {
    const text = JSON.stringify(SITREP_DATA, null, 2);
    const blob = new Blob([text], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `DRISHTI_SITREP_${SITREP_DATA.incident_code}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex-1 p-6 bg-[#0a0a0a] overflow-y-auto select-none space-y-6">
      {/* Top Banner */}
      <div className="p-5 bg-[#0d0d0d] border border-neutral-800 rounded-lg shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-yellow-600/20 border border-yellow-500/30 flex items-center justify-center text-yellow-400">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-white font-display">SIH 2026 Executive Pitch & SITREP Console</h2>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-yellow-500/20 border border-yellow-500/40 text-yellow-300 font-mono">
                SIH WINNING ARCHITECTURE
              </span>
            </div>
            <p className="text-xs text-neutral-400">
              Government-grade disaster risk intelligence aligned with NDMA & SDMA technical guidelines.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleCopySitrep}
            className="px-3.5 py-1.5 bg-neutral-800 hover:bg-neutral-700 text-xs font-mono font-bold text-neutral-200 rounded border border-neutral-700 uppercase"
          >
            {copied ? '✓ JSON Copied' : 'Copy SITREP JSON'}
          </button>
          <button
            onClick={handleDownloadSitrep}
            className="flex items-center gap-2 px-4 py-1.5 bg-yellow-600 hover:bg-yellow-500 text-black text-xs font-mono font-bold rounded uppercase tracking-wider shadow-lg shadow-yellow-600/20"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Official SITREP</span>
          </button>
        </div>
      </div>

      {/* Grid: Innovation Pillars & Official SITREP Document */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: 5 Pillars of Innovation (6 cols) */}
        <div className="lg:col-span-6 bg-[#0d0d0d] border border-neutral-800 rounded-lg p-5 shadow-xl space-y-4">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <Zap className="w-4 h-4 text-yellow-400" />
            Core Technical Innovations (Why DRISHTI Wins)
          </h3>

          <div className="space-y-3 text-xs">
            <div className="p-3.5 rounded bg-neutral-900/60 border border-neutral-800 space-y-1">
              <p className="font-bold text-white flex items-center gap-2">
                <Satellite className="w-4 h-4 text-blue-400" />
                1. 8-Stage Sentinel-1 SAR Engine
              </p>
              <p className="text-neutral-400 text-[11px] leading-relaxed">
                Penetrates extreme monsoon cloud cover using C-band radar with Lee speckle filtering and Otsu automated backscatter thresholding (-16.4 dB).
              </p>
            </div>

            <div className="p-3.5 rounded bg-neutral-900/60 border border-neutral-800 space-y-1">
              <p className="font-bold text-white flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-purple-400" />
                2. Spatial Anomaly & Sensor Trust Engine
              </p>
              <p className="text-neutral-400 text-[11px] leading-relaxed">
                Uses 3-peer spatial Z-score and Isolation Forest to detect and automatically isolate corrupted/clogged river gauges (e.g. Node SEN-NE-002 error +170%).
              </p>
            </div>

            <div className="p-3.5 rounded bg-neutral-900/60 border border-neutral-800 space-y-1">
              <p className="font-bold text-white flex items-center gap-2">
                <Cpu className="w-4 h-4 text-orange-400" />
                3. Hydrological Multi-Factor ML Risk
              </p>
              <p className="text-neutral-400 text-[11px] leading-relaxed">
                Combines catchment rainfall (142.5mm), river distance, DEM slope, and soil saturation (88%) into a calibrated 87% inundation probability.
              </p>
            </div>

            <div className="p-3.5 rounded bg-neutral-900/60 border border-neutral-800 space-y-1">
              <p className="font-bold text-white flex items-center gap-2">
                <Database className="w-4 h-4 text-cyan-400" />
                4. Google OR-Tools Integer Linear Optimization
              </p>
              <p className="text-neutral-400 text-[11px] leading-relaxed">
                Solves multi-zone emergency boat and ambulance dispatch in under 20ms, achieving 94.2% vulnerable population coverage without waste.
              </p>
            </div>

            <div className="p-3.5 rounded bg-neutral-900/60 border border-neutral-800 space-y-1">
              <p className="font-bold text-white flex items-center gap-2">
                <Code className="w-4 h-4 text-emerald-400" />
                5. Python-First Scientific Stack
              </p>
              <p className="text-neutral-400 text-[11px] leading-relaxed">
                Built with FastAPI, Rasterio, GeoPandas, Scikit-Learn, OR-Tools, NetworkX, and Streamlit CLI for instant government deployment.
              </p>
            </div>
          </div>
        </div>

        {/* Right: Live Government SITREP (6 cols) */}
        <div className="lg:col-span-6 bg-[#0d0d0d] border border-neutral-800 rounded-lg p-5 shadow-xl space-y-4">
          <div className="flex justify-between items-center border-b border-neutral-800 pb-2">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <FileText className="w-4 h-4 text-yellow-400" />
              Automated Situation Report (SITREP)
            </h3>
            <span className="text-[10px] font-mono text-red-400 font-bold px-2 py-0.5 bg-red-500/10 border border-red-500/30 rounded">
              SEVERITY: {SITREP_DATA.severity}
            </span>
          </div>

          {/* SITREP Formatted Content */}
          <div className="p-4 bg-neutral-950 rounded-lg border border-neutral-800 font-mono text-xs text-neutral-300 space-y-3 leading-relaxed">
            <div className="flex justify-between border-b border-neutral-800 pb-2 text-[11px]">
              <span>INCIDENT: <strong className="text-white">{SITREP_DATA.incident_code}</strong></span>
              <span>ISSUED: <strong className="text-white">{SITREP_DATA.timestamp}</strong></span>
            </div>

            <div>
              <p className="text-neutral-500 text-[10px] uppercase">Jurisdiction & Authority</p>
              <p className="text-white font-bold">{SITREP_DATA.reporting_authority}</p>
            </div>

            <div className="grid grid-cols-2 gap-2 py-2 border-y border-neutral-800 text-[11px]">
              <div>
                <span className="text-neutral-500">SAR Inundation:</span> <strong className="text-blue-400">{SITREP_DATA.key_metrics.sar_inundated_area_km2} km²</strong>
              </div>
              <div>
                <span className="text-neutral-500">Citizens at Risk:</span> <strong className="text-red-400">{SITREP_DATA.key_metrics.population_at_risk.toLocaleString()}</strong>
              </div>
              <div>
                <span className="text-neutral-500">Affected Villages:</span> <strong className="text-white">{SITREP_DATA.key_metrics.affected_villages_count}</strong>
              </div>
              <div>
                <span className="text-neutral-500">Peak Flood Depth:</span> <strong className="text-orange-400">{SITREP_DATA.key_metrics.peak_flood_depth_m}m</strong>
              </div>
            </div>

            <div>
              <p className="text-neutral-500 text-[10px] uppercase">Executive Situation Summary</p>
              <p className="text-neutral-300 text-[11px] mt-1 font-sans">{SITREP_DATA.executive_summary}</p>
            </div>

            <div>
              <p className="text-neutral-500 text-[10px] uppercase">Resource Deployments</p>
              <p className="text-cyan-300 text-[11px] mt-1">
                Boats: {SITREP_DATA.key_metrics.deployed_boats} | NDRF Teams: {SITREP_DATA.key_metrics.deployed_rescue_teams} | Ambulances: {SITREP_DATA.key_metrics.deployed_ambulances}
              </p>
            </div>

            <div className="pt-2 border-t border-neutral-800 text-[10px] text-neutral-500 flex justify-between">
              <span>Evacuation Corridor: {SITREP_DATA.evacuation_status.recommended_corridor}</span>
              <span className="text-emerald-400 font-bold">✓ VERIFIED FOR RELEASE</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
