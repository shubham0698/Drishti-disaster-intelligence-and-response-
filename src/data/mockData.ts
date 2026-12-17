export interface GISFeature {
  id: string;
  name: string;
  type: 'hospital' | 'school' | 'shelter' | 'bridge' | 'sensor' | 'village';
  lat: number;
  lng: number;
  status: 'SAFE' | 'AT_RISK' | 'CRITICAL' | 'COMPROMISED' | 'ACTIVE';
  details: string;
  waterDepthM?: number;
  population?: number;
  capacity?: number;
  occupancy?: number;
}

export interface SensorData {
  sensor_code: string;
  name: string;
  river: string;
  lat: number;
  lng: number;
  water_level_m: number;
  danger_mark_m: number;
  warning_mark_m: number;
  rate_of_change_m_hr: number;
  status: 'NORMAL / VERIFIED' | 'POTENTIALLY COMPROMISED' | 'ISOLATED_BY_OPERATOR';
  trust_score_pct: number;
  statistical_z_score: number;
  neighbor_mean_m: number;
  nearby_readings: number[];
  findings: string[];
}

export interface AlertItem {
  id: string;
  severity: 'CRITICAL' | 'HIGH' | 'MODERATE' | 'LOW';
  title: string;
  location: string;
  message: string;
  timestamp: string;
  confidence_pct: number;
  acknowledged: boolean;
  action_recommended: string;
  coordinates: [number, number];
}

export interface DemoStep {
  step_num: number;
  title: string;
  description: string;
  kpis: {
    alerts: number;
    pop_at_risk: number;
    villages: number;
    confidence: number;
    flood_prob: number;
  };
  phase: string;
  map_state: string;
  badge_color: string;
}

// Default Regional Center: Shillong, Meghalaya (Covers all 8 North East States)
export const SHILLONG_CENTER: [number, number] = [25.5788, 91.8933];
export const PUNE_CENTER = SHILLONG_CENTER; // Backwards-compatible alias

export const MOCK_SENSORS: SensorData[] = [
  {
    sensor_code: "SEN-NE-001",
    name: "Umiam Dam Spillway Telemetry",
    river: "Umiam River (Meghalaya Hub)",
    lat: 25.6600,
    lng: 91.9000,
    water_level_m: 6.4,
    danger_mark_m: 7.2,
    warning_mark_m: 5.5,
    rate_of_change_m_hr: 0.22,
    status: "NORMAL / VERIFIED",
    trust_score_pct: 97.2,
    statistical_z_score: 0.38,
    neighbor_mean_m: 6.2,
    nearby_readings: [6.1, 6.3, 6.4],
    findings: [
      "Discharge correlates with Meghalaya Energy Corp spillway release (34,000 cusecs).",
      "Hydraulic flow rate within calibrated limits."
    ]
  },
  {
    sensor_code: "SEN-NE-002",
    name: "Sonapur NH6 Landslide & River Station",
    river: "Lubha River / NH6 Sector (East Jaintia)",
    lat: 25.1100,
    lng: 92.3600,
    water_level_m: 13.8,
    danger_mark_m: 7.5,
    warning_mark_m: 6.0,
    rate_of_change_m_hr: 0.95,
    status: "POTENTIALLY COMPROMISED",
    trust_score_pct: 29.5,
    statistical_z_score: 4.38,
    neighbor_mean_m: 5.1,
    nearby_readings: [5.0, 5.2, 5.1],
    findings: [
      "Value 13.8m spikes errantly by +170% above adjacent Barak-Jaintia peer nodes (Mean: 5.1m).",
      "Isolation Forest flags severe debris/clogging anomaly on transducer diaphragm.",
      "Sentinel-1 SAR cross-check confirms river is turbulent but no upstream damming.",
      "Automatically isolated to protect multi-zone evacuation routing."
    ]
  },
  {
    sensor_code: "SEN-NE-003",
    name: "Saraighat Brahmaputra Hydrological Gauge",
    river: "Brahmaputra River (Kamrup / Guwahati)",
    lat: 26.1300,
    lng: 91.6800,
    water_level_m: 49.8,
    danger_mark_m: 50.5,
    warning_mark_m: 48.5,
    rate_of_change_m_hr: 0.15,
    status: "NORMAL / VERIFIED",
    trust_score_pct: 98.4,
    statistical_z_score: 0.22,
    neighbor_mean_m: 49.6,
    nearby_readings: [49.5, 49.7, 49.8],
    findings: [
      "Cross-validated with Central Water Commission (CWC) optical gauge.",
      "Brahmaputra mainstream flow velocity 2.8 m/s."
    ]
  },
  {
    sensor_code: "SEN-NE-004",
    name: "Imphal River Kangla Hydro Station",
    river: "Imphal River (Manipur Valley)",
    lat: 24.8050,
    lng: 93.9400,
    water_level_m: 7.8,
    danger_mark_m: 8.2,
    warning_mark_m: 6.8,
    rate_of_change_m_hr: 0.32,
    status: "NORMAL / VERIFIED",
    trust_score_pct: 95.8,
    statistical_z_score: 0.41,
    neighbor_mean_m: 7.6,
    nearby_readings: [7.5, 7.7, 7.8],
    findings: [
      "Monitored by Manipur State Disaster Management Authority.",
      "Nambul confluence backflow risk identified."
    ]
  },
  {
    sensor_code: "SEN-NE-005",
    name: "Dhansiri River Flood Gauge",
    river: "Dhansiri River (Dimapur, Nagaland)",
    lat: 25.9100,
    lng: 93.7300,
    water_level_m: 5.6,
    danger_mark_m: 6.8,
    warning_mark_m: 5.2,
    rate_of_change_m_hr: 0.18,
    status: "NORMAL / VERIFIED",
    trust_score_pct: 96.1,
    statistical_z_score: 0.29,
    neighbor_mean_m: 5.4,
    nearby_readings: [5.3, 5.5, 5.6],
    findings: [
      "Telemetry verified across Assam-Nagaland border network.",
      "Lowland flood warning active."
    ]
  }
];

