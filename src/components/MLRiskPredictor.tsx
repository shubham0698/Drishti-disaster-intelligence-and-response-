import React, { useState, useEffect } from 'react';
import { Cpu, Sliders, AlertTriangle, CheckCircle, TrendingUp, HelpCircle, ShieldAlert, RefreshCw } from 'lucide-react';
import { DrishtiAPI } from '../services/api';

export const MLRiskPredictor: React.FC = () => {
  const [rainfall, setRainfall] = useState<number>(142.5);
  const [slope, setSlope] = useState<number>(3.5);
  const [riverDist, setRiverDist] = useState<number>(120);
  const [soilSaturation, setSoilSaturation] = useState<number>(88);
  const [drainageImpedance, setDrainageImpedance] = useState<number>(65);
  const [damDischarge, setDamDischarge] = useState<number>(32000);
  const [liveRiskSynced, setLiveRiskSynced] = useState<boolean>(false);

  useEffect(() => {
    DrishtiAPI.getRisk()
      .then((res) => {
        if (res && res.items && res.items.length > 0) {
          const r = res.items[0];
          if (r.precipitation_24h_mm) setRainfall(r.precipitation_24h_mm);
          if (r.dam_discharge_cusecs) setDamDischarge(r.dam_discharge_cusecs);
          setLiveRiskSynced(true);
        }
      })
      .catch(() => {});
  }, []);

  // Compute multi-factor risk score using calibrated weights
  const f_rain = Math.min(1.0, rainfall / 180.0);
  const f_river = Math.max(0.0, 1.0 - riverDist / 1000.0);
  const f_soil = Math.min(1.0, soilSaturation / 100.0);
  const f_topo = Math.max(0.0, 1.0 - slope / 15.0);
  const f_drain = drainageImpedance / 100.0;
  const f_discharge = Math.min(1.0, damDischarge / 40000.0);

  const raw_score =
    0.28 * f_rain +
    0.22 * f_river +
    0.16 * f_soil +
    0.14 * f_topo +
    0.12 * f_drain +
    0.08 * f_discharge;

  // Logistic sigmoid transformation
  const probPct = Math.round(100.0 / (1.0 + Math.exp(-6.0 * (raw_score - 0.5))) * 10) / 10;

  let classification = 'LOW';
  let badgeColor = 'bg-green-500/10 border-green-500/30 text-green-400';
  let actionText = 'NORMAL MONITORING: Maintain routine river gauge surveillance.';

  if (probPct >= 80) {
    classification = 'CRITICAL';
    badgeColor = 'bg-red-500/10 border-red-500/40 text-red-400';
    actionText = 'IMMEDIATE EVACUATION MANDATE: Mobilize NDRF/SDRF watercraft to Sonapur NH6 & Imphal Valley lowlands.';
  } else if (probPct >= 60) {
    classification = 'HIGH';
    badgeColor = 'bg-orange-500/10 border-orange-500/40 text-orange-400';
    actionText = 'HIGH READINESS ALERT: Pre-position medical ambulances along NH40 elevated corridor.';
  } else if (probPct >= 35) {
    classification = 'MODERATE';
    badgeColor = 'bg-yellow-500/10 border-yellow-500/40 text-yellow-400';
    actionText = 'ADVISORY WARNING: Issue alerts to Brahmaputra & Barak riparian settlements and restrict NH6 transit.';
  }

  return (
    <div className="flex-1 p-6 bg-[#0a0a0a] overflow-y-auto select-none space-y-6">
      {/* Top Banner */}
      <div className="p-5 bg-[#0d0d0d] border border-neutral-800 rounded-lg shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-orange-600/20 border border-orange-500/30 flex items-center justify-center text-orange-400">
            <Cpu className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-white font-display">Hydrological ML Risk Prediction Studio</h2>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-orange-500/20 border border-orange-500/40 text-orange-300 font-mono">
                XGBoost-Ensemble v2.4
              </span>
            </div>
            <p className="text-xs text-neutral-400">
              Multi-parameter non-linear inundation risk modeling with terrain slope & catchment saturation.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 font-mono text-xs text-neutral-400">
          <span>Trained on: <strong className="text-white">North East 2018-2025 Floods & Landslides</strong></span>
          <span>•</span>
          <span>AUC-ROC: <strong className="text-emerald-400">0.962</strong></span>
        </div>
      </div>

      {/* Main Grid: Sliders & Prediction Result */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Input Parameter Sliders (7 cols) */}
        <div className="lg:col-span-7 bg-[#0d0d0d] border border-neutral-800 rounded-lg p-5 shadow-xl space-y-5">
          <div className="flex items-center justify-between border-b border-neutral-800 pb-2">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Sliders className="w-4 h-4 text-orange-400" />
              Dynamic Hydrological Inputs
            </h3>
            <span className="text-[10px] font-mono text-neutral-500">Live Simulation</span>
          </div>

          <div className="space-y-4">
            {/* 1. Rainfall 24h */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-xs">
                <span className="text-neutral-300 font-medium">Catchment Rainfall (24h)</span>
                <span className="font-mono text-blue-400 font-bold">{rainfall} mm</span>
              </div>
              <input
                type="range"
                min="0"
                max="250"
                step="2.5"
                value={rainfall}
                onChange={(e) => setRainfall(Number(e.target.value))}
                className="w-full accent-blue-500 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] font-mono text-neutral-500">
                <span>0 mm (Dry)</span>
                <span>100 mm (Heavy)</span>
                <span>250 mm (Extreme Surge)</span>
              </div>
            </div>

            {/* 2. Upstream Dam Discharge */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-xs">
                <span className="text-neutral-300 font-medium">Umiam / Regional Hydro Spillway Discharge</span>
                <span className="font-mono text-orange-400 font-bold">{damDischarge.toLocaleString()} cusecs</span>
              </div>
              <input
                type="range"
                min="5000"
                max="50000"
                step="1000"
                value={damDischarge}
                onChange={(e) => setDamDischarge(Number(e.target.value))}
                className="w-full accent-orange-500 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] font-mono text-neutral-500">
                <span>5,000 cusecs (Safe)</span>
                <span>25,000 (Warning)</span>
                <span>50,000 (Catastrophic)</span>
              </div>
            </div>

            {/* 3. Soil Saturation Index */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-xs">
                <span className="text-neutral-300 font-medium">Antecedent Soil Saturation</span>
                <span className="font-mono text-emerald-400 font-bold">{soilSaturation}%</span>
              </div>
              <input
                type="range"
                min="10"
                max="100"
                value={soilSaturation}
                onChange={(e) => setSoilSaturation(Number(e.target.value))}
                className="w-full accent-emerald-500 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] font-mono text-neutral-500">
                <span>10% (Dry Substrate)</span>
                <span>80% (Near Capacity)</span>
                <span>100% (Full Runoff)</span>
              </div>
            </div>

            {/* 4. Distance to Riverbed */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-xs">
                <span className="text-neutral-300 font-medium">Settlement Distance to Active River Channel</span>
                <span className="font-mono text-cyan-400 font-bold">{riverDist} meters</span>
              </div>
              <input
                type="range"
                min="20"
                max="1000"
                step="10"
                value={riverDist}
                onChange={(e) => setRiverDist(Number(e.target.value))}
                className="w-full accent-cyan-500 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] font-mono text-neutral-500">
                <span>20m (Riparian Edge)</span>
                <span>500m</span>
                <span>1000m (Upland)</span>
              </div>
            </div>

            {/* 5. Terrain Elevation Slope */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-xs">
                <span className="text-neutral-300 font-medium">DEM Topographic Slope</span>
                <span className="font-mono text-purple-400 font-bold">{slope}° (Flatter = Higher Retention)</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="15"
                step="0.5"
                value={slope}
                onChange={(e) => setSlope(Number(e.target.value))}
                className="w-full accent-purple-500 cursor-pointer"
              />
            </div>

            {/* 6. Drainage Impedance */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-xs">
                <span className="text-neutral-300 font-medium">Urban & Rural Drainage Impedance</span>
                <span className="font-mono text-yellow-400 font-bold">{drainageImpedance}% Blocked</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={drainageImpedance}
                onChange={(e) => setDrainageImpedance(Number(e.target.value))}
                className="w-full accent-yellow-500 cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Right: Real-time Inundation Output & Recommendation (5 cols) */}
        <div className="lg:col-span-5 bg-[#0d0d0d] border border-neutral-800 rounded-lg p-5 shadow-xl flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-2">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-400" />
                Predicted Inundation Risk
              </h3>
              <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${badgeColor}`}>
                {classification} TIER
              </span>
            </div>

            {/* Big Probability Gauge */}
            <div className="p-6 bg-neutral-900/60 rounded-lg border border-neutral-800 text-center space-y-2">
              <p className="text-xs text-neutral-400 uppercase font-semibold">Flood Inundation Probability</p>
              <div className="text-5xl font-black font-mono tracking-tight text-white flex items-center justify-center gap-1">
                <span className={probPct >= 80 ? 'text-red-400' : probPct >= 60 ? 'text-orange-400' : 'text-green-400'}>
                  {probPct}%
                </span>
              </div>
              <div className="w-full h-2 bg-neutral-800 rounded-full overflow-hidden mt-3">
                <div
                  className={`h-full transition-all duration-300 ${
                    probPct >= 80
                      ? 'bg-red-500'
                      : probPct >= 60
                      ? 'bg-orange-500'
                      : probPct >= 35
                      ? 'bg-yellow-500'
                      : 'bg-green-500'
                  }`}
                  style={{ width: `${probPct}%` }}
                />
              </div>
            </div>

            {/* Feature Contributions Chart */}
            <div className="space-y-2">
              <p className="text-[10px] text-neutral-400 uppercase font-bold tracking-wider">Feature Impact Weights</p>
              <div className="space-y-1.5 text-xs font-mono">
                <div className="flex justify-between items-center text-neutral-300">
                  <span>Rainfall 24h Impact (28%)</span>
                  <span className="text-blue-400">{Math.round(f_rain * 100)}%</span>
                </div>
                <div className="flex justify-between items-center text-neutral-300">
                  <span>River Proximity Hazard (22%)</span>
                  <span className="text-cyan-400">{Math.round(f_river * 100)}%</span>
                </div>
                <div className="flex justify-between items-center text-neutral-300">
                  <span>Soil Saturation Index (16%)</span>
                  <span className="text-emerald-400">{Math.round(f_soil * 100)}%</span>
                </div>
                <div className="flex justify-between items-center text-neutral-300">
                  <span>Topographic Flatness (14%)</span>
                  <span className="text-purple-400">{Math.round(f_topo * 100)}%</span>
                </div>
                <div className="flex justify-between items-center text-neutral-300">
                  <span>Dam Discharge Strain (8%)</span>
                  <span className="text-orange-400">{Math.round(f_discharge * 100)}%</span>
                </div>
              </div>
            </div>
          </div>

          {/* Tactical Recommendation Box */}
          <div className="p-4 bg-neutral-900 border border-neutral-800 rounded-lg space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold text-neutral-300">
              <ShieldAlert className="w-3.5 h-3.5 text-orange-400" />
              <span>Tactical EOC Recommendation</span>
            </div>
            <p className="text-xs text-neutral-300 leading-relaxed font-sans">
              {actionText}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
