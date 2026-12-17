/**
 * DRISHTI Safe Area & Shelter Intelligence Service
 * 
 * Implements multi-factor safety score calculation algorithms, automated safe
 * location discovery, and shelter capacity verification by interfacing directly
 * with the spatial database service layer.
 */

import {
  DatabaseService,
  CriticalInfrastructureModel,
  FloodInundationZoneModel,
  DisasterEventModel
} from './database';

/**
 * Safety Score Evaluation Breakdown
 */
export interface SafetyScoreBreakdown {
  overallScore: number; // 0 to 100 (100 = Maximum Safety)
  safetyGrade: 'OPTIMAL_SAFE' | 'MODERATE_SAFE' | 'ELEVATED_RISK' | 'CRITICAL_HAZARD';
  factors: {
    elevationScore: number; // 0 - 100 based on terrain height above flood line
    floodDistanceScore: number; // 0 - 100 based on distance from nearest SAR inundation
    disasterProximityScore: number; // 0 - 100 based on distance from landslide/breach events
    infrastructureScore: number; // 0 - 100 based on facility operational resilience
    capacityAvailabilityScore: number; // 0 - 100 based on remaining shelter space
  };
  metrics: {
    elevationMeters: number;
    distanceToNearestFloodKm: number;
    distanceToNearestDisasterKm: number;
    nearestHazardZoneCode?: string;
    nearestDisasterTitle?: string;
  };
  recommendations: string[];
}

/**
 * Evaluated Safe Location Candidate
 */
export interface SafeLocationCandidate {
  id: string;
  name: string;
  category: 'RELIEF_SHELTER' | 'HOSPITAL' | 'HIGH_GROUND_HUB' | 'EMERGENCY_ASSEMBLY';
  coordinates: [number, number]; // [lng, lat]
  elevationM: number;
  safetyScore: number;
  safetyGrade: 'OPTIMAL_SAFE' | 'MODERATE_SAFE' | 'ELEVATED_RISK' | 'CRITICAL_HAZARD';
  distanceKm: number;
  capacity: number;
  currentOccupancy: number;
  availableCapacity: number;
  occupancyRatePct: number;
  operationalStatus: 'OPERATIONAL' | 'THREATENED' | 'INUNDATED' | 'OFFLINE';
  isRecommended: boolean;
  clearanceCorridorStatus: 'SAFE_CLEAR' | 'CAUTION_RISING' | 'SUBMERGED_BLOCKED';
  advisoryNotes: string;
}

/**
 * Shelter Capacity Verification Result
 */
export interface ShelterCapacityVerification {
  shelterId: string;
  shelterName: string;
  isAbleToAccommodate: boolean;
  totalCapacity: number;
  currentOccupancy: number;
  incomingEvacuees: number;
  projectedOccupancy: number;
  projectedOccupancyPct: number;
  surplusDeficit: number; // Positive = surplus space, Negative = deficit / overflow
  operationalStatus: 'OPERATIONAL' | 'THREATENED' | 'INUNDATED' | 'OFFLINE';
  overflowRedirectionRequired: boolean;
  recommendedAlternativeShelters?: {
    shelterId: string;
    shelterName: string;
    availableCapacity: number;
    distanceFromPrimaryKm: number;
  }[];
}

/**
 * Options for finding safe locations
 */
export interface FindSafeLocationsOptions {
  originLng: number;
  originLat: number;
  maxDistanceKm?: number;
  minSafetyScore?: number;
  requiredCapacity?: number;
  includeThreatened?: boolean;
}

/**
 * Geodesic Distance Helper (Haversine formula in KM)
 */
function calculateDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371.0;
  const dLat = ((lat2 - lat1) * Math.PI) / 180.0;
  const dLon = ((lon2 - lon1) * Math.PI) / 180.0;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180.0) *
      Math.cos((lat2 * Math.PI) / 180.0) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return parseFloat((R * c).toFixed(2));
}

/**
 * Approximation of minimum distance from a Point to a Polygon boundary
 */
function getMinDistanceToPolygonKm(pointLng: number, pointLat: number, polygon: FloodInundationZoneModel['boundary']): number {
  let minDistance = 9999;
  const rings = polygon.coordinates;
  for (const ring of rings) {
    for (const [vLng, vLat] of ring) {
      const dist = calculateDistanceKm(pointLat, pointLng, vLat, vLng);
      if (dist < minDistance) {
        minDistance = dist;
      }
    }
  }
  return parseFloat(minDistance.toFixed(2));
}

/**
 * Core Safe Area & Capacity Verification Service
 */
