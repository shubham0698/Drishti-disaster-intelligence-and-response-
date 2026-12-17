import initSqlJs, { Database } from 'sql.js';
import { MOCK_SENSORS, MOCK_ALERTS, MOCK_INFRASTRUCTURE, MOCK_VILLAGES } from '../src/data/mockData';

let dbInstance: Database | null = null;

export async function getDatabase(): Promise<Database> {
  if (dbInstance) {
    return dbInstance;
  }

  const SQL = await initSqlJs();
  const db = new SQL.Database();

  // Create relational tables
  db.run(`
    CREATE TABLE IF NOT EXISTS sensors (
      id TEXT PRIMARY KEY,
      sensor_code TEXT UNIQUE,
      name TEXT NOT NULL,
      river TEXT NOT NULL,
      lat REAL NOT NULL,
      lng REAL NOT NULL,
      water_level_m REAL NOT NULL,
      danger_mark_m REAL NOT NULL,
      warning_mark_m REAL NOT NULL,
      rate_of_change_m_hr REAL NOT NULL,
      status TEXT NOT NULL,
      trust_score_pct REAL NOT NULL,
      statistical_z_score REAL NOT NULL,
      neighbor_mean_m REAL NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS sensor_telemetry_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sensor_code TEXT NOT NULL,
      water_level_m REAL NOT NULL,
      neighbor_mean_m REAL NOT NULL,
      z_score REAL NOT NULL,
      is_anomalous INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS incident_reports (
      id TEXT PRIMARY KEY,
      category TEXT NOT NULL,
      severity TEXT NOT NULL,
      lat REAL NOT NULL,
      lng REAL NOT NULL,
      description TEXT NOT NULL,
      reporter_name TEXT NOT NULL,
      contact TEXT,
      status TEXT NOT NULL DEFAULT 'NEW',
      cluster_id TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS alerts (
      id TEXT PRIMARY KEY,
      severity TEXT NOT NULL,
      title TEXT NOT NULL,
      location TEXT NOT NULL,
      message TEXT NOT NULL,
      confidence_pct REAL NOT NULL,
      acknowledged INTEGER NOT NULL DEFAULT 0,
      action_recommended TEXT,
      lat REAL NOT NULL,
      lng REAL NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS evac_shelters (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      lat REAL NOT NULL,
      lng REAL NOT NULL,
      capacity INTEGER NOT NULL,
      current_occupancy INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'ACTIVE',
      elevation_m REAL NOT NULL
    );

    CREATE TABLE IF NOT EXISTS satellite_passes (
      id TEXT PRIMARY KEY,
      satellite TEXT NOT NULL,
      pass_time DATETIME DEFAULT CURRENT_TIMESTAMP,
      mode TEXT NOT NULL,
      coverage_area TEXT NOT NULL,
      detected_flood_sqkm REAL NOT NULL,
      confidence_pct REAL NOT NULL,
      status TEXT NOT NULL
    );
  `);

  // Seed sensors
  for (const s of MOCK_SENSORS) {
    db.run(
      `INSERT OR REPLACE INTO sensors (
        id, sensor_code, name, river, lat, lng, water_level_m, danger_mark_m, warning_mark_m, rate_of_change_m_hr, status, trust_score_pct, statistical_z_score, neighbor_mean_m
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        s.sensor_code,
        s.sensor_code,
        s.name,
        s.river,
        s.lat,
        s.lng,
        s.water_level_m,
        s.danger_mark_m,
        s.warning_mark_m,
        s.rate_of_change_m_hr,
        s.status,
        s.trust_score_pct,
        s.statistical_z_score,
        s.neighbor_mean_m
      ]
    );

    db.run(
      `INSERT INTO sensor_telemetry_logs (sensor_code, water_level_m, neighbor_mean_m, z_score, is_anomalous) VALUES (?, ?, ?, ?, ?)`,
      [s.sensor_code, s.water_level_m, s.neighbor_mean_m, s.statistical_z_score, s.status.includes('COMPROMISED') ? 1 : 0]
    );
  }

  // Seed alerts
  for (const a of MOCK_ALERTS) {
    db.run(
      `INSERT OR REPLACE INTO alerts (
        id, severity, title, location, message, confidence_pct, acknowledged, action_recommended, lat, lng
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        a.id,
        a.severity,
        a.title,
        a.location,
        a.message,
        a.confidence_pct,
        a.acknowledged ? 1 : 0,
        a.action_recommended,
        a.coordinates[0],
        a.coordinates[1]
      ]
    );
  }

  // Seed shelters & infrastructure
  for (const infra of MOCK_INFRASTRUCTURE) {
    if (infra.type === 'shelter') {
      db.run(
        `INSERT OR REPLACE INTO evac_shelters (id, name, lat, lng, capacity, current_occupancy, status, elevation_m) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [infra.id, infra.name, infra.lat, infra.lng, infra.capacity || 500, infra.occupancy || 120, infra.status, 650.0]
      );
    }
  }

  // Seed sample incident reports
  const sampleReports = [
    {
      id: 'REP-NE-101',
      category: 'Road Blockage',
      severity: 'CRITICAL',
      lat: 25.1100,
      lng: 92.3600,
      description: 'Major mudslide on Sonapur NH6 corridor. Multiple transport trucks stranded.',
      reporter_name: 'Inspector L. Lyngdoh (Traffic Police)',
      contact: '+91-98620-XXXXX',
      status: 'VERIFIED',
      cluster_id: 'CLUSTER-NH6'
    },
    {
      id: 'REP-NE-102',
      category: 'Waterlogging & Embankment Breach',
      severity: 'HIGH',
      lat: 24.8170,
      lng: 93.9368,
      description: 'Nambul River overflow entering residential colonies in Lamphelpat.',
      reporter_name: 'T. Ningthouja (Civil Defense Volunteer)',
      contact: '+91-94360-XXXXX',
      status: 'DISPATCHED',
      cluster_id: 'CLUSTER-IMPHAL'
    },
    {
      id: 'REP-NE-103',
      category: 'Medical Evacuation Needed',
      severity: 'CRITICAL',
      lat: 26.1550,
      lng: 91.7050,
      description: 'Elderly patients stranded in primary healthcare clinic due to sudden backwater surge.',
      reporter_name: 'Dr. B. Das (Medical Officer)',
      contact: '+91-98540-XXXXX',
      status: 'NEW',
      cluster_id: 'CLUSTER-GUWAHATI'
    }
  ];

  for (const rep of sampleReports) {
    db.run(
      `INSERT OR REPLACE INTO incident_reports (id, category, severity, lat, lng, description, reporter_name, contact, status, cluster_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [rep.id, rep.category, rep.severity, rep.lat, rep.lng, rep.description, rep.reporter_name, rep.contact, rep.status, rep.cluster_id]
    );
  }

  // Seed satellite pass
  db.run(`
    INSERT OR REPLACE INTO satellite_passes (id, satellite, pass_time, mode, coverage_area, detected_flood_sqkm, confidence_pct, status)
    VALUES ('PASS-S1-2026-09A', 'Sentinel-1B C-SAR', datetime('now', '-2 hours'), 'IW GRD (VV+VH)', 'NER Shillong & Barak Basin', 42.8, 93.5, 'PROCESSED')
  `);

  dbInstance = db;
  return db;
}

export async function executeSqlQuery(sql: string, params: any[] = []): Promise<{
  columns: string[];
  values: any[][];
  rowCount: number;
  executionTimeMs: number;
}> {
  const startTime = Date.now();
  const db = await getDatabase();
  
  const trimmed = sql.trim();
  const isSelect = trimmed.toUpperCase().startsWith('SELECT') || trimmed.toUpperCase().startsWith('PRAGMA') || trimmed.toUpperCase().startsWith('EXPLAIN');
  
  if (isSelect) {
    const res = db.exec(trimmed, params);
    const executionTimeMs = Date.now() - startTime;
    if (res.length > 0) {
      return {
        columns: res[0].columns,
        values: res[0].values,
        rowCount: res[0].values.length,
        executionTimeMs
      };
    }
    return {
      columns: [],
      values: [],
      rowCount: 0,
      executionTimeMs
    };
  } else {
    db.run(trimmed, params);
    const executionTimeMs = Date.now() - startTime;
    return {
      columns: ['status', 'message'],
      values: [['SUCCESS', `Query executed successfully in ${executionTimeMs}ms`]],
      rowCount: 1,
      executionTimeMs
    };
  }
}