export const MOCK_INFRASTRUCTURE: GISFeature[] = [
  {
    id: "INF-NE-H1",
    name: "NEIGRIHMS Shillong (Regional Apex Hospital)",
    type: "hospital",
    lat: 25.5900,
    lng: 91.9300,
    status: "SAFE",
    details: "Super-specialty apex trauma center. 24/7 disaster surgical suites & emergency air-evac helipad active."
  },
  {
    id: "INF-NE-H2",
    name: "RIMS Imphal (Regional Institute of Medical Sciences)",
    type: "hospital",
    lat: 24.8200,
    lng: 93.9200,
    status: "AT_RISK",
    waterDepthM: 0.7,
    details: "Low-lying outpatient entrance waterlogged. Emergency wards operating on backup power generators."
  },
  {
    id: "INF-NE-H3",
    name: "Gauhati Medical College & Hospital (GMCH)",
    type: "hospital",
    lat: 26.1550,
    lng: 91.7700,
    status: "SAFE",
    details: "Major Assam medical hub. Rapid emergency reception operational with 40 ICU surge beds."
  },
  {
    id: "INF-NE-H4",
    name: "Civil Hospital Jowai (West Jaintia)",
    type: "hospital",
    lat: 25.4400,
    lng: 92.2000,
    status: "CRITICAL",
    waterDepthM: 1.6,
    details: "Ground level submerged. 38 patients require immediate ambulance transfer along NH6 to Shillong."
  },
  {
    id: "INF-NE-SH1",
    name: "JN Stadium Polo Grounds Relief Hub (Shillong)",
    type: "shelter",
    lat: 25.5850,
    lng: 91.8900,
    status: "ACTIVE",
    capacity: 6500,
    occupancy: 1840,
    details: "Primary designated high-ground regional center. Full water purification, SDRF medical posts active."
  },
  {
    id: "INF-NE-SH2",
    name: "Sarusajai Sports Complex Evacuation Center (Guwahati)",
    type: "shelter",
    lat: 26.1150,
    lng: 91.7650,
    status: "ACTIVE",
    capacity: 5000,
    occupancy: 1250,
    details: "Assam state relief staging area. 1st Battalion NDRF logistics buses stationed."
  },
  {
    id: "INF-NE-SH3",
    name: "Khuman Lampak Main Stadium Relief Camp (Imphal)",
    type: "shelter",
    lat: 24.8150,
    lng: 93.9450,
    status: "ACTIVE",
    capacity: 4000,
    occupancy: 1420,
    details: "Manipur valley elevated shelter camp equipped with food distribution and field hospitals."
  },
  {
    id: "INF-NE-SH4",
    name: "Mawphlang High-Ground Community Shelter",
    type: "shelter",
    lat: 25.4500,
    lng: 91.7600,
    status: "ACTIVE",
    capacity: 2500,
    occupancy: 980,
    details: "Elevated Khasi Hills camp providing refuge for displaced rural populations."
  },
  {
    id: "INF-NE-B1",
    name: "Sonapur NH6 Tunnel & Bridge Cut",
    type: "bridge",
    lat: 25.1050,
    lng: 92.3550,
    status: "CRITICAL",
    waterDepthM: 2.6,
    details: "Debris avalanche & 2.6m flash torrent blocking NH6 Shillong-Silchar lifeline. Heavy vehicles halted."
  },
  {
    id: "INF-NE-B2",
    name: "Saraighat Brahmaputra Bridge",
    type: "bridge",
    lat: 26.1280,
    lng: 91.6800,
    status: "SAFE",
    details: "Major rail-cum-road bridge clear. Monitored 24/7 for NDRF emergency convoy transit."
  },
  {
    id: "INF-NE-B3",
    name: "Sanjenthong River Bridge (Imphal)",
    type: "bridge",
    lat: 24.7980,
    lng: 93.9420,
    status: "AT_RISK",
    waterDepthM: 0.9,
    details: "Imphal river flowing near girder clearance. Heavy truck movements restricted."
  }
];

