import React, { useState } from 'react';
import { Satellite, Sliders, CheckCircle2, Play, Download, Sparkles, Layers, ShieldCheck, ArrowRight } from 'lucide-react';
import { SAR_PIPELINE_STAGES } from '../data/mockData';

export const SatelliteModule: React.FC = () => {
  const [sliderPosition, setSliderPosition] = useState<number>(50);
  const [activeThreshold, setActiveThreshold] = useState<number>(-16.4);
  const [activeStage, setActiveStage] = useState<number>(8);
  const [isRunningPipeline, setIsRunningPipeline] = useState<boolean>(false);

  const handleRunPipeline = () => {
    setIsRunningPipeline(true);
    setActiveStage(1);
    const interval = setInterval(() => {
      setActiveStage((prev) => {
        if (prev >= 8) {
          clearInterval(interval);
          setIsRunningPipeline(false);
          return 8;
        }
        return prev + 1;
      });
    }, 400);
  };

  return (
    <div className="flex-1 p-6 bg-[#0a0a0a] overflow-y-auto select-none space-y-6">
      {/* Top Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-5 bg-[#0d0d0d] border border-neutral-800 rounded-lg shadow-xl">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
            <Satellite className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-white font-display">Copernicus Sentinel-1 SAR Processor</h2>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-500/20 border border-blue-500/40 text-blue-300 font-mono">
                C-BAND (5.405 GHz)
              </span>
            </div>
            <p className="text-xs text-neutral-400">
              All-weather radar flood change detection through cloud cover and precipitation.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleRunPipeline}
            disabled={isRunningPipeline}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-bold font-mono rounded uppercase tracking-wider transition-all shadow-lg shadow-blue-600/20"
          >
            {isRunningPipeline ? (
              <>
                <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                <span>Executing Pipeline...</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Re-Execute SAR Pipeline</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Grid: Before/After Comparison & Pipeline Stepper */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Dual Satellite Comparison (7 cols) */}
        <div className="lg:col-span-7 bg-[#0d0d0d] border border-neutral-800 rounded-lg p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Layers className="w-4 h-4 text-blue-400" />
              Interactive SAR Change Comparison
            </h3>
            <span className="text-[11px] font-mono text-neutral-400">
              Drag Slider to Reveal Inundation
            </span>
          </div>

          {/* Interactive Split Viewer Container */}
          <div className="relative w-full h-[380px] rounded-lg overflow-hidden border border-neutral-800 select-none bg-black">
            {/* Pre-Flood Image (Underneath) */}
            <div className="absolute inset-0 bg-[#0a192f] flex flex-col items-center justify-center p-6 text-center">
              <div className="w-full h-full flex flex-col justify-between p-4 bg-gradient-to-b from-blue-950/40 to-black/80 rounded border border-blue-900/30">
                <div className="flex justify-between items-start">
                  <span className="text-xs font-bold px-2 py-1 bg-black/80 text-blue-300 rounded font-mono border border-blue-800/40">
                    PRE-MONSOON (15 MAY 2026)
                  </span>
                  <span className="text-[10px] font-mono text-neutral-400">16.7 km² Permanent Water</span>
                </div>
                <div className="my-auto space-y-2">
                  <p className="text-sm font-mono text-neutral-400">Normal riverbeds of Brahmaputra, Barak, and Imphal rivers</p>
                  <p className="text-xs text-neutral-500 font-mono">Backscatter mean: -12.4 dB (dry soil / vegetation)</p>
                </div>
                <div className="flex justify-between text-[10px] font-mono text-neutral-500">
                  <span>Pass: Descending Orbit 142</span>
                  <span>Sensor: Sentinel-1A GRD</span>
                </div>
              </div>
            </div>

            {/* Post-Flood Inundated Overlay (Clipped by slider position) */}
            <div
              className="absolute inset-0 bg-blue-950/90 border-r-2 border-cyan-400 overflow-hidden flex flex-col justify-between p-4 text-center"
              style={{ width: `${sliderPosition}%` }}
            >
              <div className="w-[600px] h-full flex flex-col justify-between text-left p-2">
                <div className="flex justify-between items-start">
                  <span className="text-xs font-bold px-2 py-1 bg-blue-600 text-white rounded font-mono shadow-md">
                    POST-EVENT FLOOD SAR (24 OCT 2026)
                  </span>
                </div>
                <div className="my-auto space-y-1">
                  <div className="inline-block px-3 py-1 bg-red-600/90 text-white font-mono text-xs font-bold rounded">
                    +24.6 km² NET INUNDATION DETECTED
                  </div>
                  <p className="text-xs text-cyan-200 font-mono">Specular backscatter drop to -18.2 dB across riparian zones.</p>
                </div>
                <div className="flex justify-between text-[10px] font-mono text-cyan-300">
                  <span>VV Backscatter: -18.2 dB</span>
                  <span>Flood Extent: 42.8 km²</span>
                </div>
              </div>
            </div>

            {/* Range Input Overlay for Dragging */}
            <input
              type="range"
              min="0"
              max="100"
              value={sliderPosition}
              onChange={(e) => setSliderPosition(Number(e.target.value))}
              className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-20"
            />

            {/* Divider Handle Visual Indicator */}
            <div
              className="absolute top-0 bottom-0 pointer-events-none flex items-center justify-center z-10"
              style={{ left: `calc(${sliderPosition}% - 12px)` }}
            >
              <div className="w-6 h-6 rounded-full bg-cyan-400 text-black font-black text-xs flex items-center justify-center shadow-lg border-2 border-white">
                ↔
              </div>
            </div>
          </div>

          {/* Threshold Tuning Controls */}
          <div className="p-4 bg-neutral-900/50 rounded-lg border border-neutral-800 space-y-3">
            <div className="flex justify-between items-center text-xs">
              <span className="font-bold text-neutral-300 flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-blue-400" />
                Otsu Automated Backscatter Threshold (dB)
              </span>
              <span className="font-mono text-cyan-400 font-bold">{activeThreshold} dB</span>
            </div>
            <input
              type="range"
              min="-22"
              max="-12"
              step="0.2"
              value={activeThreshold}
              onChange={(e) => setActiveThreshold(Number(e.target.value))}
              className="w-full accent-blue-500 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] font-mono text-neutral-500">
              <span>-22 dB (Strict Water Only)</span>
              <span className="text-cyan-400 font-bold">Otsu Calibrated: -16.4 dB</span>
              <span>-12 dB (Saturated Soils)</span>
            </div>
          </div>
        </div>

        {/* Right: 8-Stage Pipeline Stepper (5 cols) */}
        <div className="lg:col-span-5 bg-[#0d0d0d] border border-neutral-800 rounded-lg p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              8-Stage Verification Pipeline
            </h3>
            <span className="text-[10px] font-mono px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded">
              STAGE {activeStage}/8
            </span>
          </div>

          <div className="space-y-2">
            {SAR_PIPELINE_STAGES.map((stage) => {
              const isPassed = stage.id <= activeStage;
              const isCurrent = stage.id === activeStage;

              return (
                <div
                  key={stage.id}
                  className={`p-2.5 rounded border transition-all text-xs ${
                    isCurrent
                      ? 'bg-blue-600/10 border-blue-500 text-white'
                      : isPassed
                      ? 'bg-neutral-900/60 border-neutral-800 text-neutral-300'
                      : 'bg-neutral-950 border-neutral-900 text-neutral-600 opacity-60'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold flex items-center gap-2">
                      <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-mono font-black ${
                        isCurrent
                          ? 'bg-blue-500 text-white'
                          : isPassed
                          ? 'bg-emerald-600 text-white'
                          : 'bg-neutral-800 text-neutral-500'
                      }`}>
                        {stage.id}
                      </span>
                      {stage.name}
                    </span>
                    <span className="text-[10px] font-mono">
                      {isPassed ? 'VERIFIED' : 'PENDING'}
                    </span>
                  </div>
                  <p className="text-[11px] text-neutral-400 pl-6 leading-relaxed">
                    {stage.desc}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="pt-2 border-t border-neutral-800">
            <div className="flex justify-between items-center text-xs text-neutral-400 font-mono">
              <span>GeoJSON Export Ready</span>
              <span className="text-emerald-400 font-bold">16 Vector Polygons (42.8 km²)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
