/**
 * DRISHTI Geospatial Data Service Layer
 * 
 * Implements a robust data access and spatial query layer modeled on SQLAlchemy 2.0
 * & GeoAlchemy2 patterns. Provides secure, parameterized methods for fetching,
 * filtering, and analyzing geospatial disaster data (hazard zones, shelter status,
 * disaster events, and critical infrastructure) from PostgreSQL/PostGIS.
 */

import { fetchJson } from './api';
import { AppConfig } from './config';
import {
  DisasterEventModel,
  FloodInundationZoneModel,
  CriticalInfrastructureModel,
  EvacuationCorridorModel,
  GeoJSONFeatureCollection,
  GeoPoint,
  GeoPolygon
} from './spatialDbService';

// Re-export common spatial models for direct database service consumers
export type {
  DisasterEventModel,
  FloodInundationZoneModel,
  CriticalInfrastructureModel,
  EvacuationCorridorModel,
  GeoJSONFeatureCollection,
  GeoPoint,
  GeoPolygon
};

/**
 * Spatial Query Filter Parameters
 */
export interface SpatialRadiusFilter {
  centerLng: number;
  centerLat: number;
  radiusKm: number;
  severity?: string;
  eventType?: string;
}

export interface SpatialBBoxFilter {
  minLng: number;
  minLat: number;
  maxLng: number;
  maxLat: number;
}

export interface HazardZoneFilter {
  hazardLevel?: 'EXTREME' | 'HIGH' | 'MODERATE' | 'LOW';
  minAreaSqKm?: number;
  basinName?: string;
  sarPassId?: string;
}

export interface ShelterStatusFilter {
  operationalStatus?: 'OPERATIONAL' | 'THREATENED' | 'INUNDATED' | 'OFFLINE';
  minRemainingCapacity?: number;
  nearLng?: number;
  nearLat?: number;
  maxDistanceKm?: number;
}

/**
 * Shelter Capacity & Operational Summary
 */
export interface ShelterStatusSummary {
  totalShelters: number;
  operationalShelters: number;
  threatenedShelters: number;
  inundatedShelters: number;
  totalCapacity: number;
  currentOccupancy: number;
  availableCapacity: number;
  utilizationRatePct: number;
  shelters: CriticalInfrastructureModel[];
}

/**
 * Hazard Zone Exposure Matrix
 */
export interface HazardZoneExposure {
  totalZoneAreaSqKm: number;
  atRiskPopulation: number;
  averageWaterDepthM: number;
  threatenedHospitals: number;
  threatenedShelters: number;
  threatenedBridges: number;
  extremeZonesCount: number;
  zones: FloodInundationZoneModel[];
}

/**
 * Fallback In-Memory PostGIS Geodesic Distance Calculator (Haversine formula)
 */
function calculateHaversineDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371.0; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180.0;
  const dLon = ((lon2 - lon1) * Math.PI) / 180.0;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180.0) *
      Math.cos((lat2 * Math.PI) / 180.0) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Disaster Event Repository (SQLAlchemy Pattern: DisasterEvent Table)
 */