export const MOCK_VILLAGES: GISFeature[] = [
  {
    id: "VIL-NE-01",
    name: "Sonapur / Lumshnong Sector",
    type: "village",
    lat: 25.1000,
    lng: 92.3700,
    status: "CRITICAL",
    population: 5400,
    waterDepthM: 2.5,
    details: "NH6 landslide cutoff. 420 dwellings inundated. 12th Bn NDRF deploying motorized inflatable rafts."
  },
  {
    id: "VIL-NE-02",
    name: "Lamphelpat / Uripok Lowlands",
    type: "village",
    lat: 24.8200,
    lng: 93.9150,
    status: "CRITICAL",
    population: 7800,
    waterDepthM: 1.9,
    details: "Nambul river embankment overflow. Manipur SDRF teams evacuating residents to Khuman Lampak."
  },
  {
    id: "VIL-NE-03",
    name: "Pandu Ghat & Bharalumukh",
    type: "village",
    lat: 26.1600,
    lng: 91.7050,
    status: "AT_RISK",
    population: 6300,
    waterDepthM: 1.3,
    details: "Brahmaputra high tide backflow affecting riverside settlements. Sluice gates closed."
  },
  {
    id: "VIL-NE-04",
    name: "Mawphlang Valley",
    type: "village",
    lat: 25.4550,
    lng: 91.7580,
    status: "SAFE",
    population: 3200,
    waterDepthM: 0.2,
    details: "Elevated plateau terrain serving as safe transit waypoint for Khasi Hills evacuees."
  },
  {
    id: "VIL-NE-05",
    name: "Sohra (Cherrapunji) Catchment",
    type: "village",
    lat: 25.2700,
    lng: 91.7300,
    status: "AT_RISK",
    population: 4100,
    waterDepthM: 1.1,
    details: "Extreme precipitation belt (+280mm/24h) feeding catastrophic downstream flash surges."
  },
  {
    id: "VIL-NE-06",
    name: "Chumukedima Lowlands (Dimapur)",
    type: "village",
    lat: 25.7900,
    lng: 93.7700,
    status: "AT_RISK",
    population: 4800,
    waterDepthM: 1.2,
    details: "Dhansiri river overflow inundating peri-urban agrarian settlements."
  }
];