export class SafeAreaService {
  /**
   * Calculates a comprehensive multi-factor safety score for any geographical coordinate
   */
  static async calculateLocationSafetyScore(
    lng: number,
    lat: number,
    estimatedElevationM: number = 200.0,
    facilityAsset?: CriticalInfrastructureModel
  ): Promise<SafetyScoreBreakdown> {
    // 1. Fetch active environmental risk layers from the database service
    const [hazardZones, disasterEvents] = await Promise.all([
      DatabaseService.hazardZones.findZones(),
      DatabaseService.disasters.findWithinRadius({ centerLng: lng, centerLat: lat, radiusKm: 50.0 })
    ]);

    // 2. Compute minimum distance to nearest flood inundation zone
    let nearestFloodDistKm = 999.0;
    let nearestZoneCode = 'NONE';
    for (const zone of hazardZones) {
      const dist = getMinDistanceToPolygonKm(lng, lat, zone.boundary);
      if (dist < nearestFloodDistKm) {
        nearestFloodDistKm = dist;
        nearestZoneCode = zone.zone_code;
      }
    }

    // 3. Compute minimum distance to nearest disaster event
    let nearestDisasterDistKm = 999.0;
    let nearestDisasterTitle = 'No active disaster in vicinity';
    for (const evt of disasterEvents) {
      const dist = calculateDistanceKm(lat, lng, evt.geometry.coordinates[1], evt.geometry.coordinates[0]);
      if (dist < nearestDisasterDistKm) {
        nearestDisasterDistKm = dist;
        nearestDisasterTitle = evt.title;
      }
    }

    // 4. Compute Factor Scores (0 to 100)
    // Factor A: Elevation (Higher elevation in NE topography is safer from flash floods)
    // Baseline valley floor is ~50m, highland safe points are > 500m
    const elevationScore = Math.min(100, Math.max(10, Math.round((estimatedElevationM / 600) * 100)));

    // Factor B: Distance from Flood Inundation (< 1km = dangerous, > 10km = optimal)
    let floodDistanceScore = 100;
    if (nearestFloodDistKm <= 0.5) floodDistanceScore = 10;
    else if (nearestFloodDistKm <= 2.0) floodDistanceScore = 35;
    else if (nearestFloodDistKm <= 5.0) floodDistanceScore = 70;
    else if (nearestFloodDistKm <= 10.0) floodDistanceScore = 88;

    // Factor C: Disaster Proximity Score
    let disasterProximityScore = 100;
    if (nearestDisasterDistKm <= 1.0) disasterProximityScore = 15;
    else if (nearestDisasterDistKm <= 3.0) disasterProximityScore = 40;
    else if (nearestDisasterDistKm <= 8.0) disasterProximityScore = 75;

    // Factor D: Facility Operational Resilience Score
    let infrastructureScore = 80;
    if (facilityAsset) {
      if (facilityAsset.operational_status === 'OPERATIONAL') infrastructureScore = 95;
      else if (facilityAsset.operational_status === 'THREATENED') infrastructureScore = 45;
      else if (facilityAsset.operational_status === 'INUNDATED' || facilityAsset.operational_status === 'OFFLINE') infrastructureScore = 5;
    }

    // Factor E: Capacity Availability Score
    let capacityScore = 80;
    if (facilityAsset && facilityAsset.capacity > 0) {
      const availRatio = (facilityAsset.capacity - facilityAsset.current_occupancy) / facilityAsset.capacity;
      capacityScore = Math.max(10, Math.min(100, Math.round(availRatio * 100)));
    }

    // 5. Calculate Weighted Total Score
    // Weights: Flood Distance (35%), Elevation (25%), Disaster Proximity (20%), Facility Status (15%), Capacity (5%)
    const weightedScore = Math.round(
      floodDistanceScore * 0.35 +
      elevationScore * 0.25 +
      disasterProximityScore * 0.20 +
      infrastructureScore * 0.15 +
      capacityScore * 0.05
    );

    const overallScore = Math.max(5, Math.min(99, weightedScore));

    // 6. Assign Safety Grade
    let safetyGrade: SafetyScoreBreakdown['safetyGrade'] = 'OPTIMAL_SAFE';
    if (overallScore < 40) safetyGrade = 'CRITICAL_HAZARD';
    else if (overallScore < 60) safetyGrade = 'ELEVATED_RISK';
    else if (overallScore < 80) safetyGrade = 'MODERATE_SAFE';

    // 7. Formulate Actionable Recommendations
    const recommendations: string[] = [];
    if (nearestFloodDistKm < 2.0) {
      recommendations.push(`Warning: Within ${nearestFloodDistKm}km of active flood polygon (${nearestZoneCode}). Maintain high ground vigilance.`);
    }
    if (estimatedElevationM < 100) {
      recommendations.push('Low-lying riverine elevation. Prioritize high-elevation shelter evacuation corridors if rainfall exceeds 40mm/hr.');
    } else {
      recommendations.push(`High topographical vantage (${estimatedElevationM}m ASL) provides strong resilience against valley-floor backwater.`);
    }
    if (facilityAsset && facilityAsset.operational_status === 'THREATENED') {
      recommendations.push('Facility is categorized as THREATENED. Deploy auxiliary dewatering pumps and prepare staging area.');
    }

    return {
      overallScore,
      safetyGrade,
      factors: {
        elevationScore,
        floodDistanceScore,
        disasterProximityScore,
        infrastructureScore,
        capacityAvailabilityScore: capacityScore
      },
      metrics: {
        elevationMeters: estimatedElevationM,
        distanceToNearestFloodKm: nearestFloodDistKm,
        distanceToNearestDisasterKm: nearestDisasterDistKm,
        nearestHazardZoneCode: nearestZoneCode,
        nearestDisasterTitle: nearestDisasterTitle
      },
      recommendations
    };
  }

