import React, { useEffect, useRef, useState, useCallback } from 'react';
import L from 'leaflet';
import {
  Layers, Maximize2, Minimize2, Navigation, Compass, AlertCircle, Info, ShieldAlert,
  Check, RefreshCw, Globe, Map as MapIcon, CloudRain, Play, Pause, SkipBack,
  SkipForward, Sliders, Droplets, CloudLightning, Eye, EyeOff, Radio, ChevronUp, ChevronDown
} from 'lucide-react';
import { MOCK_SENSORS, MOCK_INFRASTRUCTURE, MOCK_VILLAGES, MOCK_EVACUATION_ROUTES, SHILLONG_CENTER, SensorData, GISFeature } from '../data/mockData';
import {
  fetchLiveRadarMetadata,
  buildRadarTileUrl,
  formatRadarTime,
  RadarMetadata,
  RADAR_PALETTES
} from '../services/radarService';

interface MapViewerProps {
  layers: {
    weatherRadar?: boolean;
    sarWater: boolean;
    riskZones: boolean;
    sensors: boolean;
    infrastructure: boolean;
    evacRoutes: boolean;
  };
  selectedSensor?: SensorData | null;
  onSelectSensor?: (sensor: SensorData) => void;
  onSelectFeature?: (feature: GISFeature) => void;
  onOpenBroadcast?: () => void;
  onOpenDetails?: () => void;
}

type BaseLayerType = 'dark' | 'satellite' | 'osm' | 'topo';