export const MOCK_ALERTS: AlertItem[] = [
  {
    id: "ALT-NE-2026-001",
    severity: "CRITICAL",
    title: "NH6 Sonapur Flash Inundation & Landslide Red Alert",
    location: "NH6 Shillong-Silchar Lifeline & East Jaintia Hills",
    message: "Sentinel-1 SAR confirms 42.8 km² inundation with landslide blockage at Sonapur Tunnel. 28,600 citizens exposed across Meghalaya-Assam border corridor.",
    timestamp: "10m ago (14:45 IST)",
    confidence_pct: 92,
    acknowledged: false,
    action_recommended: "Mandate emergency evacuation to JN Stadium Polo Hub & Mawphlang high grounds. Reroute logistics via NH40.",
    coordinates: [25.1050, 92.3550]
  },
  {
    id: "ALT-NE-2026-002",
    severity: "HIGH",
    title: "Imphal Valley & Nambul River Embankment Overflow",
    location: "Lamphelpat, Uripok & Imphal City Center",
    message: "Water depth 1.9m in lowland wards. Nambul and Imphal rivers flowing above danger mark (7.8m).",
    timestamp: "22m ago (14:33 IST)",
    confidence_pct: 95,
    acknowledged: true,
    action_recommended: "Mobilize Manipur SDRF boat units to transfer residents to Khuman Lampak Stadium.",
    coordinates: [24.8200, 93.9150]
  },
  {
    id: "ALT-NE-2026-003",
    severity: "MODERATE",
    title: "IoT Sensor Anomaly Isolated at Sonapur Station",
    location: "Sonapur NH6 Telemetry Gauge (SEN-NE-002)",
    message: "Sensor SEN-NE-002 reading 13.8m flagged by Isolation Forest (+170% error vs peer mean 5.1m). Debris clogs diaphragm.",
    timestamp: "55m ago (14:00 IST)",
    confidence_pct: 91,
    acknowledged: true,
    action_recommended: "Deploy Border Roads Organisation (BRO) inspection team; rely on Sentinel-1 SAR water masks.",
    coordinates: [25.1100, 92.3600]
  }
];

export const MOCK_RESOURCE_ALLOCATIONS = {
  status: "OPTIMAL_SOLUTION_CONVERGED",
  solver: "Google OR-Tools Integer Linear Optimization",
  zones: [
    {
      id: "ZONE_A",
      name: "Zone A: NH6 Sonapur & East Jaintia (Meghalaya)",
      severity: "CRITICAL",
      population: 11400,
      water_depth_m: 2.6,
      assigned_boats: 3,
      assigned_rescue_teams: 6,
      assigned_ambulances: 4,
      assigned_medical_teams: 2,
      designated_shelter: "JN Stadium Polo Grounds Relief Hub (Shillong)",
      priority: "PRIORITY 1 - IMMEDIATE DISPATCH"
    },
    {
      id: "ZONE_B",
      name: "Zone B: Imphal Valley & Lamphelpat (Manipur)",
      severity: "HIGH",
      population: 9800,
      water_depth_m: 1.9,
      assigned_boats: 2,
      assigned_rescue_teams: 5,
      assigned_ambulances: 3,
      assigned_medical_teams: 2,
      designated_shelter: "Khuman Lampak Main Stadium Relief Camp",
      priority: "PRIORITY 2 - HIGH URGENCY"
    },
    {
      id: "ZONE_C",
      name: "Zone C: Guwahati Brahmaputra Riparian (Assam)",
      severity: "HIGH",
      population: 7400,
      water_depth_m: 1.4,
      assigned_boats: 2,
      assigned_rescue_teams: 4,
      assigned_ambulances: 3,
      assigned_medical_teams: 1,
      designated_shelter: "Sarusajai Sports Complex Disaster Hub",
      priority: "PRIORITY 3 - EXPEDITED"
    },
    {
      id: "ZONE_D",
      name: "Zone D: Dimapur Dhansiri Corridor (Nagaland)",
      severity: "MODERATE",
      population: 4800,
      water_depth_m: 1.2,
      assigned_boats: 1,
      assigned_rescue_teams: 3,
      assigned_ambulances: 2,
      assigned_medical_teams: 1,
      designated_shelter: "Chumukedima High-Ground Camp",
      priority: "PRIORITY 4 - MONITORED"
    }
  ],
  totals: {
    boats: { allocated: 8, total: 10, reserve: 2 },
    rescue_teams: { allocated: 18, total: 24, reserve: 6 },
    ambulances: { allocated: 12, total: 15, reserve: 3 },
    medical_teams: { allocated: 6, total: 8, reserve: 2 }
  },
  kpis: {
    utilization_pct: 88.5,
    population_coverage_pct: 95.8,
    avg_response_time_min: 16.2,
    readiness_tier: "LEVEL 4 - REGIONAL MOBILIZATION"
  }
};

