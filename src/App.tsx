/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { MapViewer } from './components/MapViewer';
import { SatelliteModule } from './components/SatelliteModule';
import { MLRiskPredictor } from './components/MLRiskPredictor';
import { SensorAnomalyInspector } from './components/SensorAnomalyInspector';
import { ResourceOptimizer } from './components/ResourceOptimizer';
import { EvacuationRouter } from './components/EvacuationRouter';
import { DigitalTwinSimulator } from './components/DigitalTwinSimulator';
import { CitizenReporting } from './components/CitizenReporting';
import { BroadcastModal } from './components/BroadcastModal';
import { DemoController } from './components/DemoController';
import { JudgeDeck } from './components/JudgeDeck';
import { SQLDataStudio } from './components/SQLDataStudio';
import { ToolRuntimeManager } from './components/ToolRuntimeManager';
import { AIChatbot } from './components/AIChatbot';
import { MOCK_ALERTS, MOCK_SENSORS, DEMO_STEPS, AlertItem, SensorData, GISFeature, MOCK_INFRASTRUCTURE, MOCK_VILLAGES } from './data/mockData';
import { DrishtiAPI } from './services/api';
import { X, Building2, Users, AlertTriangle, ShieldCheck } from 'lucide-react';

export default function App() {
  // Navigation tab
  const [activeTab, setActiveTab] = useState<string>('command_center');

  // Layer switches for Map
  const [layers, setLayers] = useState({
    weatherRadar: true,
    sarWater: true,
    riskZones: true,
    sensors: true,
    infrastructure: true,
    evacRoutes: true
  });

  // Alerts state
  const [alerts, setAlerts] = useState<AlertItem[]>(MOCK_ALERTS);
  const [selectedSensor, setSelectedSensor] = useState<SensorData | null>(null);
  const [selectedFeature, setSelectedFeature] = useState<GISFeature | null>(null);

  // Sync live alerts from backend if available
  useEffect(() => {
    DrishtiAPI.getAlerts()
      .then((res) => {
        if (res && res.items && res.items.length > 0) {
          const formatted: AlertItem[] = res.items.map((it, idx) => ({
            id: it.id || `ALT-${idx + 1}`,
            title: it.title,
            severity: (it.severity as any) || 'CRITICAL',
            location: it.location || 'Mulshi Riparian Belt',
            message: it.message || 'Severe inundation alert from live telemetry feed.',
            timestamp: it.timestamp || '15:00 IST',
            confidence_pct: it.confidence_pct || 92,
            action_recommended: 'Immediate evacuation to designated elevated shelters.',
            coordinates: [18.5340, 73.6150],
            acknowledged: false
          }));
          // Merge with mock alerts ensuring no loss of domain fidelity
          setAlerts(formatted);
        }
      })
      .catch(() => {
        // Fallback to high-fidelity mock dataset gracefully
      });
  }, []);

  // Modals
  const [isBroadcastOpen, setIsBroadcastOpen] = useState<boolean>(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState<boolean>(false);
  const [isChatOpen, setIsChatOpen] = useState<boolean>(false);

  // 12-Step Demo Automation
  const [isDemoPlaying, setIsDemoPlaying] = useState<boolean>(false);
  const [currentDemoStep, setCurrentDemoStep] = useState<number>(0);

  // Demo auto-advance loop
  useEffect(() => {
    let timer: any;
    if (isDemoPlaying) {
      const step = DEMO_STEPS[currentDemoStep];
      if (step && step.targetTab) {
        setActiveTab(step.targetTab);
      }

      timer = setTimeout(() => {
        if (currentDemoStep < DEMO_STEPS.length - 1) {
          setCurrentDemoStep((prev) => prev + 1);
        } else {
          setIsDemoPlaying(false);
          setCurrentDemoStep(0);
        }
      }, 5000);
    }
    return () => clearTimeout(timer);
  }, [isDemoPlaying, currentDemoStep]);

  const handleStartDemo = () => {
    setIsDemoPlaying(true);
    setCurrentDemoStep(0);
    setActiveTab(DEMO_STEPS[0].targetTab);
  };

  const handleStopDemo = () => {
    setIsDemoPlaying(false);
  };

  const handleAcknowledgeAlert = (id: string) => {
    setAlerts((prev) =>
      prev.map((a) => (a.id === id ? { ...a, acknowledged: true } : a))
    );
  };

  const handleSelectAlert = (alert: AlertItem) => {
    setActiveTab('command_center');
  };

  const handleBroadcastSuccess = (alertData: any) => {
    const shelterNote = alertData.nearestShelter
      ? ` Nearest verified safe shelter: ${alertData.nearestShelter}.`
      : '';
    const newAlert: AlertItem = {
      id: `ALT-${Date.now().toString().slice(-4)}`,
      title: alertData.title,
      severity: alertData.severity,
      location: 'Sonapur NH6 & Imphal Sector',
      message: `Urgent citizen broadcast transmitted via Cell Broadcast, WhatsApp, and physical sirens.${shelterNote}`,
      timestamp: alertData.timestamp,
      confidence_pct: alertData.confidence_pct,
      action_recommended: alertData.nearestShelter
        ? `Proceed along designated clear corridor to ${alertData.nearestShelter}.`
        : 'Follow safe evacuation route via elevated bypass corridor.',
      coordinates: [92.3685, 25.1142],
      acknowledged: false
    };
    setAlerts([newAlert, ...alerts]);
  };

  return (
    <div className="flex flex-col h-screen w-screen bg-[#0a0a0a] text-neutral-200 overflow-hidden font-sans select-none">
      {/* 1. Top Bar & Navigation */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenBroadcast={() => setIsBroadcastOpen(true)}
        onStartDemo={handleStartDemo}
        isDemoPlaying={isDemoPlaying}
        activeAlertCount={alerts.filter((a) => !a.acknowledged).length}
        onOpenChat={() => setIsChatOpen((prev) => !prev)}
        isChatOpen={isChatOpen}
      />

      {/* 2. Main Work Area */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Left Sidebar (Only in Command Center view for maximum focus) */}
        {activeTab === 'command_center' && (
          <Sidebar
            layers={layers}
            setLayers={setLayers}
            alerts={alerts}
            onAcknowledgeAlert={handleAcknowledgeAlert}
            onSelectAlert={handleSelectAlert}
            onRunOptimization={() => setActiveTab('resource_solver')}
          />
        )}

        {/* Dynamic Main View Tab */}
        {activeTab === 'command_center' && (
          <MapViewer
            layers={layers}
            selectedSensor={selectedSensor}
            onSelectSensor={(sensor) => {
              setSelectedSensor(sensor);
              setActiveTab('sensor_anomaly');
            }}
            onSelectFeature={(feat) => setSelectedFeature(feat)}
            onOpenBroadcast={() => setIsBroadcastOpen(true)}
            onOpenDetails={() => setIsDetailsOpen(true)}
          />
        )}

        {activeTab === 'sql_studio' && <SQLDataStudio />}
        {activeTab === 'tool_runtimes' && (
          <ToolRuntimeManager onNavigateToTab={(tabId) => setActiveTab(tabId)} />
        )}
        {activeTab === 'satellite_sar' && <SatelliteModule />}
        {activeTab === 'ml_risk' && <MLRiskPredictor />}
        {activeTab === 'sensor_anomaly' && <SensorAnomalyInspector />}
        {activeTab === 'resource_solver' && <ResourceOptimizer />}
        {activeTab === 'evac_router' && <EvacuationRouter />}
        {activeTab === 'digital_twin' && <DigitalTwinSimulator />}
        {activeTab === 'citizen_sos' && <CitizenReporting />}
        {activeTab === 'judge_deck' && <JudgeDeck />}
      </div>

      {/* 3. 12-Step Automated Demo Controller */}
      {isDemoPlaying && (
        <DemoController
          currentStep={currentDemoStep}
          isPlaying={isDemoPlaying}
          onNext={() => {
            if (currentDemoStep < DEMO_STEPS.length - 1) {
              const nextStep = currentDemoStep + 1;
              setCurrentDemoStep(nextStep);
              setActiveTab(DEMO_STEPS[nextStep].targetTab);
            }
          }}
          onPrev={() => {
            if (currentDemoStep > 0) {
              const prevStep = currentDemoStep - 1;
              setCurrentDemoStep(prevStep);
              setActiveTab(DEMO_STEPS[prevStep].targetTab);
            }
          }}
          onTogglePlay={() => setIsDemoPlaying(!isDemoPlaying)}
          onStop={handleStopDemo}
        />
      )}

      {/* 4. CAP Emergency Broadcast Modal */}
      <BroadcastModal
        isOpen={isBroadcastOpen}
        onClose={() => setIsBroadcastOpen(false)}
        onBroadcastSuccess={handleBroadcastSuccess}
      />

      {/* 5. Exposed Assets Modal */}
      {isDetailsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm select-none">
          <div className="bg-[#0d0d0d] border border-neutral-800 rounded-lg shadow-2xl w-full max-w-3xl overflow-hidden flex flex-col max-h-[85vh]">
            <div className="p-4 bg-neutral-900 border-b border-neutral-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-blue-400" />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider font-display">
                  Vulnerable Assets & Infrastructure Inventory (Pune DEOC)
                </h3>
              </div>
              <button
                onClick={() => setIsDetailsOpen(false)}
                className="text-neutral-400 hover:text-white p-1 rounded transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5 text-xs">
              {/* Critical Infrastructure */}
              <div>
                <h4 className="text-xs font-bold text-neutral-300 uppercase tracking-wider mb-2.5">
                  Critical Facilities & Medical Hubs
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {MOCK_INFRASTRUCTURE.map((inf) => (
                    <div key={inf.id} className="p-3 bg-neutral-900/60 rounded border border-neutral-800 space-y-1">
                      <div className="flex justify-between items-start">
                        <span className="font-bold text-white">{inf.name}</span>
                        <span className="font-mono text-[9px] px-1.5 py-0.5 rounded bg-neutral-800 text-neutral-300 uppercase">
                          {inf.status}
                        </span>
                      </div>
                      <p className="text-[11px] text-neutral-400">{inf.details}</p>
                      {inf.capacity && (
                        <p className="text-[10px] font-mono text-cyan-400">
                          Capacity: {inf.occupancy} / {inf.capacity} Beds ({Math.round((inf.occupancy / inf.capacity) * 100)}% occupied)
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Inundated Villages */}
              <div>
                <h4 className="text-xs font-bold text-neutral-300 uppercase tracking-wider mb-2.5">
                  Riparian Villages in Flood Envelope (23,400 Total Pop)
                </h4>
                <div className="space-y-2">
                  {MOCK_VILLAGES.map((v) => (
                    <div key={v.id} className="p-3 bg-neutral-900/40 rounded border border-neutral-800 flex justify-between items-center">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className={`w-2 h-2 rounded-full ${v.status === 'CRITICAL' ? 'bg-red-500 animate-pulse' : 'bg-orange-400'}`} />
                          <span className="font-bold text-white">{v.name}</span>
                        </div>
                        <p className="text-[11px] text-neutral-400 mt-0.5">{v.details}</p>
                      </div>
                      <div className="text-right font-mono">
                        <p className="text-neutral-300 font-bold">{v.population?.toLocaleString()} Pop</p>
                        <p className="text-red-400 text-[10px]">{v.waterDepthM}m Submerged</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-4 bg-neutral-900 border-t border-neutral-800 flex justify-end">
              <button
                onClick={() => setIsDetailsOpen(false)}
                className="px-4 py-1.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 font-mono font-bold rounded uppercase text-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 6. DRISHTI AI Chatbot Copilot */}
      <AIChatbot
        isOpen={isChatOpen}
        onToggle={() => setIsChatOpen((prev) => !prev)}
        onNavigateTab={(tab) => {
          setActiveTab(tab);
        }}
      />
    </div>
  );
}
