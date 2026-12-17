/**
 * DRISHTI Client-Side Spatial Database Service Layer
 * 
 * Provides methods for querying geospatial disaster data, PostGIS geometry calculations,
 * ST_DWithin radius filtering, risk buffers, and GeoJSON export.
 */

import { fetchJson } from './api';

export interface GeoPoint {
  type: 'Point';
  coordinates: [number, number]; // [lng, lat]
}

export interface GeoPolygon {
  type: 'Polygon';
  coordinates: number[][][]; // [[[lng, lat], ...]]
}

export interface GeoLineString {
  type: 'LineString';
  coordinates: [number, number][];
}

export type GeoGeometry = GeoPoint | GeoPolygon | GeoLineString;

export interface GeoJSONFeature<G extends GeoGeometry = GeoGeometry, P = Record<string, any>> {
  type: 'Feature';
  id?: string;
  geometry: G;
  properties: P;
}

export interface GeoJSONFeatureCollection<G extends GeoGeometry = GeoGeometry, P = Record<string, any>> {
  type: 'FeatureCollection';
  features: GeoJSONFeature<G, P>[];
  metadata?: {
    srid: number;
    count: number;
    generated_at: string;
    engine: string;
    execution_time_ms: number;
  };
}

export interface DisasterEventModel {
  id: string;
  event_type: 'FLASH_FLOOD' | 'MUDSLIDE' | 'EMBANKMENT_BREACH' | 'RIVERINE_OVERFLOW' | 'INFRASTRUCTURE_FAILURE';
  severity: 'CRITICAL' | 'HIGH' | 'MODERATE' | 'LOW';
  title: string;
  description: string;
  location_name: string;
  geometry: GeoPoint;
  affected_radius_km: number;
  inundation_depth_m: number;
  water_level_m: number;
  confidence_pct: number;
  status: 'ACTIVE' | 'CONTAINED' | 'VERIFIED' | 'RESOLVED';
  created_at: string;
  updated_at: string;
}

export interface FloodInundationZoneModel {
  id: string;
  zone_code: string;
  basin_name: string;
  hazard_level: 'EXTREME' | 'HIGH' | 'MODERATE' | 'LOW';
  boundary: GeoPolygon;
  area_sqkm: number;
  water_depth_avg_m: number;
  estimated_population: number;
  dem_elevation_min_m: number;
  dem_elevation_max_m: number;
  sar_pass_id?: string;
  created_at: string;
}

export interface CriticalInfrastructureModel {
  id: string;
  name: string;
  category: 'HOSPITAL' | 'RELIEF_SHELTER' | 'BRIDGE' | 'POWER_SUBSTATION' | 'HELIPAD' | 'WATER_TREATMENT';
  geometry: GeoPoint;
  elevation_m: number;
  capacity: number;
  current_occupancy: number;
  operational_status: 'OPERATIONAL' | 'THREATENED' | 'INUNDATED' | 'OFFLINE';
  inundation_risk_score: number;
  distance_to_flood_m?: number;
}

export interface EvacuationCorridorModel {
  id: string;
  corridor_name: string;
  route_line: GeoLineString;
  origin_name: string;
  dest_shelter_id: string;
  length_km: number;
  clearance_status: 'SAFE_CLEAR' | 'CAUTION_RISING' | 'SUBMERGED_BLOCKED';
  max_water_depth_on_road_m: number;
  elevation_gain_m: number;
}

export interface SpatialRiskBufferResult {
  hazard_center: [number, number];
  buffer_radius_km: number;
  buffer_polygon: GeoPolygon;
  threatened_infrastructure: CriticalInfrastructureModel[];
  affected_villages_count: number;
  estimated_at_risk_population: number;
  calculated_in_ms: number;
}

export interface SpatialQueryFilter {
  centerLng?: number;
  centerLat?: number;
  radiusKm?: number;
  bbox?: [number, number, number, number];
  severity?: string[];
  eventTypes?: string[];
  hazardLevels?: string[];
  operationalStatus?: string[];
  minDepthM?: number;
  limit?: number;
}

