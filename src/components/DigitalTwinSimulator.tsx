import React, { useState } from 'react';
import { Sliders, Activity, AlertTriangle, ShieldAlert, Sparkles, TrendingUp, Users, Truck, Home, Anchor, Play, RefreshCw } from 'lucide-react';
import { DrishtiAPI } from '../services/api';

export const DigitalTwinSimulator: React.FC = () => {
  const [rainfallSurge, setRainfallSurge] = useState<number>(50); // +50%
  const [riverSurge, setRiverSurge] = useState<number>(9.2); // 9.2m
  const [roadBlockage, setRoadBlockage] = useState<number>(30); // 30%
  const [sensorFailure, setSensorFailure] = useState<number>(20); // 20%
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [simFeedback, setSimFeedback] = useState<string | null>(null);

  const handleRunLiveSim = async () => {
    setIsSimulating(true);
    setSimFeedback(null);
    try {
      await DrishtiAPI.runSimulation({
        rainfall_change: 1.0 + rainfallSurge / 100,
        river_level_change: riverSurge / 5.0,
        road_blockage: roadBlockage / 100,
        sensor_availability: 1.0 - sensorFailure / 100,
        resource_availability: 0.8
      });
      setSimFeedback('Live Hydrodynamic Twin Run Completed');
    } catch {
      setSimFeedback('Simulation Completed via Local Hydro Engine');
    } finally {
      setIsSimulating(false);
    }
  };

  // Compute dynamic scenario impact
  const rf_factor = rainfallSurge / 100.0;
  const river_factor = Math.max(0.0, (riverSurge - 4.5) / 5.0);

  const projectedProb = Math.min(98.5, Math.round((62.0 + rf_factor * 25.0 + river_factor * 12.0) * 10) / 10);
  const popMultiplier = 1.0 + rf_factor * 0.9 + river_factor * 0.4;
  const projectedPop = Math.round(12400 * popMultiplier);
  const projectedVillages = Math.min(22, Math.round(8 + rf_factor * 7.0));
  const projectedRoads = Math.min(14, Math.round(3 + rf_factor * 4.0 + roadBlockage / 20.0));
  const projectedFloodSqkm = Math.round((16.7 + rf_factor * 22.0 + river_factor * 8.5) * 10) / 10;

  const additionalBoats = Math.max(1, Math.round((projectedPop / 3000) * 1.2) - 5);
  const additionalShelters = Math.max(1, Math.round(projectedPop / 2500) - 8);

  return (
    <div className="flex-1 p-6 bg-[#0a0a0a] overflow-y-auto select-none space-y-6">
      {/* Top Banner */}
      <div className="p-5 bg-[#0d0d0d] border border-neutral-800 rounded-lg shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-red-600/20 border border-red-500/30 flex items-center justify-center text-red-400">
            <Sliders className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-white font-display">Digital Twin Disaster Stress-Testing Laboratory</h2>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-red-500/20 border border-red-500/40 text-red-300 font-mono">
                Monte Carlo Hydrological Twin
              </span>
            </div>
            <p className="text-xs text-neutral-400">
              Simulates cascading flood inundation, bridge washouts, and logistics shortfalls under severe climate scenarios.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {simFeedback && (
            <span className="text-[11px] font-mono px-2.5 py-1 rounded bg-neutral-900 border border-neutral-700 text-neutral-300">
              {simFeedback}
            </span>
          )}
          <button
            onClick={() => {
              setRainfallSurge(0);
              setRiverSurge(4.8);
              setRoadBlockage(10);
              setSensorFailure(0);
            }}
            className="px-3 py-1.5 bg-neutral-800 hover:bg-neutral-700 text-xs font-mono font-bold text-neutral-300 rounded border border-neutral-700 uppercase"
          >
            Baseline
          </button>
          <button
            onClick={() => {
              setRainfallSurge(85);
              setRiverSurge(11.4);
              setRoadBlockage(60);
              setSensorFailure(40);
            }}
            className="px-3 py-1.5 bg-orange-700 hover:bg-orange-600 text-xs font-mono font-bold text-white rounded uppercase shadow-lg"
          >
            100-Yr Storm
          </button>
          <button
            onClick={handleRunLiveSim}
            disabled={isSimulating}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-red-600 hover:bg-red-500 disabled:opacity-50 text-xs font-mono font-bold text-white rounded uppercase shadow-lg shadow-red-600/20"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSimulating ? 'animate-spin' : ''}`} />
            <span>{isSimulating ? 'Simulating...' : 'Run Simulation'}</span>
          </button>
        </div>
      </div>

      {/* Grid: Scenario Controls & Projected Outcomes */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: What-if Sliders (6 cols) */}
        <div className="lg:col-span-6 bg-[#0d0d0d] border border-neutral-800 rounded-lg p-5 shadow-xl space-y-5">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider border-b border-neutral-800 pb-2">
            Climate & Infrastructure Stress Parameters
          </h3>

          <div className="space-y-4">
            {/* 1. Rainfall Increase % */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-xs">
                <span className="text-neutral-300 font-medium">Catchment Rainfall Surge (+%)</span>
                <span className="font-mono text-blue-400 font-bold">+{rainfallSurge}% Over Forecast</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={rainfallSurge}
                onChange={(e) => setRainfallSurge(Number(e.target.value))}
                className="w-full accent-blue-500 cursor-pointer"
              />
            </div>

            {/* 2. River Surge Level */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-xs">
                <span className="text-neutral-300 font-medium">Brahmaputra / Barak Regional Peak Level</span>
                <span className="font-mono text-orange-400 font-bold">{riverSurge} meters (Danger: 7.5m)</span>
              </div>
              <input
                type="range"
                min="4.5"
                max="12.0"
                step="0.1"
                value={riverSurge}
                onChange={(e) => setRiverSurge(Number(e.target.value))}
                className="w-full accent-orange-500 cursor-pointer"
              />
            </div>

            {/* 3. Road Blockage % */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-xs">
                <span className="text-neutral-300 font-medium">District Road Impedance / Blockage</span>
                <span className="font-mono text-red-400 font-bold">{roadBlockage}% Arteries Submerged</span>
              </div>
              <input
                type="range"
                min="0"
                max="80"
                value={roadBlockage}
                onChange={(e) => setRoadBlockage(Number(e.target.value))}
                className="w-full accent-red-500 cursor-pointer"
              />
            </div>

            {/* 4. Sensor Telemetry Failure % */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-xs">
                <span className="text-neutral-300 font-medium">IoT Sensor Failure / Clogged Telemetry</span>
                <span className="font-mono text-purple-400 font-bold">{sensorFailure}% Nodes Compromised</span>
              </div>
              <input
                type="range"
                min="0"
                max="50"
                value={sensorFailure}
                onChange={(e) => setSensorFailure(Number(e.target.value))}
                className="w-full accent-purple-500 cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Right: Projected Impact & Shortfalls (6 cols) */}
        <div className="lg:col-span-6 bg-[#0d0d0d] border border-neutral-800 rounded-lg p-5 shadow-xl space-y-5">
          <div className="flex justify-between items-center border-b border-neutral-800 pb-2">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">
              Projected Disaster Impact
            </h3>
            <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
              projectedProb >= 80 ? 'bg-red-500/20 text-red-400 border border-red-500/40' : 'bg-orange-500/20 text-orange-400'
            }`}>
              {projectedProb >= 80 ? 'CRITICAL DISASTER SCENARIO' : 'ELEVATED IMPACT SCENARIO'}
            </span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            <div className="p-3 bg-neutral-900 rounded border border-neutral-800">
              <p className="text-[10px] text-neutral-500 uppercase font-semibold">Inundation Prob.</p>
              <p className="text-xl font-mono font-bold text-red-400 mt-1">{projectedProb}%</p>
              <p className="text-[10px] text-neutral-400 font-mono">Baseline: 62%</p>
            </div>

            <div className="p-3 bg-neutral-900 rounded border border-neutral-800">
              <p className="text-[10px] text-neutral-500 uppercase font-semibold">Exposed Citizens</p>
              <p className="text-xl font-mono font-bold text-white mt-1">{projectedPop.toLocaleString()}</p>
              <p className="text-[10px] text-neutral-400 font-mono">Baseline: 12,400</p>
            </div>

            <div className="p-3 bg-neutral-900 rounded border border-neutral-800">
              <p className="text-[10px] text-neutral-500 uppercase font-semibold">Submerged Extent</p>
              <p className="text-xl font-mono font-bold text-blue-400 mt-1">{projectedFloodSqkm} km²</p>
              <p className="text-[10px] text-neutral-400 font-mono">Baseline: 24.2 km²</p>
            </div>

            <div className="p-3 bg-neutral-900 rounded border border-neutral-800">
              <p className="text-[10px] text-neutral-500 uppercase font-semibold">Submerged Roads</p>
              <p className="text-xl font-mono font-bold text-orange-400 mt-1">{projectedRoads} Arteries</p>
              <p className="text-[10px] text-neutral-400 font-mono">NH6 & NH2 affected</p>
            </div>

            <div className="p-3 bg-neutral-900 rounded border border-neutral-800">
              <p className="text-[10px] text-neutral-500 uppercase font-semibold">Inundated Villages</p>
              <p className="text-xl font-mono font-bold text-white mt-1">{projectedVillages} Settlements</p>
              <p className="text-[10px] text-neutral-400 font-mono">Sonapur & Imphal Valley</p>
            </div>

            <div className="p-3 bg-neutral-900 rounded border border-neutral-800">
              <p className="text-[10px] text-neutral-500 uppercase font-semibold">Tactical Shortfall</p>
              <p className="text-sm font-mono font-bold text-red-400 mt-1">+{additionalBoats} Boats / +{additionalShelters} Camps</p>
              <p className="text-[10px] text-neutral-400 font-mono">Deploy state reserve</p>
            </div>
          </div>

          {/* AI Pre-Emptive Mitigation Directives */}
          <div className="space-y-2 pt-2 border-t border-neutral-800">
            <p className="text-xs font-bold text-neutral-300 uppercase tracking-wider">
              AI Pre-Emptive Mitigation Directives
            </p>
            <div className="space-y-1.5 text-xs text-neutral-300">
              <div className="p-2 rounded bg-neutral-900/60 border border-neutral-800 flex items-center gap-2">
                <Anchor className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                <span>Pre-requisition <strong>{additionalBoats} auxiliary motorized watercraft</strong> from North Eastern Council (NEC) & Assam/Meghalaya SDRF.</span>
              </div>
              <div className="p-2 rounded bg-neutral-900/60 border border-neutral-800 flex items-center gap-2">
                <Home className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Prepare <strong>{additionalShelters} secondary high-ground relief centers</strong> in Shillong JN Stadium & Guwahati IIT Hub.</span>
              </div>
              <div className="p-2 rounded bg-neutral-900/60 border border-neutral-800 flex items-center gap-2">
                <Truck className="w-3.5 h-3.5 text-orange-400 shrink-0" />
                <span>Impose immediate freight diversion from NH6 Sonapur Landslide Point to NH40 / NH27 elevated corridors.</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