export class DisasterEventRepository {
  /**
   * PostGIS ST_DWithin: Fetch disaster events within specified geodesic radius
   */
  static async findWithinRadius(filter: SpatialRadiusFilter): Promise<DisasterEventModel[]> {
    const params = new URLSearchParams({
      lng: filter.centerLng.toString(),
      lat: filter.centerLat.toString(),
      radius_km: filter.radiusKm.toString()
    });
    if (filter.severity) params.append('severity', filter.severity);
    if (filter.eventType) params.append('event_type', filter.eventType);

    const fallback: DisasterEventModel[] = [
      {
        id: 'evt-sonapur-01',
        event_type: 'MUDSLIDE',
        severity: 'CRITICAL',
        title: 'Sonapur Tunnel NH-6 Highway Landslide & Mudflow',
        description: 'Heavy precipitation triggered high-velocity slope failure across NH-6 corridor.',
        location_name: 'Sonapur Valley, Meghalaya (NH-6)',
        geometry: { type: 'Point', coordinates: [92.3685, 25.1142] },
        affected_radius_km: 8.5,
        inundation_depth_m: 2.4,
        water_level_m: 54.2,
        confidence_pct: 96.5,
        status: 'ACTIVE',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: 'evt-lamphel-02',
        event_type: 'FLASH_FLOOD',
        severity: 'CRITICAL',
        title: 'Lamphelpat Basin Flash Flooding',
        description: 'Nambul River overflow caused urban depression submergence.',
        location_name: 'Lamphelpat Basin, Imphal West',
        geometry: { type: 'Point', coordinates: [93.9182, 24.8194] },
        affected_radius_km: 6.2,
        inundation_depth_m: 1.8,
        water_level_m: 785.4,
        confidence_pct: 94.0,
        status: 'ACTIVE',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
    ];

    const res = await fetchJson<{ success: boolean; data: DisasterEventModel[] }>(
      `${AppConfig.apiBaseUrl}/spatial/disasters/radius?${params.toString()}`,
      undefined,
      { success: true, data: fallback }
    );

    return res.data || fallback;
  }

  /**
   * PostGIS ST_MakeEnvelope: Fetch disaster events within bounding box
   */
  static async findWithinBBox(bbox: SpatialBBoxFilter): Promise<DisasterEventModel[]> {
    const params = new URLSearchParams({
      min_lng: bbox.minLng.toString(),
      min_lat: bbox.minLat.toString(),
      max_lng: bbox.maxLng.toString(),
      max_lat: bbox.maxLat.toString()
    });

    const res = await fetchJson<{ success: boolean; data: DisasterEventModel[] }>(
      `${AppConfig.apiBaseUrl}/spatial/disasters/bbox?${params.toString()}`,
      undefined,
      { success: true, data: [] }
    );

    return res.data || [];
  }

  /**
   * Insert new disaster event with Point geometry validation
   */
  static async create(event: Omit<DisasterEventModel, 'id' | 'created_at' | 'updated_at'>): Promise<DisasterEventModel> {
    const res = await fetchJson<{ success: boolean; data: DisasterEventModel }>(
      `${AppConfig.apiBaseUrl}/spatial/disasters`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(event)
      }
    );
    return res.data;
  }
}

/**
 * Hazard Zone Repository (SQLAlchemy Pattern: FloodInundationZone Table)
 */
export class HazardZoneRepository {
  /**
   * Fetch all SAR-derived flood inundation polygons with optional filtering
   */
  static async findZones(filter?: HazardZoneFilter): Promise<FloodInundationZoneModel[]> {
    const params = new URLSearchParams();
    if (filter?.hazardLevel) params.append('hazard_level', filter.hazardLevel);
    if (filter?.minAreaSqKm) params.append('min_area_sqkm', filter.minAreaSqKm.toString());

    const fallback: FloodInundationZoneModel[] = [
      {
        id: 'zone-sar-01',
        zone_code: 'NER-BRAHMAPUTRA-SEC4',
        basin_name: 'Brahmaputra Riparian Zone',
        hazard_level: 'EXTREME',
        boundary: {
          type: 'Polygon',
          coordinates: [
            [
              [91.68, 26.12],
              [91.75, 26.19],
              [91.82, 26.17],
              [91.85, 26.11],
              [91.74, 26.08],
              [91.68, 26.12]
            ]
          ]
        },
        area_sqkm: 42.8,
        water_depth_avg_m: 2.15,
        estimated_population: 34500,
        dem_elevation_min_m: 48.0,
        dem_elevation_max_m: 62.5,
        sar_pass_id: 'S1A_IW_GRDH_1SDV_20260914',
        created_at: new Date().toISOString()
      },
      {
        id: 'zone-sar-02',
        zone_code: 'NER-BARAK-SEC2',
        basin_name: 'Barak Valley Lowlands',
        hazard_level: 'HIGH',
        boundary: {
          type: 'Polygon',
          coordinates: [
            [
              [92.74, 24.78],
              [92.83, 24.84],
              [92.91, 24.81],
              [92.86, 24.72],
              [92.77, 24.73],
              [92.74, 24.78]
            ]
          ]
        },
        area_sqkm: 28.4,
        water_depth_avg_m: 1.65,
        estimated_population: 18200,
        dem_elevation_min_m: 22.0,
        dem_elevation_max_m: 35.0,
        sar_pass_id: 'S1A_IW_GRDH_1SDV_20260914',
        created_at: new Date().toISOString()
      },
      {
        id: 'zone-sar-03',
        zone_code: 'NER-IMPHAL-SEC1',
        basin_name: 'Imphal Valley & Nambul Basin',
        hazard_level: 'EXTREME',
        boundary: {
          type: 'Polygon',
          coordinates: [
            [
              [93.88, 24.78],
              [93.94, 24.85],
              [93.98, 24.82],
              [93.95, 24.75],
              [93.89, 24.76],
              [93.88, 24.78]
            ]
          ]
        },
        area_sqkm: 19.6,
        water_depth_avg_m: 1.95,
        estimated_population: 26800,
        dem_elevation_min_m: 778.0,
        dem_elevation_max_m: 792.0,
        sar_pass_id: 'S1A_IW_GRDH_1SDV_20260915',
        created_at: new Date().toISOString()
      }
    ];

    const url = `${AppConfig.apiBaseUrl}/spatial/inundation-zones${params.toString() ? `?${params.toString()}` : ''}`;
    const res = await fetchJson<{ success: boolean; data: FloodInundationZoneModel[] }>(
      url,
      undefined,
      { success: true, data: fallback }
    );

    let zones = res.data || fallback;
    if (filter?.hazardLevel) {
      zones = zones.filter((z) => z.hazard_level === filter.hazardLevel);
    }
    if (filter?.minAreaSqKm) {
      zones = zones.filter((z) => z.area_sqkm >= filter.minAreaSqKm!);
    }
    return zones;
  }