export const MapViewer: React.FC<MapViewerProps> = ({
  layers,
  selectedSensor,
  onSelectSensor,
  onSelectFeature,
  onOpenBroadcast,
  onOpenDetails
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const layerGroupsRef = useRef<{ [key: string]: L.LayerGroup | L.TileLayer }>({});
  const radarTileLayerRef = useRef<L.TileLayer | null>(null);
  const [activeBaseLayer, setActiveBaseLayer] = useState<BaseLayerType>('dark');
  const [isLayerMenuOpen, setIsLayerMenuOpen] = useState<boolean>(false);

  // Weather Radar state
  const [isRadarActive, setIsRadarActive] = useState<boolean>(layers.weatherRadar !== false);
  const [radarMeta, setRadarMeta] = useState<RadarMetadata | null>(null);
  const [activeFrameIdx, setActiveFrameIdx] = useState<number>(0);
  const [isPlayingRadar, setIsPlayingRadar] = useState<boolean>(false);
  const [radarOpacity, setRadarOpacity] = useState<number>(0.75);
  const [radarPaletteId, setRadarPaletteId] = useState<number>(2); // 2 = Universal dBZ
  const [radarSmooth, setRadarSmooth] = useState<boolean>(true);
  const [isRadarPanelOpen, setIsRadarPanelOpen] = useState<boolean>(true);
  const [isRadarLoading, setIsRadarLoading] = useState<boolean>(false);

  // Sync when prop changes
  useEffect(() => {
    if (layers.weatherRadar !== undefined) {
      setIsRadarActive(layers.weatherRadar);
    }
  }, [layers.weatherRadar]);

  // Initialize map with North East India Regional Center
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: SHILLONG_CENTER,
      zoom: 7.5,
      zoomControl: false,
      attributionControl: false
    });

    // 1. Dark CartoDB Layer (with fallback)
    const darkTiles = L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      maxZoom: 19,
      subdomains: 'abcd',
      crossOrigin: true
    });

    // 2. Public ESRI World Imagery
    const satelliteTiles = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 18,
      crossOrigin: true
    });

    // 3. OpenStreetMap Standard (Free Public Access - No API Key)
    const osmTiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      crossOrigin: true
    });

    // 4. OpenTopoMap
    const topoTiles = L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', {
      maxZoom: 17,
      subdomains: 'abc',
      crossOrigin: true
    });

    // Add initial layer
    darkTiles.addTo(map);

    // Store layer references
    layerGroupsRef.current.baseDark = darkTiles;
    layerGroupsRef.current.baseSat = satelliteTiles;
    layerGroupsRef.current.baseOsm = osmTiles;
    layerGroupsRef.current.baseTopo = topoTiles;

    layerGroupsRef.current.sarWater = L.layerGroup().addTo(map);
    layerGroupsRef.current.riskZones = L.layerGroup().addTo(map);
    layerGroupsRef.current.sensors = L.layerGroup().addTo(map);
    layerGroupsRef.current.infrastructure = L.layerGroup().addTo(map);
    layerGroupsRef.current.evacRoutes = L.layerGroup().addTo(map);

    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Handle Base Layer Switch
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    const baseKeys = ['baseDark', 'baseSat', 'baseOsm', 'baseTopo'];
    baseKeys.forEach((k) => {
      const l = layerGroupsRef.current[k] as L.TileLayer;
      if (l && map.hasLayer(l)) {
        map.removeLayer(l);
      }
    });

    let targetLayer: L.TileLayer | undefined;
    if (activeBaseLayer === 'dark') targetLayer = layerGroupsRef.current.baseDark as L.TileLayer;
    else if (activeBaseLayer === 'satellite') targetLayer = layerGroupsRef.current.baseSat as L.TileLayer;
    else if (activeBaseLayer === 'osm') targetLayer = layerGroupsRef.current.baseOsm as L.TileLayer;
    else if (activeBaseLayer === 'topo') targetLayer = layerGroupsRef.current.baseTopo as L.TileLayer;

    if (targetLayer) {
      map.addLayer(targetLayer);
    }
  }, [activeBaseLayer]);

  // Fetch Live Weather Radar Metadata
  const loadRadar = useCallback(async () => {
    setIsRadarLoading(true);
    try {
      const meta = await fetchLiveRadarMetadata();
      setRadarMeta(meta);
      if (meta && meta.frames.length > 0) {
        // Start on latest live past frame
        const latestIdx = Math.max(0, (meta.pastCount || meta.frames.length) - 1);
        setActiveFrameIdx(latestIdx);
      }
    } catch (err) {
      console.warn('Weather radar telemetry error:', err);
    } finally {
      setIsRadarLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRadar();
  }, [loadRadar]);

  // Manage Leaflet Weather Radar Tile Layer
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (!isRadarActive || !radarMeta || radarMeta.frames.length === 0) {
      if (radarTileLayerRef.current && map.hasLayer(radarTileLayerRef.current)) {
        map.removeLayer(radarTileLayerRef.current);
      }
      return;
    }

    const currentFrame = radarMeta.frames[activeFrameIdx] || radarMeta.frames[0];
    if (!currentFrame) return;

    const tileUrl = buildRadarTileUrl(
      radarMeta.host,
      currentFrame.path,
      radarPaletteId,
      radarSmooth,
      true
    );

    if (!radarTileLayerRef.current) {
      const radarLayer = L.tileLayer(tileUrl, {
        maxZoom: 19,
        opacity: radarOpacity,
        crossOrigin: true,
        zIndex: 5
      });
      radarLayer.addTo(map);
      radarTileLayerRef.current = radarLayer;
    } else {
      radarTileLayerRef.current.setUrl(tileUrl);
      radarTileLayerRef.current.setOpacity(radarOpacity);
      if (!map.hasLayer(radarTileLayerRef.current)) {
        map.addLayer(radarTileLayerRef.current);
      }
    }
  }, [isRadarActive, radarMeta, activeFrameIdx, radarPaletteId, radarSmooth, radarOpacity]);

  // Weather Radar Animation Player Loop
  useEffect(() => {
    if (!isPlayingRadar || !isRadarActive || !radarMeta || radarMeta.frames.length === 0) {
      return;
    }

    const timer = setInterval(() => {
      setActiveFrameIdx((prev) => (prev + 1) % radarMeta.frames.length);
    }, 850);

    return () => clearInterval(timer);
  }, [isPlayingRadar, isRadarActive, radarMeta]);

  // Render & update vector layers based on toggles
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    const { sarWater, riskZones, sensors, infrastructure, evacRoutes } = layerGroupsRef.current;

    // 1. SAR Inundation Water Layer (North East River Basins & Flash Sectors)
    sarWater.clearLayers();
    if (layers.sarWater) {
      // Zone A: Sonapur NH6 & Lubha Flash Flood Sector (Meghalaya)
      const sonapurFloodCoords: L.LatLngExpression[] = [
        [25.1350, 92.3200],
        [25.1400, 92.3850],
        [25.0900, 92.4100],
        [25.0750, 92.3400]
      ];

      // Zone B: Imphal Valley / Nambul River Overflow (Manipur)
      const imphalFloodCoords: L.LatLngExpression[] = [
        [24.8400, 93.8900],
        [24.8450, 93.9400],
        [24.7900, 93.9500],
        [24.7850, 93.9000]
      ];

      // Zone C: Guwahati Brahmaputra Riparian Inundation (Assam)
      const guwahatiFloodCoords: L.LatLngExpression[] = [
        [26.1800, 91.6600],
        [26.1900, 91.7500],
        [26.1400, 91.7600],
        [26.1300, 91.6800]
      ];

      const floodPolygon1 = L.polygon(sonapurFloodCoords, {
        color: '#3b82f6',
        weight: 2,
        fillColor: '#2563eb',
        fillOpacity: 0.45,
        dashArray: '4, 4'
      }).bindPopup(`
        <div class="p-2 font-sans">
          <div class="flex items-center justify-between gap-2 border-b border-neutral-700 pb-1 mb-2">
            <span class="text-xs font-bold text-blue-400">Sentinel-1 SAR Extent</span>
            <span class="text-[10px] bg-blue-500/20 text-blue-300 px-1.5 py-0.5 rounded font-mono">ZONE A: NH6 SONAPUR</span>
          </div>
          <p class="text-xs text-neutral-300"><strong>Inundation Area:</strong> 22.4 km²</p>
          <p class="text-xs text-neutral-300"><strong>Max Water Depth:</strong> 2.6 meters</p>
          <p class="text-xs text-neutral-300"><strong>Backscatter Threshold:</strong> -16.4 dB</p>
        </div>
      `);

      const floodPolygon2 = L.polygon(imphalFloodCoords, {
        color: '#3b82f6',
        weight: 1.5,
        fillColor: '#3b82f6',
        fillOpacity: 0.35
      }).bindPopup(`
        <div class="p-2 font-sans">
          <div class="flex items-center justify-between gap-2 border-b border-neutral-700 pb-1 mb-2">
            <span class="text-xs font-bold text-blue-400">Imphal Basin Overflow</span>
            <span class="text-[10px] bg-blue-500/20 text-blue-300 px-1.5 py-0.5 rounded font-mono">ZONE B: IMPHAL</span>
          </div>
          <p class="text-xs text-neutral-300"><strong>Area:</strong> 12.8 km² | <strong>Depth:</strong> 1.9m</p>
        </div>
      `);

      const floodPolygon3 = L.polygon(guwahatiFloodCoords, {
        color: '#3b82f6',
        weight: 1.5,
        fillColor: '#3b82f6',
        fillOpacity: 0.35
      }).bindPopup(`
        <div class="p-2 font-sans">
          <div class="flex items-center justify-between gap-2 border-b border-neutral-700 pb-1 mb-2">
            <span class="text-xs font-bold text-blue-400">Brahmaputra Riparian Inundation</span>
            <span class="text-[10px] bg-blue-500/20 text-blue-300 px-1.5 py-0.5 rounded font-mono">ZONE C: GUWAHATI</span>
          </div>
          <p class="text-xs text-neutral-300"><strong>Area:</strong> 7.6 km² | <strong>Depth:</strong> 1.4m</p>
        </div>
      `);

      sarWater.addLayer(floodPolygon1);
      sarWater.addLayer(floodPolygon2);
      sarWater.addLayer(floodPolygon3);
    }

    // 2. AI Risk Contours
    riskZones.clearLayers();
    if (layers.riskZones) {
      // Critical Red Risk Circle (NH6 Sonapur Landslide & Flood Corridor)
      const criticalRiskCircle = L.circle([25.1050, 92.3550], {
        radius: 6500,
        color: '#ef4444',
        weight: 2,
        fillColor: '#ef4444',
        fillOpacity: 0.2
      }).bindPopup(`
        <div class="p-2 font-sans">
          <span class="text-xs font-black text-red-500 uppercase">CRITICAL FLOOD & LANDSLIDE RISK (91% Prob)</span>
          <p class="text-xs text-neutral-300 mt-1">XGBoost ML model projects extreme flash torrent & slope failure on NH6.</p>
        </div>
      `);

      // High Orange Risk Circle (Imphal Valley Basin)
      const highRiskCircle = L.circle([24.8100, 93.9200], {
        radius: 5500,
        color: '#f97316',
        weight: 1.5,
        fillColor: '#f97316',
        fillOpacity: 0.18
      }).bindPopup(`
        <div class="p-2 font-sans">
          <span class="text-xs font-bold text-orange-400 uppercase">HIGH INUNDATION RISK (78% Prob)</span>
          <p class="text-xs text-neutral-300 mt-1">Nambul & Imphal river confluence backflow in low-lying wards.</p>
        </div>
      `);

      // Moderate Yellow Risk Circle (Guwahati Riparian Belt)
      const modRiskCircle = L.circle([26.1500, 91.7100], {
        radius: 5000,
        color: '#eab308',
        weight: 1.5,
        fillColor: '#eab308',
        fillOpacity: 0.15
      });

      riskZones.addLayer(criticalRiskCircle);
      riskZones.addLayer(highRiskCircle);
      riskZones.addLayer(modRiskCircle);
    }

    // 3. IoT River Gauge Sensors
    sensors.clearLayers();
    if (layers.sensors) {
      MOCK_SENSORS.forEach((s) => {
        const isAnomaly = s.status === 'POTENTIALLY COMPROMISED';
        const color = isAnomaly ? '#ef4444' : '#22c55e';
        const iconHtml = `
          <div class="relative flex items-center justify-center">
            ${isAnomaly ? '<span class="absolute w-8 h-8 rounded-full bg-red-500/30 animate-ping"></span>' : ''}
            <div class="w-6 h-6 rounded-full flex items-center justify-center font-bold text-[10px] text-white shadow-lg border-2" style="background-color: ${color}; border-color: ${isAnomaly ? '#fca5a5' : '#86efac'};">
              ${isAnomaly ? '!' : 'S'}
            </div>
          </div>
        `;

        const sensorIcon = L.divIcon({
          html: iconHtml,
          className: 'custom-sensor-icon',
          iconSize: [24, 24],
          iconAnchor: [12, 12]
        });

        const marker = L.marker([s.lat, s.lng], { icon: sensorIcon }).bindPopup(`
          <div class="p-2 font-sans">
            <div class="flex items-center justify-between gap-2 border-b border-neutral-700 pb-1 mb-2">
              <span class="text-xs font-bold text-white">${s.name} (${s.sensor_code})</span>
              <span class="text-[9px] px-1.5 py-0.5 rounded font-mono font-bold ${
                isAnomaly ? 'bg-red-500/20 text-red-400 border border-red-500/40' : 'bg-green-500/20 text-green-400'
              }">${s.status}</span>
            </div>
            <p class="text-xs text-neutral-300"><strong>River Level:</strong> <span class="font-mono text-white text-sm font-bold">${s.water_level_m}m</span> (Danger: ${s.danger_mark_m}m)</p>
            <p class="text-xs text-neutral-300"><strong>Trust Score:</strong> <span class="font-mono ${isAnomaly ? 'text-red-400 font-bold' : 'text-green-400'}">${s.trust_score_pct}%</span></p>
            <p class="text-xs text-neutral-300"><strong>Z-Score:</strong> <span class="font-mono">${s.statistical_z_score}</span></p>
            ${isAnomaly ? `<p class="text-[11px] text-red-400 mt-2 bg-red-950/40 p-1.5 rounded border border-red-800/60">⚠️ Deviates by +170% from adjacent peer sensors (${s.neighbor_mean_m}m avg). Flagged by Isolation Forest.</p>` : ''}
          </div>
        `);

        marker.on('click', () => onSelectSensor && onSelectSensor(s));
        sensors.addLayer(marker);
      });
    }

    // 4. Critical Infrastructure & Affected Villages
    infrastructure.clearLayers();
    if (layers.infrastructure) {
      // Hospitals & Shelters
      MOCK_INFRASTRUCTURE.forEach((inf) => {
        const isHospital = inf.type === 'hospital';
        const isShelter = inf.type === 'shelter';
        const isBridge = inf.type === 'bridge';

        let badgeBg = '#22c55e';
        let label = 'S';
        if (isHospital) { badgeBg = inf.status === 'CRITICAL' ? '#ef4444' : inf.status === 'AT_RISK' ? '#f97316' : '#22c55e'; label = 'H'; }
        if (isShelter) { badgeBg = '#10b981'; label = 'R'; }
        if (isBridge) { badgeBg = inf.status === 'CRITICAL' ? '#ef4444' : '#3b82f6'; label = 'B'; }

        const iconHtml = `
          <div class="w-6 h-6 rounded flex items-center justify-center font-bold text-[10px] text-white shadow-md border" style="background-color: ${badgeBg}; border-color: rgba(255,255,255,0.4);">
            ${label}
          </div>
        `;

        const icon = L.divIcon({
          html: iconHtml,
          className: 'custom-inf-icon',
          iconSize: [24, 24],
          iconAnchor: [12, 12]
        });

        const marker = L.marker([inf.lat, inf.lng], { icon }).bindPopup(`
          <div class="p-2 font-sans">
            <div class="flex items-center justify-between gap-2 border-b border-neutral-700 pb-1 mb-1">
              <span class="text-xs font-bold text-white">${inf.name}</span>
              <span class="text-[9px] px-1 py-0.5 rounded font-mono font-bold bg-neutral-800 text-neutral-300 uppercase">${inf.status}</span>
            </div>
            <p class="text-xs text-neutral-300 mt-1">${inf.details}</p>
            ${inf.capacity ? `<p class="text-xs text-neutral-400 mt-1 font-mono">Capacity: ${inf.occupancy} / ${inf.capacity} persons</p>` : ''}
          </div>
        `);

        marker.on('click', () => onSelectFeature && onSelectFeature(inf));
        infrastructure.addLayer(marker);
      });

      // Villages
      MOCK_VILLAGES.forEach((vil) => {
        const isCritical = vil.status === 'CRITICAL';
        const isAtRisk = vil.status === 'AT_RISK';

        const iconHtml = `
          <div class="flex items-center gap-1 px-1.5 py-0.5 rounded border text-[10px] font-bold ${
            isCritical
              ? 'bg-red-950/80 border-red-500 text-red-300'
              : isAtRisk
              ? 'bg-orange-950/80 border-orange-500 text-orange-300'
              : 'bg-neutral-900/80 border-neutral-700 text-neutral-300'
          }">
            <span class="w-1.5 h-1.5 rounded-full ${isCritical ? 'bg-red-500 animate-pulse' : isAtRisk ? 'bg-orange-400' : 'bg-emerald-400'}"></span>
            <span>${vil.name}</span>
          </div>
        `;

        const icon = L.divIcon({
          html: iconHtml,
          className: 'custom-vil-icon',
          iconSize: [80, 20],
          iconAnchor: [40, 10]
        });

        const marker = L.marker([vil.lat, vil.lng], { icon }).bindPopup(`
          <div class="p-2 font-sans">
            <span class="text-xs font-bold text-white">${vil.name}</span>
            <p class="text-xs text-neutral-300 mt-1"><strong>Population:</strong> ${vil.population?.toLocaleString()}</p>
            <p class="text-xs text-neutral-300"><strong>Water Depth:</strong> ${vil.waterDepthM}m</p>
            <p class="text-xs text-neutral-400 mt-1">${vil.details}</p>
          </div>
        `);

        infrastructure.addLayer(marker);
      });
    }

    // 5. Evacuation Corridors
    evacRoutes.clearLayers();
    if (layers.evacRoutes) {
      // Recommended Safe Route (Green)
      const safeLine = L.polyline(MOCK_EVACUATION_ROUTES.safe_route.waypoints as L.LatLngExpression[], {
        color: '#10b981',
        weight: 5,
        opacity: 0.9
      }).bindPopup(`
        <div class="p-2 font-sans">
          <span class="text-xs font-black text-emerald-400 uppercase">AI SAFE EVACUATION CORRIDOR</span>
          <p class="text-xs text-neutral-300 mt-1">Mawphlang Ridge & NH40 -> JN Stadium Polo Grounds Hub</p>
          <p class="text-xs text-neutral-400 font-mono mt-1">Distance: 34.2 km | Time: ~42 mins (Clear & Elevated)</p>
        </div>
      `);

      // Blocked / Impassable Direct Route (Red Dashed)
      const directLine = L.polyline(MOCK_EVACUATION_ROUTES.direct_route.waypoints as L.LatLngExpression[], {
        color: '#ef4444',
        weight: 4,
        dashArray: '6, 8',
        opacity: 0.85
      }).bindPopup(`
        <div class="p-2 font-sans">
          <span class="text-xs font-black text-red-500 uppercase">DANGEROUS / IMPASSABLE CORRIDOR</span>
          <p class="text-xs text-neutral-300 mt-1">NH6 Sonapur Tunnel Cut (2.6m water + mudslide)</p>
          <p class="text-xs text-red-400 font-mono mt-1">Do not route heavy emergency convoys here.</p>
        </div>
      `);

      evacRoutes.addLayer(safeLine);
      evacRoutes.addLayer(directLine);
    }
  }, [layers, onSelectSensor, onSelectFeature]);

  // Recenter map handler to Shillong Regional Center
  const handleRecenter = () => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.flyTo(SHILLONG_CENTER, 7.5, { duration: 1.2 });
    }
  };

  const activeFrame = radarMeta?.frames?.[activeFrameIdx];
  const activeFrameInfo = activeFrame
    ? formatRadarTime(activeFrame.time)
    : { formatted: '--:--', relative: 'STANDBY', isLive: false };

  return (
    <div className="flex-1 relative h-full bg-[#0a0a0a] overflow-hidden select-none">
      {/* Map Container */}
      <div ref={mapContainerRef} className="w-full h-full z-0" />

      {/* Background Subtle Tactical Grid */}
      <div className="absolute inset-0 pointer-events-none opacity-20 bg-tactical-grid z-0" />

      {/* Floating Top Left: Situation Analysis HUD */}
      <div className="absolute top-4 left-4 z-10 flex gap-3 pointer-events-auto">
        <div className="bg-[#0d0d0d]/95 backdrop-blur border border-neutral-800 p-4 rounded shadow-2xl w-72">
          <div className="flex items-center justify-between mb-3 border-b border-neutral-800 pb-2">
            <h2 className="text-xs font-bold uppercase tracking-widest text-neutral-300 flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5 text-red-500" />
              Regional SITREP HUD
            </h2>
            <span className="px-2 py-0.5 bg-red-600 text-[9px] font-black rounded text-white tracking-wider animate-pulse">
              LIVE
            </span>
          </div>

          <div className="space-y-3">
            <div>
              <p className="text-[10px] text-neutral-500 uppercase font-semibold">Active Inundation Hotspot</p>
              <p className="text-sm font-bold text-white">NH6 Sonapur & Imphal Valley</p>
            </div>

            <div className="grid grid-cols-2 gap-3 py-2 border-y border-neutral-800/80">
              <div>
                <p className="text-[10px] text-neutral-500 uppercase">Pop. at Risk</p>
                <p className="text-xl font-mono font-bold text-red-400 tracking-tight">28,600</p>
              </div>
              <div>
                <p className="text-[10px] text-neutral-500 uppercase">Affected Villages</p>
                <p className="text-xl font-mono font-bold text-white tracking-tight">16</p>
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between items-center text-[10px]">
                <span className="text-neutral-400 uppercase font-medium">Multi-Source Confidence</span>
                <span className="font-mono font-bold text-green-400">92% (High Consensus)</span>
              </div>
              <div className="w-full h-1.5 bg-neutral-800 rounded-full overflow-hidden">
                <div className="w-[92%] h-full bg-gradient-to-r from-blue-500 to-green-500" />
              </div>
            </div>

            <div className="pt-1 flex justify-between items-center text-[10px] text-neutral-400 font-mono">
              <span>Peak Depth: <strong className="text-white">2.6m</strong></span>
              <span>Discharge: <strong className="text-white">34k cusecs</strong></span>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Center-Top: Live Doppler Weather Radar Control HUD */}
      {isRadarActive && (
        <div className="absolute top-4 left-4 right-4 md:left-80 md:right-auto md:w-[430px] z-20 pointer-events-auto">
          <div className="bg-[#0d0d0d]/95 backdrop-blur-md border border-neutral-800 rounded-lg shadow-2xl overflow-hidden transition-all">
            {/* Header */}
            <div className="flex items-center justify-between px-3 py-2 bg-neutral-900/90 border-b border-neutral-800">
              <div className="flex items-center gap-2">
                <div className="relative flex items-center justify-center">
                  <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping absolute" />
                  <CloudRain className="w-4 h-4 text-cyan-400 relative z-10" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold uppercase tracking-wider text-white">Live Doppler Radar</span>
                    <span className="px-1.5 py-0.5 bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-[9px] font-mono font-bold rounded">
                      {activeFrame?.type === 'nowcast' ? 'NOWCAST' : 'LIVE SCAN'}
                    </span>
                  </div>
                  <p className="text-[10px] text-neutral-400 font-mono">
                    {activeFrameInfo.formatted} • <span className={activeFrameInfo.isLive ? 'text-emerald-400 font-bold' : 'text-cyan-400'}>{activeFrameInfo.relative}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={loadRadar}
                  disabled={isRadarLoading}
                  title="Refresh Live Radar Sweep"
                  className="p-1.5 rounded hover:bg-neutral-800 text-neutral-400 hover:text-white transition-colors"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isRadarLoading ? 'animate-spin text-cyan-400' : ''}`} />
                </button>
                <button
                  onClick={() => setIsRadarPanelOpen(!isRadarPanelOpen)}
                  title={isRadarPanelOpen ? "Minimize Radar Controls" : "Expand Radar Controls"}
                  className="p-1.5 rounded hover:bg-neutral-800 text-neutral-400 hover:text-white transition-colors"
                >
                  {isRadarPanelOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>
                <button
                  onClick={() => setIsRadarActive(false)}
                  title="Disable Weather Radar Overlay"
                  className="p-1.5 rounded hover:bg-neutral-800 text-neutral-400 hover:text-red-400 transition-colors"
                >
                  <EyeOff className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Expanded Controls Body */}
            {isRadarPanelOpen && (
              <div className="p-3 space-y-3">
                {/* Playback Controls & Frame Slider */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className="text-neutral-400 flex items-center gap-1.5">
                      <span className={`w-2 h-2 rounded-full ${activeFrame?.type === 'nowcast' ? 'bg-amber-400' : 'bg-emerald-400'}`} />
                      {activeFrame?.type === 'nowcast' ? 'Nowcast Projection (+10m to +30m)' : 'Past Radar Sweeps (10-min interval)'}
                    </span>
                    <span className="text-cyan-300 font-bold">
                      Frame {activeFrameIdx + 1} / {radarMeta?.frames.length || 1}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setIsPlayingRadar(!isPlayingRadar)}
                      title={isPlayingRadar ? "Pause Loop" : "Play Animated Radar Loop"}
                      className={`p-2 rounded font-bold transition-all flex items-center justify-center ${
                        isPlayingRadar
                          ? 'bg-amber-500 hover:bg-amber-400 text-black shadow-md shadow-amber-500/30'
                          : 'bg-cyan-600 hover:bg-cyan-500 text-white shadow-md shadow-cyan-600/30'
                      }`}
                    >
                      {isPlayingRadar ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
                    </button>

                    <button
                      onClick={() => {
                        setIsPlayingRadar(false);
                        setActiveFrameIdx((prev) => (prev - 1 + (radarMeta?.frames.length || 1)) % (radarMeta?.frames.length || 1));
                      }}
                      title="Step Backward (-10m)"
                      className="p-2 rounded bg-neutral-800 hover:bg-neutral-700 text-neutral-300 transition-colors"
                    >
                      <SkipBack className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => {
                        setIsPlayingRadar(false);
                        setActiveFrameIdx((prev) => (prev + 1) % (radarMeta?.frames.length || 1));
                      }}
                      title="Step Forward (+10m)"
                      className="p-2 rounded bg-neutral-800 hover:bg-neutral-700 text-neutral-300 transition-colors"
                    >
                      <SkipForward className="w-3.5 h-3.5" />
                    </button>

                    {/* Timeline Range Scrubber */}
                    <input
                      type="range"
                      min={0}
                      max={Math.max(0, (radarMeta?.frames.length || 1) - 1)}
                      value={activeFrameIdx}
                      onChange={(e) => {
                        setIsPlayingRadar(false);
                        setActiveFrameIdx(Number(e.target.value));
                      }}
                      className="flex-1 accent-cyan-400 h-1.5 bg-neutral-800 rounded-lg cursor-pointer"
                    />

                    <button
                      onClick={() => {
                        if (radarMeta) {
                          const latestPastIdx = Math.max(0, (radarMeta.pastCount || radarMeta.frames.length) - 1);
                          setActiveFrameIdx(latestPastIdx);
                        }
                      }}
                      title="Jump to Current Live Frame"
                      className={`px-2 py-1 text-[10px] font-mono font-bold rounded uppercase transition-colors ${
                        activeFrameInfo.isLive
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                          : 'bg-neutral-800 hover:bg-neutral-700 text-neutral-400'
                      }`}
                    >
                      LIVE
                    </button>
                  </div>
                </div>

                {/* Precipitation Intensity Scale Legend */}
                <div className="pt-2 border-t border-neutral-800/80 space-y-1.5">
                  <div className="flex items-center justify-between text-[10px] text-neutral-400">
                    <span className="font-semibold uppercase tracking-wider text-neutral-400">Precipitation Intensity</span>
                    <span className="font-mono text-cyan-400">dBZ Reflectivity Scale</span>
                  </div>
                  {/* Visual multi-segment color gradient bar */}
                  <div className="h-2 rounded-full overflow-hidden flex shadow-inner">
                    <div className="w-[20%] bg-blue-500" title="10-20 dBZ: Light Rain (0.5 - 2 mm/h)" />
                    <div className="w-[25%] bg-green-500" title="20-35 dBZ: Moderate Rain (2 - 8 mm/h)" />
                    <div className="w-[25%] bg-yellow-400" title="35-45 dBZ: Heavy Rain (8 - 25 mm/h)" />
                    <div className="w-[20%] bg-red-500" title="45-55 dBZ: Torrential Downpour (25 - 50 mm/h)" />
                    <div className="w-[10%] bg-fuchsia-600 animate-pulse" title=">55 dBZ: Cloudburst / Flash Flood Risk" />
                  </div>
                  <div className="flex justify-between text-[9px] font-mono text-neutral-400 px-0.5">
                    <span>Light (15)</span>
                    <span>Moderate (30)</span>
                    <span>Heavy (45)</span>
                    <span className="text-red-400 font-bold">Torrential (&gt;55 dBZ)</span>
                  </div>
                </div>

                {/* Opacity & Palette Settings */}
                <div className="pt-2 border-t border-neutral-800/80 grid grid-cols-2 gap-3 items-center">
                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px] text-neutral-400">
                      <span>Layer Opacity</span>
                      <span className="font-mono text-white font-bold">{Math.round(radarOpacity * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min={0.15}
                      max={1.0}
                      step={0.05}
                      value={radarOpacity}
                      onChange={(e) => setRadarOpacity(parseFloat(e.target.value))}
                      className="w-full accent-cyan-400 h-1.5 bg-neutral-800 rounded-lg cursor-pointer"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px] text-neutral-400">
                      <span>Color Palette</span>
                      <span className="font-mono text-cyan-400 text-[9px]">
                        {RADAR_PALETTES.find((p) => p.id === radarPaletteId)?.name.split(' ')[0]}
                      </span>
                    </div>
                    <select
                      value={radarPaletteId}
                      onChange={(e) => setRadarPaletteId(Number(e.target.value))}
                      className="w-full text-xs font-mono bg-neutral-800 border border-neutral-700 text-neutral-200 rounded px-2 py-1 outline-none"
                    >
                      {RADAR_PALETTES.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Floating Top Right: Map Controls */}
      <div className="absolute top-4 right-4 z-10 flex flex-col items-end gap-2 pointer-events-auto">
        <div className="flex flex-col gap-2">
          <button
            onClick={() => mapInstanceRef.current?.zoomIn()}
            title="Zoom In"
            className="w-9 h-9 bg-[#0d0d0d]/90 hover:bg-neutral-800 border border-neutral-800 text-neutral-200 rounded flex items-center justify-center shadow-lg text-base font-bold transition-colors"
          >
            +
          </button>
          <button
            onClick={() => mapInstanceRef.current?.zoomOut()}
            title="Zoom Out"
            className="w-9 h-9 bg-[#0d0d0d]/90 hover:bg-neutral-800 border border-neutral-800 text-neutral-200 rounded flex items-center justify-center shadow-lg text-base font-bold transition-colors"
          >
            -
          </button>
          <button
            onClick={handleRecenter}
            title="Focus North East Regional Hub (Shillong)"
            className="w-9 h-9 bg-[#0d0d0d]/90 hover:bg-neutral-800 border border-neutral-800 text-blue-400 rounded flex items-center justify-center shadow-lg transition-colors"
          >
            <Navigation className="w-4 h-4" />
          </button>
          <button
            onClick={() => {
              setIsRadarActive((prev) => !prev);
              if (!isRadarActive) {
                setIsRadarPanelOpen(true);
              }
            }}
            title={isRadarActive ? "Disable Live Weather Radar Overlay" : "Enable Live Weather Radar Overlay"}
            className={`w-9 h-9 border rounded flex items-center justify-center shadow-lg transition-all relative ${
              isRadarActive
                ? 'bg-cyan-600 border-cyan-400 text-white shadow-cyan-600/30'
                : 'bg-[#0d0d0d]/90 hover:bg-neutral-800 border-neutral-800 text-neutral-400'
            }`}
          >
            <CloudRain className="w-4 h-4" />
            {isRadarActive && (
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-cyan-400 border border-black animate-ping" />
            )}
          </button>
          <button
            onClick={() => setIsLayerMenuOpen(!isLayerMenuOpen)}
            title="Change Basemap (No API Key Required)"
            className={`w-9 h-9 border rounded flex items-center justify-center shadow-lg transition-colors ${
              isLayerMenuOpen
                ? 'bg-cyan-600 border-cyan-500 text-white'
                : activeBaseLayer === 'satellite'
                ? 'bg-blue-600/20 border-blue-500 text-blue-300'
                : 'bg-[#0d0d0d]/90 hover:bg-neutral-800 border-neutral-800 text-neutral-400'
            }`}
          >
            <Layers className="w-4 h-4" />
          </button>
        </div>

        {/* Basemap Switcher Popover */}
        {isLayerMenuOpen && (
          <div className="w-56 bg-[#0d0d0d]/95 backdrop-blur border border-neutral-800 rounded-lg p-3 shadow-2xl space-y-2 mt-1">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-1.5 mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-300 flex items-center gap-1.5">
                <MapIcon className="w-3.5 h-3.5 text-cyan-400" />
                Open Basemaps
              </span>
              <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                NO KEY REQ
              </span>
            </div>

            <button
              onClick={() => {
                setActiveBaseLayer('dark');
                setIsLayerMenuOpen(false);
              }}
              className={`w-full text-left px-2.5 py-1.5 rounded text-xs font-mono flex items-center justify-between transition-colors ${
                activeBaseLayer === 'dark'
                  ? 'bg-blue-600/20 border border-blue-500/40 text-blue-300'
                  : 'text-neutral-400 hover:bg-neutral-800/80 hover:text-neutral-200'
              }`}
            >
              <span>Tactical Dark</span>
              {activeBaseLayer === 'dark' && <Check className="w-3.5 h-3.5 text-blue-400" />}
            </button>

            <button
              onClick={() => {
                setActiveBaseLayer('satellite');
                setIsLayerMenuOpen(false);
              }}
              className={`w-full text-left px-2.5 py-1.5 rounded text-xs font-mono flex items-center justify-between transition-colors ${
                activeBaseLayer === 'satellite'
                  ? 'bg-blue-600/20 border border-blue-500/40 text-blue-300'
                  : 'text-neutral-400 hover:bg-neutral-800/80 hover:text-neutral-200'
              }`}
            >
              <span>Satellite Recon (ESRI)</span>
              {activeBaseLayer === 'satellite' && <Check className="w-3.5 h-3.5 text-blue-400" />}
            </button>

            <button
              onClick={() => {
                setActiveBaseLayer('osm');
                setIsLayerMenuOpen(false);
              }}
              className={`w-full text-left px-2.5 py-1.5 rounded text-xs font-mono flex items-center justify-between transition-colors ${
                activeBaseLayer === 'osm'
                  ? 'bg-blue-600/20 border border-blue-500/40 text-blue-300'
                  : 'text-neutral-400 hover:bg-neutral-800/80 hover:text-neutral-200'
              }`}
            >
              <span>OpenStreetMap (OSM)</span>
              {activeBaseLayer === 'osm' && <Check className="w-3.5 h-3.5 text-blue-400" />}
            </button>

            <button
              onClick={() => {
                setActiveBaseLayer('topo');
                setIsLayerMenuOpen(false);
              }}
              className={`w-full text-left px-2.5 py-1.5 rounded text-xs font-mono flex items-center justify-between transition-colors ${
                activeBaseLayer === 'topo'
                  ? 'bg-blue-600/20 border border-blue-500/40 text-blue-300'
                  : 'text-neutral-400 hover:bg-neutral-800/80 hover:text-neutral-200'
              }`}
            >
              <span>Topographic Contours</span>
              {activeBaseLayer === 'topo' && <Check className="w-3.5 h-3.5 text-blue-400" />}
            </button>

            <div className="pt-2 border-t border-neutral-800/80 text-[10px] text-neutral-500 flex items-center gap-1.5">
              <Globe className="w-3 h-3 text-emerald-400" />
              <span>100% Free Public Geospatial CDNs</span>
            </div>
          </div>
        )}
      </div>

      {/* Floating Bottom Center: Tactical Quick HUD */}
      <div className="absolute bottom-4 left-4 right-4 z-10 pointer-events-auto">
        <div className="bg-[#0d0d0d]/95 backdrop-blur border border-neutral-800 px-5 py-3 rounded shadow-2xl flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-8">
            {/* Sentinel-1 Metric */}
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded bg-blue-600/20 flex items-center justify-center text-blue-400 border border-blue-500/30">
                <span className="font-bold text-xs font-mono">S1</span>
              </div>
              <div>
                <p className="text-[10px] text-neutral-500 uppercase font-semibold">Sentinel-1 Inundation</p>
                <p className="text-xs font-bold text-white font-mono">42.8 km² Extent (+24.6 km²)</p>
              </div>
            </div>

            {/* Tactical Rescue Metric */}
            <div className="flex items-center gap-3 border-l border-neutral-800 pl-8">
              <div className="w-8 h-8 rounded bg-orange-600/20 flex items-center justify-center text-orange-400 border border-orange-500/30">
                <span className="font-bold text-xs font-mono">R</span>
              </div>
              <div>
                <p className="text-[10px] text-neutral-500 uppercase font-semibold">NDRF / SDRF Units</p>
                <p className="text-xs font-bold text-white font-mono">18 Teams / 8 Boats Active</p>
              </div>
            </div>

            {/* Evacuation Status */}
            <div className="hidden md:flex items-center gap-3 border-l border-neutral-800 pl-8">
              <div className="w-8 h-8 rounded bg-emerald-600/20 flex items-center justify-center text-emerald-400 border border-emerald-500/30">
                <Check className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[10px] text-neutral-500 uppercase font-semibold">Safe Evacuation Corridor</p>
                <p className="text-xs font-bold text-emerald-400 font-mono">Mawphlang Ridge (42 min)</p>
              </div>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="flex items-center gap-3">
            <button
              onClick={onOpenDetails}
              className="px-3.5 py-1.5 bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 text-xs font-bold text-neutral-200 rounded uppercase font-mono tracking-wider transition-colors"
            >
              Exposed Assets
            </button>
            <button
              onClick={onOpenBroadcast}
              className="px-4 py-1.5 bg-red-600 hover:bg-red-500 text-xs font-bold text-white rounded uppercase font-mono tracking-wider shadow-lg shadow-red-600/30 transition-colors"
            >
              Issue CAP Warning
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