  /**
   * Identifies, scores, and ranks candidate safe locations and shelters within accessible range of an origin point
   */
  static async identifySafeLocations(options: FindSafeLocationsOptions): Promise<SafeLocationCandidate[]> {
    const maxDist = options.maxDistanceKm || 60.0;
    const minScore = options.minSafetyScore || 45;
    const reqCapacity = options.requiredCapacity || 1;

    // Fetch shelters and critical infrastructure from database layer
    const shelters = await DatabaseService.shelters.findShelters();

    const candidates: SafeLocationCandidate[] = [];

    for (const shelter of shelters) {
      if (!options.includeThreatened && shelter.operational_status === 'INUNDATED') {
        continue;
      }

      const distance = calculateDistanceKm(
        options.originLat,
        options.originLng,
        shelter.geometry.coordinates[1],
        shelter.geometry.coordinates[0]
      );

      if (distance > maxDist) {
        continue;
      }

      // Calculate granular safety score for this shelter
      const safetyBreakdown = await this.calculateLocationSafetyScore(
        shelter.geometry.coordinates[0],
        shelter.geometry.coordinates[1],
        shelter.elevation_m,
        shelter
      );

      if (safetyBreakdown.overallScore < minScore) {
        continue;
      }

      const availableCap = Math.max(0, shelter.capacity - shelter.current_occupancy);
      const occupancyRate = shelter.capacity > 0 ? (shelter.current_occupancy / shelter.capacity) * 100 : 0;

      let corridorStatus: SafeLocationCandidate['clearanceCorridorStatus'] = 'SAFE_CLEAR';
      if (shelter.operational_status === 'THREATENED') corridorStatus = 'CAUTION_RISING';
      if (shelter.operational_status === 'INUNDATED' || shelter.operational_status === 'OFFLINE') corridorStatus = 'SUBMERGED_BLOCKED';

      const isRecommended =
        safetyBreakdown.overallScore >= 70 &&
        availableCap >= reqCapacity &&
        shelter.operational_status === 'OPERATIONAL';

      let advisoryNotes = `Safe high-ground hub. ${availableCap} bed spaces remaining.`;
      if (occupancyRate > 85) advisoryNotes = `Near capacity (${Math.round(occupancyRate)}% full). Reserve for vulnerable priority evacuees.`;
      if (shelter.operational_status === 'THREATENED') advisoryNotes = 'Cautious access only. Water levels monitoring in effect along approach route.';

      candidates.push({
        id: shelter.id,
        name: shelter.name,
        category: shelter.category === 'RELIEF_SHELTER' ? 'RELIEF_SHELTER' : 'EMERGENCY_ASSEMBLY',
        coordinates: shelter.geometry.coordinates,
        elevationM: shelter.elevation_m,
        safetyScore: safetyBreakdown.overallScore,
        safetyGrade: safetyBreakdown.safetyGrade,
        distanceKm: distance,
        capacity: shelter.capacity,
        currentOccupancy: shelter.current_occupancy,
        availableCapacity: availableCap,
        occupancyRatePct: parseFloat(occupancyRate.toFixed(1)),
        operationalStatus: shelter.operational_status,
        isRecommended,
        clearanceCorridorStatus: corridorStatus,
        advisoryNotes
      });
    }

    // Rank candidates by composite priority: (SafetyScore * 0.6) - (DistanceKm * 0.8) + (AvailableCap > reqCapacity ? 15 : 0)
    candidates.sort((a, b) => {
      const rankA = a.safetyScore * 0.6 - a.distanceKm * 0.8 + (a.availableCapacity >= reqCapacity ? 15 : 0);
      const rankB = b.safetyScore * 0.6 - b.distanceKm * 0.8 + (b.availableCapacity >= reqCapacity ? 15 : 0);
      return rankB - rankA;
    });

    return candidates;
  }