  /**
   * Computes aggregated exposure analytics for active hazard zones
   */
  static async getHazardExposureAnalytics(): Promise<HazardZoneExposure> {
    const zones = await this.findZones();
    const infrastructure = await CriticalInfrastructureRepository.findAll();

    const totalArea = zones.reduce((acc, z) => acc + z.area_sqkm, 0);
    const totalPop = zones.reduce((acc, z) => acc + z.estimated_population, 0);
    const avgDepth = zones.length > 0 ? zones.reduce((acc, z) => acc + z.water_depth_avg_m, 0) / zones.length : 0;
    const extremeCount = zones.filter((z) => z.hazard_level === 'EXTREME').length;

    const threatenedHospitals = infrastructure.filter(
      (i) => i.category === 'HOSPITAL' && (i.operational_status === 'THREATENED' || i.operational_status === 'INUNDATED')
    ).length;

    const threatenedShelters = infrastructure.filter(
      (i) => i.category === 'RELIEF_SHELTER' && (i.operational_status === 'THREATENED' || i.operational_status === 'INUNDATED')
    ).length;

    const threatenedBridges = infrastructure.filter(
      (i) => i.category === 'BRIDGE' && (i.operational_status === 'THREATENED' || i.operational_status === 'INUNDATED')
    ).length;

    return {
      totalZoneAreaSqKm: parseFloat(totalArea.toFixed(2)),
      atRiskPopulation: totalPop,
      averageWaterDepthM: parseFloat(avgDepth.toFixed(2)),
      threatenedHospitals,
      threatenedShelters,
      threatenedBridges,
      extremeZonesCount: extremeCount,
      zones
    };
  }
}

/**
 * Shelter & Critical Infrastructure Repository (SQLAlchemy Pattern: CriticalInfrastructure Table)
 */
export class ShelterRepository {
  /**
   * Fetch all relief shelters with capacity metrics and operational status
   */
  static async findShelters(filter?: ShelterStatusFilter): Promise<CriticalInfrastructureModel[]> {
    const allAssets = await CriticalInfrastructureRepository.findAll();
    let shelters = allAssets.filter((a) => a.category === 'RELIEF_SHELTER');

    if (filter?.operationalStatus) {
      shelters = shelters.filter((s) => s.operational_status === filter.operationalStatus);
    }

    if (filter?.minRemainingCapacity) {
      shelters = shelters.filter((s) => (s.capacity - s.current_occupancy) >= filter.minRemainingCapacity!);
    }

    if (filter?.nearLng !== undefined && filter?.nearLat !== undefined && filter?.maxDistanceKm !== undefined) {
      shelters = shelters.filter((s) => {
        const dist = calculateHaversineDistanceKm(
          filter.nearLat!,
          filter.nearLng!,
          s.geometry.coordinates[1],
          s.geometry.coordinates[0]
        );
        return dist <= filter.maxDistanceKm!;
      });
    }

    return shelters;
  }

