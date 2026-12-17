import React, { useState, useEffect } from 'react';
import { Radio, AlertOctagon, ShieldCheck, CheckCircle2, RefreshCw, BarChart2, ShieldAlert, Cpu } from 'lucide-react';
import { MOCK_SENSORS, SensorData } from '../data/mockData';
import { DrishtiAPI } from '../services/api';

export const SensorAnomalyInspector: React.FC = () => {
  const [sensors, setSensors] = useState<SensorData[]>(MOCK_SENSORS);
  const [selectedSensor, setSelectedSensor] = useState<SensorData>(MOCK_SENSORS[1]); // Default to #002

  useEffect(() => {
    DrishtiAPI.getSensors()
      .then((res) => {
        if (res && res.items && res.items.length > 0) {
          // If backend returns sensors, merge with existing sensor spatial metadata
          setSensors((prev) =>
            prev.map((s, idx) => {
              const matched = res.items.find((it) => it.id === s.id || it.name === s.name) || res.items[idx];
              if (matched) {
                return {
                  ...s,
                  current_level_m: matched.water_level_m || matched.level_m || s.current_level_m,
                  trust_score_pct: matched.trust_score ? Math.round(matched.trust_score * 100) : s.trust_score_pct,
                  status: (matched.status as any) || s.status
                };
              }
              return s;
            })
          );
        }
      })
      .catch(() => {});
  }, []);

  const handleIsolate = (sensorCode: string) => {
    setSensors((prev) =>
      prev.map((s) => {
        if (s.sensor_code === sensorCode) {
          const newStatus = s.status === 'ISOLATED_BY_OPERATOR' ? 'POTENTIALLY COMPROMISED' : 'ISOLATED_BY_OPERATOR';
          const updated = { ...s, status: newStatus as any };
          if (selectedSensor.sensor_code === sensorCode) {
            setSelectedSensor(updated);
          }
          return updated;
        }
        return s;
      })
    );
  };

  return (
    <div className="flex-1 p-6 bg-[#0a0a0a] overflow-y-auto select-none space-y-6">
      {/* Banner */}
      <div className="p-5 bg-[#0d0d0d] border border-neutral-800 rounded-lg shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-purple-600/20 border border-purple-500/30 flex items-center justify-center text-purple-400">
            <Radio className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-white font-display">IoT Sensor Trust & Anomaly Inspector</h2>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-500/20 border border-purple-500/40 text-purple-300 font-mono">
                Isolation Forest + Spatial Z-Score
              </span>
            </div>
            <p className="text-xs text-neutral-400">
              Detects erroneous, tampered, or physically clogged river gauges using 3-peer spatial consensus.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 font-mono text-xs text-neutral-400">
          <span>Active Nodes: <strong className="text-white">5</strong></span>
          <span>•</span>
          <span>Verified: <strong className="text-emerald-400">4</strong></span>
          <span>•</span>
          <span>Compromised: <strong className="text-red-400">1 (Isolated)</strong></span>
        </div>
      </div>

      {/* Grid: Sensor List & Deep Anomaly Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Sensor Telemetry Cards (5 cols) */}
        <div className="lg:col-span-5 bg-[#0d0d0d] border border-neutral-800 rounded-lg p-5 shadow-xl space-y-3">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-2">
            Telematic River Nodes (North East Basin Network)
          </h3>

          <div className="space-y-2">
            {sensors.map((s) => {
              const isSelected = selectedSensor.sensor_code === s.sensor_code;
              const isAnomaly = s.status === 'POTENTIALLY COMPROMISED';
              const isIsolated = s.status === 'ISOLATED_BY_OPERATOR';

              return (
                <div
                  key={s.sensor_code}
                  onClick={() => setSelectedSensor(s)}
                  className={`p-3 rounded border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-purple-600/10 border-purple-500 shadow-md'
                      : isAnomaly
                      ? 'bg-red-950/20 border-red-800/60 hover:border-red-700'
                      : isIsolated
                      ? 'bg-neutral-900/60 border-neutral-800 opacity-60'
                      : 'bg-neutral-900/40 border-neutral-800 hover:border-neutral-700'
                  }`}
                >
                  <div className="flex justify-between items-start mb-1">
                    <span className="text-xs font-bold text-white flex items-center gap-1.5">
                      <span className={`w-2 h-2 rounded-full ${
                        isAnomaly ? 'bg-red-500 animate-ping' : isIsolated ? 'bg-neutral-500' : 'bg-green-500'
                      }`} />
                      {s.name} ({s.sensor_code})
                    </span>
                    <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded ${
                      isAnomaly
                        ? 'bg-red-500/20 text-red-400 border border-red-500/40'
                        : isIsolated
                        ? 'bg-neutral-800 text-neutral-400'
                        : 'bg-green-500/20 text-green-400'
                    }`}>
                      {s.status}
                    </span>
                  </div>

                  <p className="text-[10px] text-neutral-400">{s.river}</p>

                  <div className="flex justify-between items-center mt-2 pt-2 border-t border-neutral-800/60 text-xs font-mono">
                    <span className="text-neutral-400">
                      Reading: <strong className="text-white">{s.water_level_m}m</strong>
                    </span>
                    <span className={s.trust_score_pct < 50 ? 'text-red-400 font-bold' : 'text-emerald-400'}>
                      Trust: {s.trust_score_pct}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Detailed Anomaly Inspection (7 cols) */}
        <div className="lg:col-span-7 bg-[#0d0d0d] border border-neutral-800 rounded-lg p-5 shadow-xl space-y-5">
          <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
            <div>
              <h3 className="text-sm font-bold text-white font-display">
                {selectedSensor.name} Telemetry Diagnosis
              </h3>
              <p className="text-xs text-neutral-400 font-mono">Code: {selectedSensor.sensor_code} • {selectedSensor.river}</p>
            </div>

            <button
              onClick={() => handleIsolate(selectedSensor.sensor_code)}
              className={`px-3 py-1.5 rounded text-xs font-bold font-mono transition-all uppercase tracking-wider ${
                selectedSensor.status === 'ISOLATED_BY_OPERATOR'
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                  : 'bg-red-600/90 hover:bg-red-600 text-white'
              }`}
            >
              {selectedSensor.status === 'ISOLATED_BY_OPERATOR' ? 'Re-Engage Sensor' : 'Isolate Sensor from Model'}
            </button>
          </div>

          {/* Diagnostic Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="p-3 bg-neutral-900 rounded border border-neutral-800">
              <p className="text-[10px] text-neutral-500 uppercase font-semibold">Reported Water Level</p>
              <p className="text-lg font-mono font-bold text-white mt-1">{selectedSensor.water_level_m}m</p>
              <p className="text-[10px] text-neutral-400 font-mono">Danger: {selectedSensor.danger_mark_m}m</p>
            </div>

            <div className="p-3 bg-neutral-900 rounded border border-neutral-800">
              <p className="text-[10px] text-neutral-500 uppercase font-semibold">Peer Nodes Mean</p>
              <p className="text-lg font-mono font-bold text-cyan-400 mt-1">{selectedSensor.neighbor_mean_m}m</p>
              <p className="text-[10px] text-neutral-400 font-mono">3 Adjacent Gauges</p>
            </div>

            <div className="p-3 bg-neutral-900 rounded border border-neutral-800">
              <p className="text-[10px] text-neutral-500 uppercase font-semibold">Statistical Z-Score</p>
              <p className={`text-lg font-mono font-bold mt-1 ${selectedSensor.statistical_z_score > 3.0 ? 'text-red-400' : 'text-emerald-400'}`}>
                {selectedSensor.statistical_z_score} σ
              </p>
              <p className="text-[10px] text-neutral-400 font-mono">Threshold: 3.0 σ</p>
            </div>

            <div className="p-3 bg-neutral-900 rounded border border-neutral-800">
              <p className="text-[10px] text-neutral-500 uppercase font-semibold">Calculated Trust</p>
              <p className={`text-lg font-mono font-bold mt-1 ${selectedSensor.trust_score_pct < 50 ? 'text-red-400' : 'text-emerald-400'}`}>
                {selectedSensor.trust_score_pct}%
              </p>
              <p className="text-[10px] text-neutral-400 font-mono">Isolation Forest ML</p>
            </div>
          </div>

          {/* Peer Spatial Comparison Visualizer */}
          <div className="p-4 bg-neutral-900/60 rounded border border-neutral-800 space-y-3">
            <p className="text-xs font-bold text-neutral-300 uppercase tracking-wider">
              Spatial Neighborhood Peer Comparison (Barak & Jaintia Catchment)
            </p>
            <div className="space-y-2 text-xs font-mono">
              <div className="flex items-center justify-between">
                <span className="text-neutral-400">Node SEN-NE-001 (Umiam Spillway Node)</span>
                <span className="text-white">6.4m (Normal)</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded bg-red-950/40 border border-red-800/60">
                <span className="text-red-300 font-bold">Node SEN-NE-002 (Sonapur NH6 Station - Current)</span>
                <span className="text-red-400 font-bold">13.8m (+170% Anomaly Spike)</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-neutral-400">Node SEN-NE-003 (Saraighat Brahmaputra)</span>
                <span className="text-white">49.8m (Normal)</span>
              </div>
            </div>
          </div>

          {/* AI Diagnostic Findings */}
          <div className="space-y-2">
            <p className="text-xs font-bold text-neutral-300 uppercase tracking-wider">
              Multi-Source Verification Findings
            </p>
            <div className="space-y-1.5">
              {selectedSensor.findings.map((f, i) => (
                <div key={i} className="flex items-start gap-2 text-xs text-neutral-300 bg-neutral-900/40 p-2 rounded border border-neutral-800">
                  <ShieldAlert className="w-3.5 h-3.5 text-orange-400 shrink-0 mt-0.5" />
                  <span>{f}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