export const MOCK_EVACUATION_ROUTES = {
  origin: "Zone A (NH6 Sonapur Flash Inundation Point)",
  safe_route: {
    name: "AI Safe Corridor (Mawphlang Elevated Ridge & NH40)",
    destination: "JN Stadium Polo Grounds Relief Hub (Shillong)",
    distance_km: 34.2,
    estimated_time_min: 42.0,
    risk_score: 0.06,
    status: "CLEAR & HIGH-GROUND ELEVATED (+48m above flood line)",
    badge: "SAFEST RECOMMENDED",
    waypoints: [
      [25.1000, 92.3700],
      [25.4400, 92.2000],
      [25.4550, 91.7580],
      [25.5788, 91.8933],
      [25.5850, 91.8900]
    ],
    details: "Routes convoys via western ridge bypass avoiding all submerged culverts and active mudslides."
  },
  direct_route: {
    name: "Direct Route (NH6 Sonapur Lowland Cut)",
    destination: "Silchar Civil Relief Depot (Direct NH6)",
    distance_km: 31.5,
    estimated_time_min: 110.0,
    risk_score: 0.88,
    status: "IMPASSABLE / 2.6m TORRENT & MUDSLIDE CUTOFF",
    badge: "HIGH CASUALTY / ENTRAPMENT HAZARD",
    waypoints: [
      [25.1000, 92.3700],
      [25.1050, 92.3550],
      [25.0800, 92.4200],
      [24.9500, 92.6500],
      [24.8300, 92.7900]
    ],
    details: "Sonapur tunnel link under 2.6m rapid flood waters with 400m debris mudslide. Complete vehicle hydro-lock."
  }
};