  /**
   * Get an operational summary of relief shelters across the region
   */
  static async getShelterStatusSummary(): Promise<ShelterStatusSummary> {
    const shelters = await this.findShelters();

    const totalShelters = shelters.length;
    const operational = shelters.filter((s) => s.operational_status === 'OPERATIONAL').length;
    const threatened = shelters.filter((s) => s.operational_status === 'THREATENED').length;
    const inundated = shelters.filter((s) => s.operational_status === 'INUNDATED' || s.operational_status === 'OFFLINE').length;

    const totalCap = shelters.reduce((sum, s) => sum + s.capacity, 0);
    const currentOcc = shelters.reduce((sum, s) => sum + s.current_occupancy, 0);
    const availCap = Math.max(0, totalCap - currentOcc);
    const utilRate = totalCap > 0 ? (currentOcc / totalCap) * 100 : 0;

    return {
      totalShelters,
      operationalShelters: operational,
      threatenedShelters: threatened,
      inundatedShelters: inundated,
      totalCapacity: totalCap,
      currentOccupancy: currentOcc,
      availableCapacity: availCap,
      utilizationRatePct: parseFloat(utilRate.toFixed(1)),
      shelters
    };
  }
}

/**
 * Critical Infrastructure General Repository
 */
export class CriticalInfrastructureRepository {
  private static defaultInfrastructure: CriticalInfrastructureModel[] = [
    {
      id: 'infra-hosp-01',
      name: 'Gauhati Medical College & Hospital (GMCH)',
      category: 'HOSPITAL',
      geometry: { type: 'Point', coordinates: [91.7725, 26.1558] },
      elevation_m: 64.5,
      capacity: 1200,
      current_occupancy: 940,
      operational_status: 'OPERATIONAL',
      inundation_risk_score: 12.0
    },
    {
      id: 'infra-hosp-02',
      name: 'RIMS Regional Institute of Medical Sciences Imphal',
      category: 'HOSPITAL',
      geometry: { type: 'Point', coordinates: [93.9214, 24.8142] },
      elevation_m: 784.0,
      capacity: 850,
      current_occupancy: 720,
      operational_status: 'THREATENED',
      inundation_risk_score: 78.5,
      distance_to_flood_m: 350
    },
    {
      id: 'infra-shelt-01',
      name: 'JN Stadium Emergency Relief Hub Shillong',
      category: 'RELIEF_SHELTER',
      geometry: { type: 'Point', coordinates: [91.8845, 25.5788] },
      elevation_m: 1496.0,
      capacity: 3500,
      current_occupancy: 1240,
      operational_status: 'OPERATIONAL',
      inundation_risk_score: 2.0
    },
    {
      id: 'infra-shelt-02',
      name: 'Sarusajai Multi-Purpose Relief Complex Guwahati',
      category: 'RELIEF_SHELTER',
      geometry: { type: 'Point', coordinates: [91.7580, 26.1150] },
      elevation_m: 58.0,
      capacity: 4200,
      current_occupancy: 2890,
      operational_status: 'OPERATIONAL',
      inundation_risk_score: 18.0
    },
    {
      id: 'infra-shelt-03',
      name: 'Khuman Lampak Main Stadium Shelter Imphal',
      category: 'RELIEF_SHELTER',
      geometry: { type: 'Point', coordinates: [93.9480, 24.8210] },
      elevation_m: 786.5,
      capacity: 2800,
      current_occupancy: 2150,
      operational_status: 'THREATENED',
      inundation_risk_score: 65.0,
      distance_to_flood_m: 420
    },
    {
      id: 'infra-brdg-01',
      name: 'Saraighat Rail-cum-Road Bridge (Brahmaputra)',
      category: 'BRIDGE',
      geometry: { type: 'Point', coordinates: [91.6890, 26.1750] },
      elevation_m: 54.0,
      capacity: 0,
      current_occupancy: 0,
      operational_status: 'OPERATIONAL',
      inundation_risk_score: 35.0
    },
    {
      id: 'infra-subst-01',
      name: 'Sonapur Grid Substation 132kV',
      category: 'POWER_SUBSTATION',
      geometry: { type: 'Point', coordinates: [92.3710, 25.1180] },
      elevation_m: 52.0,
      capacity: 0,
      current_occupancy: 0,
      operational_status: 'INUNDATED',
      inundation_risk_score: 95.0,
      distance_to_flood_m: 0
    }
  ];