  /**
   * Verifies shelter capacity for an incoming batch of evacuees, detecting overflows and finding alternatives
   */
  static async verifyShelterCapacity(
    shelterId: string,
    incomingEvacuees: number
  ): Promise<ShelterCapacityVerification> {
    const allShelters = await DatabaseService.shelters.findShelters();
    const primaryShelter = allShelters.find((s) => s.id === shelterId) || allShelters[0];

    if (!primaryShelter) {
      throw new Error(`Shelter with ID ${shelterId} not found in database.`);
    }

    const availableCapacity = Math.max(0, primaryShelter.capacity - primaryShelter.current_occupancy);
    const projectedOccupancy = primaryShelter.current_occupancy + incomingEvacuees;
    const projectedOccupancyPct = primaryShelter.capacity > 0 ? (projectedOccupancy / primaryShelter.capacity) * 100 : 100;
    const surplusDeficit = primaryShelter.capacity - projectedOccupancy;
    const isAbleToAccommodate = surplusDeficit >= 0 && primaryShelter.operational_status === 'OPERATIONAL';
    const overflowRedirectionRequired = !isAbleToAccommodate;

    let recommendedAlternatives: ShelterCapacityVerification['recommendedAlternativeShelters'] = undefined;

    if (overflowRedirectionRequired) {
      const otherShelters = allShelters
        .filter((s) => s.id !== primaryShelter.id && s.operational_status === 'OPERATIONAL')
        .map((s) => {
          const dist = calculateDistanceKm(
            primaryShelter.geometry.coordinates[1],
            primaryShelter.geometry.coordinates[0],
            s.geometry.coordinates[1],
            s.geometry.coordinates[0]
          );
          const avail = Math.max(0, s.capacity - s.current_occupancy);
          return {
            shelterId: s.id,
            shelterName: s.name,
            availableCapacity: avail,
            distanceFromPrimaryKm: dist
          };
        })
        .filter((s) => s.availableCapacity > 0)
        .sort((a, b) => a.distanceFromPrimaryKm - b.distanceFromPrimaryKm);

      recommendedAlternatives = otherShelters.slice(0, 3);
    }

    return {
      shelterId: primaryShelter.id,
      shelterName: primaryShelter.name,
      isAbleToAccommodate,
      totalCapacity: primaryShelter.capacity,
      currentOccupancy: primaryShelter.current_occupancy,
      incomingEvacuees,
      projectedOccupancy,
      projectedOccupancyPct: parseFloat(projectedOccupancyPct.toFixed(1)),
      surplusDeficit,
      operationalStatus: primaryShelter.operational_status,
      overflowRedirectionRequired,
      recommendedAlternativeShelters: recommendedAlternatives
    };
  }

  /**
   * Retrieves a comprehensive overview matrix of all regional safe zones and shelter capacities
   */
  static async getSafeZoneMatrixSummary() {
    const [shelterSummary, hazardExposure] = await Promise.all([
      DatabaseService.shelters.getShelterStatusSummary(),
      DatabaseService.hazardZones.getHazardExposureAnalytics()
    ]);

    const regionalEvacueeDeficitOrSurplus = shelterSummary.availableCapacity - hazardExposure.atRiskPopulation;

    return {
      totalSheltersTracked: shelterSummary.totalShelters,
      operationalShelters: shelterSummary.operationalShelters,
      threatenedShelters: shelterSummary.threatenedShelters,
      totalRegionalCapacity: shelterSummary.totalCapacity,
      currentOccupiedBeds: shelterSummary.currentOccupancy,
      availableBeds: shelterSummary.availableCapacity,
      regionalUtilizationPct: shelterSummary.utilizationRatePct,
      atRiskPopulationCount: hazardExposure.atRiskPopulation,
      regionalEvacueeDeficitOrSurplus,
      isRegionalCapacitySufficient: regionalEvacueeDeficitOrSurplus >= 0,
      shelters: shelterSummary.shelters
    };
  }
}

export default SafeAreaService;