export const MOCK_DEMO_STEPS: DemoStep[] = [
  {
    step_num: 1,
    title: "1. Multi-State Operational Baseline",
    description: "NER-EOC Shillong monitors 8 North East states. Brahmaputra, Barak, Umiam, and Imphal rivers flowing within safe thresholds.",
    kpis: { alerts: 0, pop_at_risk: 0, villages: 0, confidence: 98, flood_prob: 14 },
    phase: "REGIONAL MONITORING",
    map_state: "NORMAL",
    badge_color: "border-green-500 text-green-400 bg-green-500/10"
  },
  {
    step_num: 2,
    title: "2. Cherrapunji-Mawsynram Precipitation Surges",
    description: "Extreme monsoon cloudburst (+260mm/24h) triggers sudden flash torrents across Khasi, Jaintia, and Manipur hills.",
    kpis: { alerts: 1, pop_at_risk: 4800, villages: 3, confidence: 96, flood_prob: 52 },
    phase: "PRECIPITATION SURGE",
    map_state: "RAINFALL_SURGE",
    badge_color: "border-yellow-500 text-yellow-400 bg-yellow-500/10"
  },
  {
    step_num: 3,
    title: "3. ML Hydro Engine Predicts Inundation & Landslide Risk",
    description: "XGBoost model evaluates hill slope (28°), soil saturation (92%), and river discharge to predict 88% flood hazard.",
    kpis: { alerts: 1, pop_at_risk: 9400, villages: 6, confidence: 94, flood_prob: 74 },
    phase: "ML PREDICTION",
    map_state: "RISK_ELEVATION",
    badge_color: "border-orange-500 text-orange-400 bg-orange-500/10"
  },
  {
    step_num: 4,
    title: "4. Copernicus Sentinel-1 SAR Radar Ingestion",
    description: "Sentinel-1 C-Band SAR penetrates dense monsoon cloud deck over Meghalaya and Brahmaputra valley.",
    kpis: { alerts: 2, pop_at_risk: 15600, villages: 9, confidence: 95, flood_prob: 81 },
    phase: "SATELLITE DETECTION",
    map_state: "SAR_OVERLAY",
    badge_color: "border-blue-500 text-blue-400 bg-blue-500/10"
  },
  {
    step_num: 5,
    title: "5. Automated Inundation Mask (42.8 km²)",
    description: "Otsu thresholding (-16.4 dB) vectorizes 42.8 km² inundation across NH6 Sonapur, Imphal Valley, and Pandu Ghat.",
    kpis: { alerts: 2, pop_at_risk: 22100, villages: 12, confidence: 93, flood_prob: 86 },
    phase: "SPATIAL VECTORIZATION",
    map_state: "FLOOD_EXPANSION",
    badge_color: "border-orange-500 text-orange-400 bg-orange-500/10"
  },
  {
    step_num: 6,
    title: "6. Population & Critical Infrastructure Spatial Join",
    description: "GeoPandas joins identify 28,600 exposed citizens, 16 villages, 4 regional hospitals, and critical NH6 lifeline cuts.",
    kpis: { alerts: 2, pop_at_risk: 28600, villages: 16, confidence: 92, flood_prob: 89 },
    phase: "IMPACT ANALYSIS",
    map_state: "EXPOSURE_JOIN",
    badge_color: "border-red-500 text-red-400 bg-red-500/10"
  },
  {
    step_num: 7,
    title: "7. IoT River Gauge Anomaly Occurs (SEN-NE-002)",
    description: "Sonapur sensor SEN-NE-002 spikes errantly to 13.8m (+170% above adjacent 5.1m stations) due to landslide mud debris.",
    kpis: { alerts: 3, pop_at_risk: 28600, villages: 16, confidence: 78, flood_prob: 89 },
    phase: "TELEMETRY INGESTION",
    map_state: "ANOMALY_TRIGGERED",
    badge_color: "border-yellow-500 text-yellow-400 bg-yellow-500/10"
  },
  {
    step_num: 8,
    title: "8. Isolation Forest Hardware Isolation & Consensus",
    description: "System flags SEN-NE-002 as 'POTENTIALLY COMPROMISED' (Trust: 29.5%). Fused with Sentinel-1 SAR and peer consensus.",
    kpis: { alerts: 3, pop_at_risk: 28600, villages: 16, confidence: 91, flood_prob: 89 },
    phase: "DATA VERIFICATION",
    map_state: "SENSOR_ISOLATED",
    badge_color: "border-purple-500 text-purple-400 bg-purple-500/10"
  },
  {
    step_num: 9,
    title: "9. Multi-State CAP 1.2 Automated Alert Broadcast",
    description: "Common Alerting Protocol dispatches emergency cell broadcast, SMS, and WhatsApp warnings in English, Khasi, and Assamese.",
    kpis: { alerts: 3, pop_at_risk: 28600, villages: 16, confidence: 91, flood_prob: 89 },
    phase: "EARLY WARNING",
    map_state: "ALERT_ACTIVE",
    badge_color: "border-red-500 text-red-400 bg-red-500/10"
  },
  {
    step_num: 10,
    title: "10. Google OR-Tools Multi-Zone Resource Solver",
    description: "Integer LP solver allocates 18 NDRF/SDRF teams, 8 motorized boats, and 12 ambulances across Zones A, B, C, and D.",
    kpis: { alerts: 3, pop_at_risk: 28600, villages: 16, confidence: 91, flood_prob: 89 },
    phase: "RESOURCE OPTIMIZATION",
    map_state: "RESOURCE_DISPATCH",
    badge_color: "border-cyan-500 text-cyan-400 bg-cyan-500/10"
  },
  {
    step_num: 11,
    title: "11. NetworkX Multi-Criteria Safe Evacuation Router",
    description: "Graph router isolates submerged NH6 Sonapur and charts elevated safe bypass to JN Stadium Polo Relief Center.",
    kpis: { alerts: 3, pop_at_risk: 28600, villages: 16, confidence: 91, flood_prob: 89 },
    phase: "EVACUATION ROUTING",
    map_state: "EVAC_ROUTE_ACTIVE",
    badge_color: "border-emerald-500 text-emerald-400 bg-emerald-500/10"
  },
  {
    step_num: 12,
    title: "12. NER-EOC Situation Report (SITREP) Locked",
    description: "Automated official disaster SITREP compiled for Ministry of DoNER, NDMA, and North Eastern Council.",
    kpis: { alerts: 3, pop_at_risk: 28600, villages: 16, confidence: 93, flood_prob: 89 },
    phase: "TACTICAL EXECUTION",
    map_state: "FULL_COMMAND_READY",
    badge_color: "border-green-500 text-green-400 bg-green-500/10"
  }
];

