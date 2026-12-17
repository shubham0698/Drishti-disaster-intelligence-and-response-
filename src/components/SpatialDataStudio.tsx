import React, { useState, useEffect } from 'react';
import { 
  Globe, 
  Layers, 
  MapPin, 
  ShieldAlert, 
  Download, 
  Play, 
  Code2, 
  Compass, 
  Server, 
  Building, 
  CheckCircle2, 
  AlertTriangle, 
  RefreshCw,
  Sparkles
} from 'lucide-react';
import { 
  SpatialDisasterService, 
  DisasterEventModel, 
  FloodInundationZoneModel, 
  CriticalInfrastructureModel, 
  SpatialRiskBufferResult 
} from '../services/spatialDbService';
import { AppConfig } from '../services/config';

export const SpatialDataStudio: React.FC = () => {
  const [activeSpatialTab, setActiveSpatialTab] = useState<'radius' | 'buffer' | 'zones' | 'code'>('radius');
  
  // Radius Search State (ST_DWithin)
  const [centerLng, setCenterLng] = useState<number>(92.3650);
  const [centerLat, setCenterLat] = useState<number>(25.1120);
  const [radiusKm, setRadiusKm] = useState<number>(15);
  const [selectedSeverity, setSelectedSeverity] = useState<string>('ALL');
  const [disasters, setDisasters] = useState<DisasterEventModel[]>([]);
  const [isLoadingRadius, setIsLoadingRadius] = useState<boolean>(false);

  // ST_Buffer Risk Assessment State
  const [bufferHazardLng, setBufferHazardLng] = useState<number>(92.3650);
  const [bufferHazardLat, setBufferHazardLat] = useState<number>(25.1120);
  const [bufferRadiusKm, setBufferRadiusKm] = useState<number>(8);
  const [riskBufferResult, setRiskBufferResult] = useState<SpatialRiskBufferResult | null>(null);
  const [isCalculatingBuffer, setIsCalculatingBuffer] = useState<boolean>(false);

  // Inundation Zones State
  const [inundationZones, setInundationZones] = useState<FloodInundationZoneModel[]>([]);
  const [isLoadingZones, setIsLoadingZones] = useState<boolean>(false);

  // Summary Metrics
  const [summary, setSummary] = useState<any>(null);
  const [isExporting, setIsExporting] = useState<string | null>(null);

  useEffect(() => {
    loadSummary();
    handleExecuteRadiusSearch();
    loadInundationZones();
  }, []);

  const loadSummary = async () => {
    try {
      const res = await SpatialDisasterService.getGeospatialSummary();
      setSummary(res);
    } catch (err) {
      console.error('Failed to load spatial summary:', err);
    }
  };

  const handleExecuteRadiusSearch = async () => {
    setIsLoadingRadius(true);
    try {
      const filter = selectedSeverity !== 'ALL' ? { severity: [selectedSeverity] } : {};
      const results = await SpatialDisasterService.getDisastersWithinRadius(centerLng, centerLat, radiusKm, filter);
      setDisasters(results);
    } catch (err) {
      console.error('Radius search failed:', err);
    } finally {
      setIsLoadingRadius(false);
    }
  };

  const handleCalculateBuffer = async () => {
    setIsCalculatingBuffer(true);
    try {
      const res = await SpatialDisasterService.calculateSpatialRiskBuffer(bufferHazardLng, bufferHazardLat, bufferRadiusKm);
      setRiskBufferResult(res);
    } catch (err) {
      console.error('Buffer calculation failed:', err);
    } finally {
      setIsCalculatingBuffer(false);
    }
  };

  const loadInundationZones = async () => {
    setIsLoadingZones(true);
    try {
      const res = await SpatialDisasterService.getInundationZones();
      setInundationZones(res);
    } catch (err) {
      console.error('Failed to load zones:', err);
    } finally {
      setIsLoadingZones(false);
    }
  };

  const handleExportGeoJSON = async (layer: 'disasters' | 'inundation_zones' | 'infrastructure' | 'corridors') => {
    setIsExporting(layer);
    try {
      const geojson = await SpatialDisasterService.exportGeoJSON(layer);
      const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(geojson, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute('href', dataStr);
      downloadAnchor.setAttribute('download', `drishti_${layer}_postgis_epsg4326.geojson`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    } catch (err) {
      console.error('GeoJSON export failed:', err);
    } finally {
      setIsExporting(null);
    }
  };

  const setLocationPreset = (name: string, lng: number, lat: number) => {
    setCenterLng(lng);
    setCenterLat(lat);
    setBufferHazardLng(lng);
    setBufferHazardLat(lat);
  };

  const dbConfig = AppConfig.getSanitizedConfig().database;

  return (
    <div className="space-y-6">
      {/* Top Architecture Status Card */}
      <div className="p-5 rounded-xl bg-gradient-to-r from-neutral-900 via-neutral-900/90 to-neutral-950 border border-neutral-800 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 shadow-xl">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
              <Globe className="w-5 h-5" />
            </span>
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                SQLAlchemy 2.0 & GeoAlchemy2 / PostGIS Spatial Service
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                  EPSG:4326 WGS84
                </span>
              </h3>
              <p className="text-xs text-neutral-400">
                Connected to Spatial Database via declarative ORM entities, ST_DWithin radius indexing, and geodesic risk buffers.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="px-3 py-2 rounded-lg bg-neutral-950/80 border border-neutral-800 text-right">
            <div className="text-[10px] font-mono uppercase text-neutral-500">DATABASE_URL Engine</div>
            <div className="text-xs font-mono font-bold text-emerald-400 truncate max-w-[260px]">
              {dbConfig?.databaseUrlMasked || 'postgresql://drishti_admin:****@localhost:5432/drishti_gis'}
            </div>
          </div>

          <div className="px-3 py-2 rounded-lg bg-neutral-950/80 border border-neutral-800 text-center">
            <div className="text-[10px] font-mono uppercase text-neutral-500">PostGIS Pool</div>
            <div className="text-xs font-mono font-bold text-blue-400">
              {dbConfig?.poolSize || 10} Conns / 20 Overflow
            </div>
          </div>

          <button
            onClick={loadSummary}
            className="p-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-300 transition-colors"
            title="Refresh Spatial Metrics"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* KPI Stats Strip */}
      {summary && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="p-3.5 rounded-lg bg-neutral-900/60 border border-neutral-800">
            <div className="text-[10px] font-mono uppercase text-neutral-500">Active Disasters</div>
            <div className="text-lg font-bold text-white font-mono mt-1">{summary.active_disaster_events}</div>
            <div className="text-[10px] text-amber-400 mt-0.5">{summary.critical_events} Critical</div>
          </div>
          <div className="p-3.5 rounded-lg bg-neutral-900/60 border border-neutral-800">
            <div className="text-[10px] font-mono uppercase text-neutral-500">Inundated Area</div>
            <div className="text-lg font-bold text-cyan-400 font-mono mt-1">{summary.total_inundated_area_sqkm} <span className="text-xs font-normal">km²</span></div>
            <div className="text-[10px] text-neutral-400 mt-0.5">SAR Multi-Basin</div>
          </div>
          <div className="p-3.5 rounded-lg bg-neutral-900/60 border border-neutral-800">
            <div className="text-[10px] font-mono uppercase text-neutral-500">Threatened Assets</div>
            <div className="text-lg font-bold text-rose-400 font-mono mt-1">{summary.threatened_infrastructure_count}</div>
            <div className="text-[10px] text-neutral-400 mt-0.5">High Inundation Risk</div>
          </div>
          <div className="p-3.5 rounded-lg bg-neutral-900/60 border border-neutral-800">
            <div className="text-[10px] font-mono uppercase text-neutral-500">Shelter Capacity</div>
            <div className="text-lg font-bold text-emerald-400 font-mono mt-1">{summary.operational_shelters_capacity.toLocaleString()}</div>
            <div className="text-[10px] text-neutral-400 mt-0.5">Active Beds</div>
          </div>
          <div className="p-3.5 rounded-lg bg-neutral-900/60 border border-neutral-800">
            <div className="text-[10px] font-mono uppercase text-neutral-500">Safe Corridors</div>
            <div className="text-lg font-bold text-purple-400 font-mono mt-1">{summary.safe_corridors_passable_pct}%</div>
            <div className="text-[10px] text-neutral-400 mt-0.5">Passable Routes</div>
          </div>
          <div className="p-3.5 rounded-lg bg-neutral-900/60 border border-neutral-800">
            <div className="text-[10px] font-mono uppercase text-neutral-500">Spatial SRID</div>
            <div className="text-lg font-bold text-amber-400 font-mono mt-1">4326</div>
            <div className="text-[10px] text-neutral-400 mt-0.5">WGS84 Ellipsoid</div>
          </div>
        </div>
      )}

      {/* Main Sub-Navigation Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-800 pb-3">
        <div className="flex items-center gap-2 bg-neutral-950 p-1 rounded-lg border border-neutral-800 text-xs">
          <button
            onClick={() => setActiveSpatialTab('radius')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded font-medium transition-colors ${
              activeSpatialTab === 'radius' ? 'bg-emerald-600 text-white shadow' : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            ST_DWithin Radius Query
          </button>
          <button
            onClick={() => setActiveSpatialTab('buffer')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded font-medium transition-colors ${
              activeSpatialTab === 'buffer' ? 'bg-emerald-600 text-white shadow' : 'text-neutral-400 hover:text-white'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            ST_Buffer Hazard Impact
          </button>
          <button
            onClick={() => setActiveSpatialTab('zones')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded font-medium transition-colors ${
              activeSpatialTab === 'zones' ? 'bg-emerald-600 text-white shadow' : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            Flood Inundation Zones
          </button>
          <button
            onClick={() => setActiveSpatialTab('code')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded font-medium transition-colors ${
              activeSpatialTab === 'code' ? 'bg-emerald-600 text-white shadow' : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            SQLAlchemy / PostGIS Code
          </button>
        </div>

        {/* GeoJSON Export Quick Actions */}
        <div className="flex items-center gap-2 text-xs font-mono">
          <span className="text-neutral-500 text-[11px]">RFC 7946 GeoJSON Export:</span>
          <button
            onClick={() => handleExportGeoJSON('disasters')}
            disabled={isExporting !== null}
            className="px-2.5 py-1 rounded bg-neutral-800 hover:bg-neutral-700 text-neutral-200 border border-neutral-700 flex items-center gap-1 transition-colors"
          >
            <Download className="w-3 h-3" />
            Disasters
          </button>
          <button
            onClick={() => handleExportGeoJSON('inundation_zones')}
            disabled={isExporting !== null}
            className="px-2.5 py-1 rounded bg-neutral-800 hover:bg-neutral-700 text-neutral-200 border border-neutral-700 flex items-center gap-1 transition-colors"
          >
            <Download className="w-3 h-3" />
            Zones
          </button>
          <button
            onClick={() => handleExportGeoJSON('infrastructure')}
            disabled={isExporting !== null}
            className="px-2.5 py-1 rounded bg-neutral-800 hover:bg-neutral-700 text-neutral-200 border border-neutral-700 flex items-center gap-1 transition-colors"
          >
            <Download className="w-3 h-3" />
            Infra
          </button>
        </div>
      </div>

      {/* TAB 1: ST_DWithin Radius Search */}
      {activeSpatialTab === 'radius' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Query Parameters Column */}
          <div className="lg:col-span-4 space-y-4">
            <div className="p-4 rounded-xl bg-neutral-900/60 border border-neutral-800 space-y-4">
              <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-2">
                <Compass className="w-4 h-4" />
                Spatial Radius Parameters (ST_DWithin)
              </h4>

              {/* Quick Presets */}
              <div>
                <label className="text-[11px] font-mono text-neutral-400 block mb-1.5">Epicenter Location Presets:</label>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setLocationPreset('Sonapur', 92.3650, 25.1120)}
                    className="px-2 py-1.5 text-[11px] font-mono rounded bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-left truncate"
                  >
                    📍 Sonapur Valley (NH6)
                  </button>
                  <button
                    type="button"
                    onClick={() => setLocationPreset('Lamphelpat', 93.9350, 24.8150)}
                    className="px-2 py-1.5 text-[11px] font-mono rounded bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-left truncate"
                  >
                    📍 Lamphelpat Basin
                  </button>
                  <button
                    type="button"
                    onClick={() => setLocationPreset('Guwahati', 91.7020, 26.1580)}
                    className="px-2 py-1.5 text-[11px] font-mono rounded bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-left truncate"
                  >
                    📍 Guwahati Pandu Ghat
                  </button>
                  <button
                    type="button"
                    onClick={() => setLocationPreset('Shillong', 91.8850, 25.5780)}
                    className="px-2 py-1.5 text-[11px] font-mono rounded bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-left truncate"
                  >
                    📍 Shillong NER-EOC
                  </button>
                </div>
              </div>

              {/* Coordinates */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-mono text-neutral-400 block mb-1">Center Lng (°E):</label>
                  <input
                    type="number"
                    step="0.0001"
                    value={centerLng}
                    onChange={(e) => setCenterLng(parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-2 bg-neutral-950 border border-neutral-700 rounded text-xs font-mono text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-mono text-neutral-400 block mb-1">Center Lat (°N):</label>
                  <input
                    type="number"
                    step="0.0001"
                    value={centerLat}
                    onChange={(e) => setCenterLat(parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-2 bg-neutral-950 border border-neutral-700 rounded text-xs font-mono text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* Radius Slider */}
              <div>
                <div className="flex justify-between items-center text-xs font-mono mb-1">
                  <span className="text-neutral-400">Search Radius (km):</span>
                  <span className="font-bold text-emerald-400">{radiusKm} km</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="60"
                  step="1"
                  value={radiusKm}
                  onChange={(e) => setRadiusKm(parseInt(e.target.value, 10))}
                  className="w-full accent-emerald-500"
                />
              </div>

              {/* Severity Filter */}
              <div>
                <label className="text-[11px] font-mono text-neutral-400 block mb-1.5">Severity Level:</label>
                <div className="flex gap-1.5">
                  {['ALL', 'CRITICAL', 'HIGH', 'MODERATE'].map((sev) => (
                    <button
                      key={sev}
                      type="button"
                      onClick={() => setSelectedSeverity(sev)}
                      className={`flex-1 py-1 text-[10px] font-mono font-bold rounded transition-colors ${
                        selectedSeverity === sev
                          ? 'bg-emerald-600 text-white'
                          : 'bg-neutral-800 text-neutral-400 hover:text-white'
                      }`}
                    >
                      {sev}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={handleExecuteRadiusSearch}
                disabled={isLoadingRadius}
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white rounded-lg text-xs font-mono font-bold transition-all flex items-center justify-center gap-2 shadow-lg"
              >
                {isLoadingRadius ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Play className="w-4 h-4 fill-current" />
                )}
                Execute PostGIS ST_DWithin Query
              </button>
            </div>
          </div>

          {/* Results Column */}
          <div className="lg:col-span-8 space-y-4">
            <div className="p-4 rounded-xl bg-neutral-900/60 border border-neutral-800">
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  Geospatial Disaster Events Within {radiusKm}km ({disasters.length} found)
                </h4>
                <span className="text-[11px] font-mono text-neutral-500">
                  SQLAlchemy: <code className="text-neutral-400">func.ST_DWithin(Disaster.geom, Point, dist)</code>
                </span>
              </div>

              {disasters.length === 0 ? (
                <div className="py-12 text-center text-neutral-500 font-mono text-xs">
                  No disaster points found within {radiusKm} km of selected coordinates.
                </div>
              ) : (
                <div className="space-y-3">
                  {disasters.map((d) => (
                    <div
                      key={d.id}
                      className="p-4 rounded-lg bg-neutral-950/80 border border-neutral-800 hover:border-neutral-700 transition-all space-y-2"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span
                              className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
                                d.severity === 'CRITICAL'
                                  ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                                  : d.severity === 'HIGH'
                                  ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                                  : 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/40'
                              }`}
                            >
                              {d.severity}
                            </span>
                            <span className="text-xs font-bold text-white font-mono">{d.id}</span>
                            <span className="text-[10px] font-mono text-cyan-400 px-1.5 py-0.5 rounded bg-cyan-950/50 border border-cyan-800/50">
                              {d.event_type}
                            </span>
                          </div>
                          <h5 className="text-sm font-semibold text-neutral-200 mt-1">{d.title}</h5>
                          <p className="text-xs text-neutral-400 mt-0.5">{d.location_name}</p>
                        </div>

                        <div className="text-right">
                          <div className="text-[11px] font-mono text-emerald-400 font-bold">
                            Depth: {d.inundation_depth_m}m
                          </div>
                          <div className="text-[10px] font-mono text-neutral-500">
                            Radius: {d.affected_radius_km}km
                          </div>
                          <div className="text-[10px] font-mono text-neutral-400">
                            Confidence: {d.confidence_pct}%
                          </div>
                        </div>
                      </div>

                      <p className="text-xs text-neutral-300 bg-neutral-900/60 p-2 rounded border border-neutral-800/60">
                        {d.description}
                      </p>

                      <div className="flex items-center justify-between text-[11px] font-mono text-neutral-500 pt-1">
                        <span>PostGIS ST_Point: [{d.geometry.coordinates[0].toFixed(4)}°E, {d.geometry.coordinates[1].toFixed(4)}°N]</span>
                        <span className="text-emerald-400 font-bold">Status: {d.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ST_Buffer Hazard Impact */}
      {activeSpatialTab === 'buffer' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 space-y-4">
            <div className="p-4 rounded-xl bg-neutral-900/60 border border-neutral-800 space-y-4">
              <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-amber-400 flex items-center gap-2">
                <ShieldAlert className="w-4 h-4" />
                Geodesic Buffer Generator (ST_Buffer)
              </h4>
              <p className="text-xs text-neutral-400">
                Generates a geodesic buffer polygon around the hazard point to determine threatened infrastructure and affected population.
              </p>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-mono text-neutral-400 block mb-1">Hazard Lng (°E):</label>
                  <input
                    type="number"
                    step="0.0001"
                    value={bufferHazardLng}
                    onChange={(e) => setBufferHazardLng(parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-2 bg-neutral-950 border border-neutral-700 rounded text-xs font-mono text-white"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-mono text-neutral-400 block mb-1">Hazard Lat (°N):</label>
                  <input
                    type="number"
                    step="0.0001"
                    value={bufferHazardLat}
                    onChange={(e) => setBufferHazardLat(parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-2 bg-neutral-950 border border-neutral-700 rounded text-xs font-mono text-white"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center text-xs font-mono mb-1">
                  <span className="text-neutral-400">Buffer Impact Radius:</span>
                  <span className="font-bold text-amber-400">{bufferRadiusKm} km</span>
                </div>
                <input
                  type="range"
                  min="2"
                  max="30"
                  step="1"
                  value={bufferRadiusKm}
                  onChange={(e) => setBufferRadiusKm(parseInt(e.target.value, 10))}
                  className="w-full accent-amber-500"
                />
              </div>

              <button
                type="button"
                onClick={handleCalculateBuffer}
                disabled={isCalculatingBuffer}
                className="w-full py-2.5 bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-white rounded-lg text-xs font-mono font-bold transition-all flex items-center justify-center gap-2 shadow-lg"
              >
                {isCalculatingBuffer ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Sparkles className="w-4 h-4" />
                )}
                Calculate ST_Buffer & Spatial Impacts
              </button>
            </div>
          </div>

          <div className="lg:col-span-8 space-y-4">
            {riskBufferResult ? (
              <div className="p-5 rounded-xl bg-neutral-900/60 border border-neutral-800 space-y-5">
                <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
                  <div>
                    <h4 className="text-sm font-mono font-bold text-amber-400 flex items-center gap-2">
                      <ShieldAlert className="w-4 h-4" />
                      Spatial Buffer Impact Matrix ({riskBufferResult.buffer_radius_km} km Geodesic Envelope)
                    </h4>
                    <p className="text-xs text-neutral-400 mt-0.5">
                      Calculated in {riskBufferResult.calculated_in_ms} ms via PostGIS geodesic solver.
                    </p>
                  </div>
                  <span className="text-xs font-mono px-2.5 py-1 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold">
                    {riskBufferResult.threatened_infrastructure.length} Assets Threatened
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div className="p-3 rounded-lg bg-neutral-950 border border-neutral-800">
                    <div className="text-[10px] font-mono text-neutral-500 uppercase">Estimated Population at Risk</div>
                    <div className="text-base font-bold font-mono text-rose-400 mt-0.5">
                      {riskBufferResult.estimated_at_risk_population.toLocaleString()} citizens
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-neutral-950 border border-neutral-800">
                    <div className="text-[10px] font-mono text-neutral-500 uppercase">Affected Villages / Wards</div>
                    <div className="text-base font-bold font-mono text-amber-400 mt-0.5">
                      {riskBufferResult.affected_villages_count} settlements
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-neutral-950 border border-neutral-800">
                    <div className="text-[10px] font-mono text-neutral-500 uppercase">Buffer Polygon Vertex Count</div>
                    <div className="text-base font-bold font-mono text-cyan-400 mt-0.5">
                      {riskBufferResult.buffer_polygon.coordinates[0]?.length || 0} vertices
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <h5 className="text-xs font-mono font-bold text-neutral-300 uppercase">Threatened Critical Infrastructure:</h5>
                  {riskBufferResult.threatened_infrastructure.length === 0 ? (
                    <div className="p-3 text-xs font-mono text-neutral-500 bg-neutral-950 rounded">
                      No critical infrastructure within buffer radius.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {riskBufferResult.threatened_infrastructure.map((infra) => (
                        <div key={infra.id} className="p-3 rounded-lg bg-neutral-950 border border-neutral-800 flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <span className="p-2 rounded bg-neutral-900 border border-neutral-800 text-neutral-300">
                              <Building className="w-4 h-4" />
                            </span>
                            <div>
                              <div className="text-xs font-bold text-white">{infra.name}</div>
                              <div className="text-[11px] font-mono text-neutral-400">
                                {infra.category} • Elevation: {infra.elevation_m}m
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
                              infra.operational_status === 'OPERATIONAL' ? 'bg-emerald-500/20 text-emerald-300' :
                              infra.operational_status === 'INUNDATED' ? 'bg-rose-500/20 text-rose-300' :
                              'bg-amber-500/20 text-amber-300'
                            }`}>
                              {infra.operational_status}
                            </span>
                            <div className="text-[10px] font-mono text-rose-400 mt-1">
                              Risk Score: {(infra.inundation_risk_score * 100).toFixed(0)}%
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="p-8 text-center rounded-xl bg-neutral-900/40 border border-neutral-800 text-neutral-500 font-mono text-xs">
                Click "Calculate ST_Buffer & Spatial Impacts" to execute postgis geodesic buffering.
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: Flood Inundation Zones */}
      {activeSpatialTab === 'zones' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {inundationZones.map((zone) => (
              <div key={zone.id} className="p-5 rounded-xl bg-neutral-900/60 border border-neutral-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
                    zone.hazard_level === 'EXTREME' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40' :
                    zone.hazard_level === 'HIGH' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40' :
                    'bg-yellow-500/20 text-yellow-400 border border-yellow-500/40'
                  }`}>
                    {zone.hazard_level} HAZARD
                  </span>
                  <span className="text-xs font-mono font-bold text-cyan-400">{zone.area_sqkm} km²</span>
                </div>

                <div>
                  <h4 className="text-sm font-bold text-white font-mono">{zone.zone_code}</h4>
                  <p className="text-xs text-neutral-400">{zone.basin_name}</p>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px] font-mono p-2.5 rounded bg-neutral-950 border border-neutral-800/80">
                  <div>
                    <span className="text-neutral-500 block">Avg Water Depth:</span>
                    <span className="font-bold text-emerald-400">{zone.water_depth_avg_m} m</span>
                  </div>
                  <div>
                    <span className="text-neutral-500 block">Est. Population:</span>
                    <span className="font-bold text-neutral-200">{zone.estimated_population.toLocaleString()}</span>
                  </div>
                  <div className="col-span-2 pt-1 border-t border-neutral-800">
                    <span className="text-neutral-500">Elevation Range: </span>
                    <span className="text-neutral-300">{zone.dem_elevation_min_m}m - {zone.dem_elevation_max_m}m</span>
                  </div>
                </div>

                <div className="text-[10px] font-mono text-neutral-500 flex items-center justify-between">
                  <span>SAR Pass: {zone.sar_pass_id}</span>
                  <span className="text-emerald-400 font-bold">Polygon WKT (PostGIS)</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: SQLAlchemy & GeoAlchemy2 Code Blueprint */}
      {activeSpatialTab === 'code' && (
        <div className="p-5 rounded-xl bg-neutral-950 border border-neutral-800 space-y-4 font-mono text-xs">
          <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
            <h4 className="text-sm font-bold text-emerald-400 flex items-center gap-2">
              <Code2 className="w-4 h-4" />
              SQLAlchemy 2.0 & GeoAlchemy2 Implementation Architecture
            </h4>
            <span className="text-[11px] text-neutral-500">Python 3.11+ / PostgreSQL 16 + PostGIS 3.4</span>
          </div>

          <div className="p-4 rounded-lg bg-neutral-900/80 border border-neutral-800 text-neutral-300 overflow-x-auto">
            <pre className="text-[12px] leading-relaxed">
{`import os
from sqlalchemy import create_engine, Column, String, Float, Integer, DateTime, func, select
from sqlalchemy.orm import declarative_base, sessionmaker, Session
from geoalchemy2 import Geometry

# Read variables from environment with fallback defaults
POSTGIS_ENABLED = os.getenv("POSTGIS_ENABLED", "true").lower() == "true"
DB_POOL_SIZE = int(os.getenv("DB_POOL_SIZE", "5"))
DB_MAX_OVERFLOW = int(os.getenv("DB_MAX_OVERFLOW", "10"))
DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://user:pass@localhost:5432/drishti_db")

# Initialize PostgreSQL connection pool
engine = create_engine(
    DATABASE_URL,
    pool_size=DB_POOL_SIZE,
    max_overflow=DB_MAX_OVERFLOW,
    pool_pre_ping=True
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

class DisasterEvent(Base):
    __tablename__ = "disaster_events"
    
    id = Column(String, primary_key=True)
    event_type = Column(String, nullable=False)
    severity = Column(String, nullable=False)
    title = Column(String, nullable=False)
    # PostGIS Point Geometry in WGS84 (EPSG:4326)
    geometry = Column(Geometry(geometry_type='POINT', srid=4326), nullable=False)
    affected_radius_km = Column(Float, nullable=False)
    inundation_depth_m = Column(Float, nullable=False)
    created_at = Column(DateTime, server_default=func.now())

# PostGIS Geodesic Spatial Query: Find all events within radius
def get_disasters_within_radius(session: Session, center_lng: float, center_lat: float, radius_km: float):
    center_point = func.ST_SetSRID(func.ST_MakePoint(center_lng, center_lat), 4326)
    radius_meters = radius_km * 1000.0
    
    stmt = (
        select(DisasterEvent)
        .where(func.ST_DWithin(
            func.Geography(DisasterEvent.geometry),
            func.Geography(center_point),
            radius_meters
        ))
        .order_by(DisasterEvent.inundation_depth_m.desc())
    )
    return session.scalars(stmt).all()`}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
};