  static async findAll(): Promise<CriticalInfrastructureModel[]> {
    const res = await fetchJson<{ success: boolean; data: CriticalInfrastructureModel[] }>(
      `${AppConfig.apiBaseUrl}/spatial/infrastructure/threatened`,
      undefined,
      { success: true, data: this.defaultInfrastructure }
    );
    return res.data || this.defaultInfrastructure;
  }

  static async findThreatened(minRiskScore: number = 50.0): Promise<CriticalInfrastructureModel[]> {
    const all = await this.findAll();
    return all.filter((i) => i.inundation_risk_score >= minRiskScore);
  }
}

/**
 * Spatial Risk Buffer Calculator (SQLAlchemy / PostGIS ST_Buffer + ST_Intersects Matrix)
 */
export class SpatialRiskService {
  /**
   * Computes buffer envelope around a center coordinate and identifies threatened assets
   */
  static async computeRiskBuffer(
    centerLng: number,
    centerLat: number,
    bufferKm: number
  ): Promise<{
    buffer_polygon: GeoPolygon;
    at_risk_population: number;
    threatened_infrastructure: CriticalInfrastructureModel[];
    estimated_economic_loss_crores: number;
  }> {
    const res = await fetchJson<{
      success: boolean;
      data: {
        buffer_polygon: GeoPolygon;
        at_risk_population: number;
        threatened_infrastructure: CriticalInfrastructureModel[];
        estimated_economic_loss_crores: number;
      };
    }>(`${AppConfig.apiBaseUrl}/spatial/risk-buffer`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ center_lng: centerLng, center_lat: centerLat, buffer_km: bufferKm })
    });

    if (res.data) {
      return res.data;
    }

    // Fallback in-memory buffer simulation
    const infrastructure = await CriticalInfrastructureRepository.findAll();
    const threatened = infrastructure.filter((item) => {
      const dist = calculateHaversineDistanceKm(centerLat, centerLng, item.geometry.coordinates[1], item.geometry.coordinates[0]);
      return dist <= bufferKm;
    });

    const steps = 24;
    const ring: [number, number][] = [];
    const degLat = bufferKm / 111.0;
    const degLng = bufferKm / (111.0 * Math.cos((centerLat * Math.PI) / 180));

    for (let i = 0; i <= steps; i++) {
      const angle = (i * 2 * Math.PI) / steps;
      ring.push([
        parseFloat((centerLng + degLng * Math.cos(angle)).toFixed(6)),
        parseFloat((centerLat + degLat * Math.sin(angle)).toFixed(6))
      ]);
    }

    const estimatedPopulation = Math.round(Math.PI * bufferKm * bufferKm * 480);
    const estimatedLoss = parseFloat((bufferKm * 2.45).toFixed(2));

    return {
      buffer_polygon: { type: 'Polygon', coordinates: [ring] },
      at_risk_population: estimatedPopulation,
      threatened_infrastructure: threatened,
      estimated_economic_loss_crores: estimatedLoss
    };
  }

  /**
   * Export database layer as standard RFC 7946 GeoJSON FeatureCollection
   */
  static async exportLayerAsGeoJson(
    layer: 'disasters' | 'inundation_zones' | 'infrastructure' | 'all'
  ): Promise<GeoJSONFeatureCollection> {
    const res = await fetchJson<GeoJSONFeatureCollection>(
      `${AppConfig.apiBaseUrl}/spatial/export/geojson?layer=${layer}`
    );
    return res;
  }
}

/**
 * Central Database Service Facade Object
 */
export const DatabaseService = {
  disasters: DisasterEventRepository,
  hazardZones: HazardZoneRepository,
  shelters: ShelterRepository,
  infrastructure: CriticalInfrastructureRepository,
  spatialRisk: SpatialRiskService
};

export default DatabaseService;
