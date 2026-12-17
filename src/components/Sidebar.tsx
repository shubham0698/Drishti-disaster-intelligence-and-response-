import React from 'react';
import { Layers, AlertTriangle, Radio, Hospital, Route, ShieldAlert, CheckCircle2, ChevronRight, Activity, CloudRain } from 'lucide-react';
import { AlertItem } from '../data/mockData';
import { useLocale } from '../context/LocaleContext';

interface SidebarProps {
  layers: {
    weatherRadar?: boolean;
    sarWater: boolean;
    riskZones: boolean;
    sensors: boolean;
    infrastructure: boolean;
    evacRoutes: boolean;
  };
  setLayers: React.Dispatch<React.SetStateAction<{
    weatherRadar: boolean;
    sarWater: boolean;
    riskZones: boolean;
    sensors: boolean;
    infrastructure: boolean;
    evacRoutes: boolean;
  }>>;
  alerts: AlertItem[];
  onAcknowledgeAlert: (id: string) => void;
  onSelectAlert: (alert: AlertItem) => void;
  onRunOptimization: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  layers,
  setLayers,
  alerts,
  onAcknowledgeAlert,
  onSelectAlert,
  onRunOptimization
}) => {
  const { t } = useLocale();

  const toggleLayer = (key: keyof typeof layers) => {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const getSeverityLabel = (sev: string) => {
    switch (sev.toUpperCase()) {
      case 'CRITICAL':
        return t('sidebar.critical', 'CRITICAL');
      case 'HIGH':
        return t('sidebar.high', 'HIGH');
      case 'MODERATE':
        return t('sidebar.moderate', 'MODERATE');
      case 'LOW':
        return t('sidebar.low', 'LOW');
      default:
        return sev;
    }
  };

  return (
    <nav className="w-72 border-r border-neutral-800 bg-[#0d0d0d] flex flex-col h-full select-none">
      {/* Intelligence Layers Section */}
      <div className="p-4 border-b border-neutral-800 bg-neutral-900/40">
        <div className="flex items-center justify-between mb-3">
          <p className="text-[10px] text-neutral-400 uppercase font-bold tracking-widest flex items-center gap-1.5">
            <Layers className="w-3 h-3 text-blue-400" />
            {t('sidebar.intelligence_layers', 'Intelligence Layers')}
          </p>
          <span className="text-[10px] font-mono text-neutral-500">
            {t('sidebar.active_layers', '5 ACTIVE')}
          </span>
        </div>

        <div className="space-y-1.5">
          {/* Live Doppler Weather Radar */}
          <button
            onClick={() => toggleLayer('weatherRadar' as any)}
            className={`w-full flex items-center justify-between p-2 rounded transition-colors text-left ${
              layers.weatherRadar
                ? 'bg-cyan-500/15 border border-cyan-500/40 text-cyan-200 shadow-sm shadow-cyan-950/50'
                : 'hover:bg-neutral-800/60 text-neutral-400'
            }`}
          >
            <div className="flex items-center gap-2">
              <div className={`w-3 h-3 rounded-sm flex items-center justify-center ${layers.weatherRadar ? 'bg-cyan-500 shadow-sm shadow-cyan-500/50' : 'border border-neutral-600'}`}>
                {layers.weatherRadar && <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />}
              </div>
              <span className="text-xs font-semibold flex items-center gap-1.5">
                <CloudRain className={`w-3.5 h-3.5 ${layers.weatherRadar ? 'text-cyan-400' : 'text-neutral-500'}`} />
                Live Doppler Radar
              </span>
            </div>
            <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded ${
              layers.weatherRadar ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40' : 'text-neutral-500'
            }`}>
              {layers.weatherRadar ? 'LIVE dBZ' : 'OFF'}
            </span>
          </button>

          {/* Satellite Flood Extent */}
          <button
            onClick={() => toggleLayer('sarWater')}
            className={`w-full flex items-center justify-between p-2 rounded transition-colors text-left ${
              layers.sarWater
                ? 'bg-blue-600/10 border border-blue-600/30 text-blue-300'
                : 'hover:bg-neutral-800/60 text-neutral-400'
            }`}
          >
            <div className="flex items-center gap-2">
              <div className={`w-3 h-3 rounded-sm ${layers.sarWater ? 'bg-blue-500 shadow-sm shadow-blue-500/50' : 'border border-neutral-600'}`} />
              <span className="text-xs font-medium">{t('sidebar.sar_inundation', 'Sentinel-1 SAR Inundation')}</span>
            </div>
            <span className="text-[10px] font-mono text-neutral-500">42.8 km²</span>
          </button>

          {/* AI Risk Zonation */}
          <button
            onClick={() => toggleLayer('riskZones')}
            className={`w-full flex items-center justify-between p-2 rounded transition-colors text-left ${
              layers.riskZones
                ? 'bg-orange-600/10 border border-orange-600/30 text-orange-300'
                : 'hover:bg-neutral-800/60 text-neutral-400'
            }`}
          >
            <div className="flex items-center gap-2">
              <div className={`w-3 h-3 rounded-sm ${layers.riskZones ? 'bg-orange-500 shadow-sm shadow-orange-500/50' : 'border border-neutral-600'}`} />
              <span className="text-xs font-medium">{t('sidebar.ai_risk_contours', 'AI Risk Contours (XGBoost)')}</span>
            </div>
            <span className="text-[10px] font-mono text-orange-400 font-bold">{t('sidebar.critical', 'CRITICAL')}</span>
          </button>

          {/* IoT River Gauges */}
          <button
            onClick={() => toggleLayer('sensors')}
            className={`w-full flex items-center justify-between p-2 rounded transition-colors text-left ${
              layers.sensors
                ? 'bg-purple-600/10 border border-purple-600/30 text-purple-300'
                : 'hover:bg-neutral-800/60 text-neutral-400'
            }`}
          >
            <div className="flex items-center gap-2">
              <div className={`w-3 h-3 rounded-sm ${layers.sensors ? 'bg-purple-500 shadow-sm shadow-purple-500/50' : 'border border-neutral-600'}`} />
              <span className="text-xs font-medium">{t('sidebar.sensor_telemetry', 'IoT Sensor Trust Telemetry')}</span>
            </div>
            <span className="text-[10px] font-mono text-neutral-500">5 Nodes</span>
          </button>

          {/* Critical Infrastructure */}
          <button
            onClick={() => toggleLayer('infrastructure')}
            className={`w-full flex items-center justify-between p-2 rounded transition-colors text-left ${
              layers.infrastructure
                ? 'bg-emerald-600/10 border border-emerald-600/30 text-emerald-300'
                : 'hover:bg-neutral-800/60 text-neutral-400'
            }`}
          >
            <div className="flex items-center gap-2">
              <div className={`w-3 h-3 rounded-sm ${layers.infrastructure ? 'bg-emerald-500' : 'border border-neutral-600'}`} />
              <span className="text-xs font-medium">{t('sidebar.critical_infra', 'Hospitals, Shelters & Bridges')}</span>
            </div>
            <span className="text-[10px] font-mono text-neutral-500">8 Assets</span>
          </button>

          {/* Evacuation Corridors */}
          <button
            onClick={() => toggleLayer('evacRoutes')}
            className={`w-full flex items-center justify-between p-2 rounded transition-colors text-left ${
              layers.evacRoutes
                ? 'bg-cyan-600/10 border border-cyan-600/30 text-cyan-300'
                : 'hover:bg-neutral-800/60 text-neutral-400'
            }`}
          >
            <div className="flex items-center gap-2">
              <div className={`w-3 h-3 rounded-sm ${layers.evacRoutes ? 'bg-cyan-500' : 'border border-neutral-600'}`} />
              <span className="text-xs font-medium">{t('sidebar.evac_routes', 'Safe vs Blocked Corridors')}</span>
            </div>
            <span className="text-[10px] font-mono text-cyan-400">AI Bypass</span>
          </button>
        </div>
      </div>

      {/* Live Alerts Feed */}
      <div className="flex-1 p-4 overflow-y-auto">
        <div className="flex items-center justify-between mb-3">
          <p className="text-[10px] text-neutral-400 uppercase font-bold tracking-widest flex items-center gap-1.5">
            <AlertTriangle className="w-3 h-3 text-red-500" />
            {t('sidebar.active_alerts', 'Active Incident Alerts')}
          </p>
          <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-red-600/20 text-red-400 border border-red-500/30">
            {alerts.length} LIVE
          </span>
        </div>

        <div className="space-y-2.5">
          {alerts.length === 0 ? (
            <p className="text-xs text-neutral-500 py-4 text-center">{t('sidebar.no_active_alerts', 'No active alerts detected.')}</p>
          ) : (
            alerts.map((alert) => {
              const isCritical = alert.severity === 'CRITICAL';
              const isHigh = alert.severity === 'HIGH';

              const borderClass = isCritical
                ? 'border-l-4 border-red-500 bg-red-500/5'
                : isHigh
                ? 'border-l-4 border-orange-500 bg-orange-500/5'
                : 'border-l-4 border-yellow-500 bg-yellow-500/5';

              const textClass = isCritical
                ? 'text-red-400'
                : isHigh
                ? 'text-orange-400'
                : 'text-yellow-400';

              return (
                <div
                  key={alert.id}
                  onClick={() => onSelectAlert(alert)}
                  className={`p-3 rounded-r border border-neutral-800 hover:border-neutral-700 transition-all cursor-pointer ${borderClass}`}
                >
                  <div className="flex justify-between items-start mb-1">
                    <span className={`text-[10px] font-black uppercase tracking-wider ${textClass}`}>
                      {getSeverityLabel(alert.severity)}
                    </span>
                    <span className="text-[9px] font-mono text-neutral-500">{alert.timestamp}</span>
                  </div>
                  <p className="text-xs font-bold text-white mb-1 line-clamp-1">{alert.title}</p>
                  <p className="text-[10px] text-neutral-400 mb-2 line-clamp-2 leading-relaxed">{alert.message}</p>
                  <div className="flex items-center justify-between pt-1 border-t border-neutral-800/80">
                    <span className="text-[9px] font-mono text-neutral-400">
                      Confidence: <strong className="text-white">{alert.confidence_pct}%</strong>
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onAcknowledgeAlert(alert.id);
                      }}
                      className={`text-[9px] font-mono px-2 py-0.5 rounded transition-colors ${
                        alert.acknowledged
                          ? 'bg-neutral-800 text-neutral-500 cursor-default'
                          : 'bg-neutral-800 hover:bg-neutral-700 text-neutral-200 border border-neutral-700'
                      }`}
                    >
                      {alert.acknowledged ? t('sidebar.acknowledged', 'Acknowledged') : t('sidebar.acknowledge_btn', 'Acknowledge')}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Action Footer */}
      <div className="p-4 border-t border-neutral-800 bg-[#0a0a0a]">
        <button
          onClick={onRunOptimization}
          className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold font-mono rounded shadow-lg shadow-blue-600/20 transition-all uppercase tracking-wider flex items-center justify-center gap-2"
        >
          <Activity className="w-3.5 h-3.5" />
          <span>{t('sidebar.run_tactical_optimizer', 'Tactical Resource Dispatch')}</span>
        </button>
      </div>
    </nav>
  );
};