export const SAR_PIPELINE_STAGES = [
  { id: 1, name: "GRD Ingestion", desc: "Sentinel-1 Level-1 GRD SAR acquisition over North Eastern Region (10m resolution, C-Band).", status: "COMPLETE" },
  { id: 2, name: "Radiometric Calibration", desc: "Convert DN to sigma-nought (σ°) radar backscatter coefficients in dB.", status: "COMPLETE" },
  { id: 3, name: "Speckle Filtering", desc: "Enhanced Lee filter (7x7 window) to eliminate radar speckle noise across hilly terrain.", status: "COMPLETE" },
  { id: 4, name: "Terrain Correction", desc: "SRTM 30m DEM range-doppler geometric orthorectification across Khasi & Barail hills.", status: "COMPLETE" },
  { id: 5, name: "Differential Change Detection", desc: "Log-ratio backscatter delta (Pre-monsoon May vs Active Monsoon pass).", status: "COMPLETE" },
  { id: 6, name: "Bimodal Thresholding", desc: "Otsu automated backscatter thresholding (Water peak at -16.4 dB).", status: "COMPLETE" },
  { id: 7, name: "Topographic Slope Masking", desc: "SRTM slope mask (>20° discarded to remove radar shadow & layover artifacts).", status: "COMPLETE" },
  { id: 8, name: "Vectorization & GeoJSON", desc: "Rasters converted to North East GIS polygon layers with area metrics.", status: "COMPLETE" }
];