export const SpatialDisasterService = {
  /**
   * PostGIS ST_DWithin: Fetch disaster events within geodesic radius (km)
   */
  async getDisastersWithinRadius(
    centerLng: number,
    centerLat: number,
    radiusKm: number,
    filter: SpatialQueryFilter = {}
  ): Promise<DisasterEventModel[]> {
    const params = new URLSearchParams({
      lng: centerLng.toString(),
      lat: centerLat.toString(),
      radius_km: radiusKm.toString(),
      ...(filter.severity ? { severity: filter.severity.join(',') } : {}),
      ...(filter.eventTypes ? { event_types: filter.eventTypes.join(',') } : {}),
      ...(filter.limit ? { limit: filter.limit.toString() } : {})
    });

    return fetchJson<DisasterEventModel[]>(
      `/api/spatial/disasters/radius?${params.toString()}`,
      undefined,
      []
    );
  },

  /**
   * PostGIS Bounding Box Query (ST_MakeEnvelope)
   */
  async getDisastersInBBox(
    bbox: [number, number, number, number],
    filter: SpatialQueryFilter = {}
  ): Promise<DisasterEventModel[]> {
    const params = new URLSearchParams({
      bbox: bbox.join(','),
      ...(filter.severity ? { severity: filter.severity.join(',') } : {})
    });

    return fetchJson<DisasterEventModel[]>(
      `/api/spatial/disasters/bbox?${params.toString()}`,
      undefined,
      []
    );
  },

  /**
   * PostGIS Inundation Zones
   */
  async getInundationZones(filter: SpatialQueryFilter = {}): Promise<FloodInundationZoneModel[]> {
    const params = new URLSearchParams({
      ...(filter.hazardLevels ? { hazard_levels: filter.hazardLevels.join(',') } : {}),
      ...(filter.minDepthM ? { min_depth_m: filter.minDepthM.toString() } : {})
    });

    return fetchJson<FloodInundationZoneModel[]>(
      `/api/spatial/inundation-zones?${params.toString()}`,
      undefined,
      []
    );
  },

  /**
   * PostGIS Threatened Infrastructure Query
   */
  async getThreatenedInfrastructure(
    floodZoneId?: string,
    minRiskScore = 0.5
  ): Promise<CriticalInfrastructureModel[]> {
    const params = new URLSearchParams({
      min_risk_score: minRiskScore.toString(),
      ...(floodZoneId ? { flood_zone_id: floodZoneId } : {})
    });

    return fetchJson<CriticalInfrastructureModel[]>(
      `/api/spatial/infrastructure/threatened?${params.toString()}`,
      undefined,
      []
    );
  },

  /**
   * PostGIS ST_Buffer Risk Impact Analysis
   */
  async calculateSpatialRiskBuffer(
    hazardLng: number,
    hazardLat: number,
    bufferRadiusKm: number
  ): Promise<SpatialRiskBufferResult> {
    return fetchJson<SpatialRiskBufferResult>(
      `/api/spatial/risk-buffer`,
      {
        method: 'POST',
        body: JSON.stringify({
          hazard_lng: hazardLng,
          hazard_lat: hazardLat,
          buffer_radius_km: bufferRadiusKm
        })
      },
      {
        hazard_center: [hazardLng, hazardLat],
        buffer_radius_km: bufferRadiusKm,
        buffer_polygon: { type: 'Polygon', coordinates: [] },
        threatened_infrastructure: [],
        affected_villages_count: 0,
        estimated_at_risk_population: 0,
        calculated_in_ms: 0
      }
    );
  },

  /**
   * Export Layer as RFC 7946 GeoJSON FeatureCollection
   */
  async exportGeoJSON(
    layer: 'disasters' | 'inundation_zones' | 'infrastructure' | 'corridors'
  ): Promise<GeoJSONFeatureCollection> {
    return fetchJson<GeoJSONFeatureCollection>(
      `/api/spatial/export/geojson?layer=${layer}`,
      undefined,
      { type: 'FeatureCollection', features: [] }
    );
  },

  /**
   * Ingest new disaster point
   */
  async ingestDisasterEvent(
    data: Omit<DisasterEventModel, 'id' | 'created_at' | 'updated_at'>
  ): Promise<DisasterEventModel> {
    return fetchJson<DisasterEventModel>(
      `/api/spatial/disasters`,
      {
        method: 'POST',
        body: JSON.stringify(data)
      }
    );
  },

  /**
   * High-Level Geospatial Disaster Overview
   */
  async getGeospatialSummary(): Promise<{
    active_disaster_events: number;
    critical_events: number;
    total_inundated_area_sqkm: number;
    threatened_infrastructure_count: number;
    operational_shelters_capacity: number;
    safe_corridors_passable_pct: number;
    spatial_engine: string;
    srid: number;
  }> {
    return fetchJson(
      `/api/spatial/summary`,
      undefined,
      {
        active_disaster_events: 4,
        critical_events: 2,
        total_inundated_area_sqkm: 42.8,
        threatened_infrastructure_count: 3,
        operational_shelters_capacity: 5850,
        safe_corridors_passable_pct: 50,
        spatial_engine: 'PostGIS Spatial Engine (WGS84 EPSG:4326)',
        srid: 4326
      }
    );
  }
};