export const DEMO_STEPS = [
  {
    id: 1,
    title: "1. Multi-Source Satellite & IoT Telemetry Ingestion",
    desc: "Ingests Sentinel-1 SAR radar, IMD precipitation grid, and telematic river gauges across Meghalaya, Assam, Manipur, and Nagaland.",
    targetTab: "command_center"
  },
  {
    id: 2,
    title: "2. Sentinel-1 SAR 8-Stage Preprocessing",
    desc: "Executes Lee speckle filtering, radiometric calibration, and Otsu automated thresholding (-16.4 dB).",
    targetTab: "satellite_sar"
  },
  {
    id: 3,
    title: "3. SAR Differential Inundation Mask (42.8 km²)",
    desc: "Detects +24.6 km² net flood expansion over baseline with specular backscatter drop in Brahmaputra, Lubha, and Imphal basins.",
    targetTab: "satellite_sar"
  },
  {
    id: 4,
    title: "4. Hydrological Machine Learning Risk Modeling",
    desc: "XGBoost model evaluates 185.0mm 24h rainfall, hill slope, and soil saturation to calculate 88% flood & landslide risk.",
    targetTab: "ml_risk"
  },
  {
    id: 5,
    title: "5. IoT Sensor Anomaly & Spatial Z-Score Detection",
    desc: "Sensor SEN-NE-002 (Sonapur NH6) spikes errantly to 13.8m. Isolation Forest flags sensor with 29.5% trust score.",
    targetTab: "sensor_anomaly"
  },
  {
    id: 6,
    title: "6. Sensor Isolation & Model Weight Redistribution",
    desc: "Compromised sensor is isolated; model falls back to peer consensus from sensors #001, #003, #004 and SAR data.",
    targetTab: "sensor_anomaly"
  },
  {
    id: 7,
    title: "7. Spatial Join & Critical Infrastructure Exposure",
    desc: "PostGIS overlay calculates 28,600 exposed citizens across 16 villages, 4 regional hospitals, and NH6 lifelines.",
    targetTab: "command_center"
  },
  {
    id: 8,
    title: "8. Common Alerting Protocol (CAP 1.2) Multi-Channel Warning",
    desc: "Dispatches multilingual alerts across Cell Broadcast tower sirens, SMS gateway, and citizen WhatsApp bot.",
    targetTab: "command_center"
  },
  {
    id: 9,
    title: "9. NetworkX Multi-Criteria Safe Evacuation Router",
    desc: "Bypasses submerged NH6 Sonapur cut (2.6m water) and guides convoys via elevated Mawphlang Ridge to JN Stadium Hub.",
    targetTab: "evac_router"
  },
  {
    id: 10,
    title: "10. Google OR-Tools Integer LP Resource Dispatch",
    desc: "Optimizes boat and ambulance dispatch across Zones A, B, C, and D with 95.8% vulnerable population coverage.",
    targetTab: "resource_solver"
  },
  {
    id: 11,
    title: "11. Digital Twin Disaster Stress-Testing",
    desc: "Simulates 100-year superstorm cloudburst surge (+85% rainfall) to identify emergency logistics shortfalls.",
    targetTab: "digital_twin"
  },
  {
    id: 12,
    title: "12. Automated Government Situation Report (SITREP)",
    desc: "Compiles complete verified incident data into official executive SITREP for MDoNER, NDMA, and North Eastern Council.",
    targetTab: "judge_deck"
  }
];

export const SITREP_DATA = {
  incident_code: "NER-EOC-FLOOD-2026-OCT",
  timestamp: "24 OCT 2026 15:00 IST",
  severity: "LEVEL-4 REGIONAL CRITICAL RED",
  reporting_authority: "North Eastern Region Emergency Operations Center (NER-EOC), MDoNER / NEC Shillong",
  jurisdiction: "Meghalaya, Assam, Manipur, Nagaland, Mizoram, Arunachal Pradesh, Tripura, Sikkim (8 States)",
  executive_summary: "Catastrophic cloudburst precipitation (+185.0mm/24h in Cherrapunji-Mawsynram belt) combined with Umiam spillway release and river surges has triggered flash floods and landslides along NH6 Sonapur, Imphal Valley, and Brahmaputra riparian belt. Sentinel-1 SAR confirms 42.8 km² inundation with 28,600 residents exposed.",
  key_metrics: {
    sar_inundated_area_km2: 42.8,
    net_inundation_delta_km2: 24.6,
    population_at_risk: 28600,
    affected_villages_count: 16,
    peak_flood_depth_m: 2.6,
    deployed_boats: 8,
    deployed_rescue_teams: 18,
    deployed_ambulances: 12,
    operational_shelters: 4,
    shelter_occupancy: 5490
  },
  sensor_telemetry_status: {
    active_stations: 5,
    verified_normal: 4,
    isolated_anomalies: 1,
    flagged_node: "Station SEN-NE-002 (Sonapur NH6 Sector) - isolated due to 13.8m debris sensor drift"
  },
  evacuation_status: {
    recommended_corridor: "Mawphlang Ridge & NH40 -> JN Stadium Polo Grounds Hub (CLEAR)",
    closed_corridor: "NH6 Sonapur Tunnel Cut (Submerged 2.6m + Landslide)",
    citizens_evacuated_to_date: 7420
  },
  authorized_by: "Regional Disaster Commissioner, Ministry of Development of North Eastern Region (MDoNER) & NDMA"
};
