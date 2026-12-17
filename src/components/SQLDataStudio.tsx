import React, { useState, useEffect } from 'react';
import { Database, Play, RefreshCw, PlusCircle, Table, CheckCircle2, AlertTriangle, Download, Code, Radio, ShieldAlert, FileText, Cpu, MapPin, Globe } from 'lucide-react';
import { DrishtiAPI, SqlQueryResult, SqlTableInfo, IngestSensorResult } from '../services/api';
import { SpatialDataStudio } from './SpatialDataStudio';

const PRESET_QUERIES = [
  {
    name: 'All Sensors by Trust Score (Low to High)',
    sql: 'SELECT sensor_code, name, water_level_m, danger_mark_m, status, trust_score_pct, statistical_z_score FROM sensors ORDER BY trust_score_pct ASC;'
  },
  {
    name: 'Active Critical Incidents',
    sql: "SELECT id, category, severity, description, status, cluster_id, created_at FROM incident_reports WHERE severity = 'CRITICAL' ORDER BY created_at DESC;"
  },
  {
    name: 'Unacknowledged Emergency Alerts',
    sql: 'SELECT id, severity, title, location, confidence_pct, acknowledged, created_at FROM alerts WHERE acknowledged = 0 ORDER BY created_at DESC;'
  },
  {
    name: 'Telemetry Ingestion Anomaly Logs',
    sql: 'SELECT id, sensor_code, water_level_m, neighbor_mean_m, z_score, is_anomalous, created_at FROM sensor_telemetry_logs ORDER BY id DESC LIMIT 15;'
  },
  {
    name: 'Evacuation Shelters by Remaining Capacity',
    sql: 'SELECT id, name, capacity, current_occupancy, (capacity - current_occupancy) as available_beds, elevation_m FROM evac_shelters ORDER BY available_beds DESC;'
  },
  {
    name: 'Incident Breakdown by Category',
    sql: 'SELECT category, count(*) as total_reports FROM incident_reports GROUP BY category ORDER BY total_reports DESC;'
  },
  {
    name: 'PostGIS Spatial Query Simulation (Sensors with Distance to Shillong EOC)',
    sql: 'SELECT id, name, lat, lng, water_level_m, status, (6371.0 * 2.0 * asin(sqrt(sin(((lat - 25.5780)*3.14159/180)/2)*sin(((lat - 25.5780)*3.14159/180)/2) + cos(25.5780*3.14159/180)*cos(lat*3.14159/180)*sin(((lng - 91.8850)*3.14159/180)/2)*sin(((lng - 91.8850)*3.14159/180)/2)))) AS distance_to_shillong_eoc_km FROM sensors ORDER BY distance_to_shillong_eoc_km ASC;'
  }
];

export const SQLDataStudio: React.FC = () => {
  const [activeSubTab, setActiveSubTab] = useState<'spatial' | 'query' | 'ingest' | 'tables'>('spatial');

  // SQL Console state
  const [sqlInput, setSqlInput] = useState<string>(PRESET_QUERIES[0].sql);
  const [queryResult, setQueryResult] = useState<SqlQueryResult | null>(null);
  const [isExecuting, setIsExecuting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Table browser state
  const [tables, setTables] = useState<SqlTableInfo[]>([]);
  const [isLoadingTables, setIsLoadingTables] = useState<boolean>(false);
  const [selectedTable, setSelectedTable] = useState<string | null>(null);

  // Ingestion form state
  const [ingestType, setIngestType] = useState<'sensor' | 'report' | 'shelter' | 'satellite'>('sensor');
  const [sensorForm, setSensorForm] = useState({
    sensor_code: 'SEN-NE-006',
    name: 'Brahmaputra Saraighat Gauge',
    river: 'Brahmaputra Basin',
    water_level_m: '11.8',
    danger_mark_m: '10.5',
    warning_mark_m: '9.0',
    rate_of_change_m_hr: '0.45',
    lat: '26.1300',
    lng: '91.6800',
    neighbor_readings: '11.2, 11.5, 11.4'
  });
  const [ingestSensorResult, setIngestSensorResult] = useState<IngestSensorResult | null>(null);
  const [isIngesting, setIsIngesting] = useState<boolean>(false);

  // Citizen report form state
  const [reportForm, setReportForm] = useState({
    category: 'Flash Flood / Water Surge',
    severity: 'CRITICAL' as 'CRITICAL' | 'HIGH' | 'MODERATE' | 'LOW',
    lat: '25.5800',
    lng: '91.9100',
    description: 'Sudden surge from uphill streams inundating community road and school grounds.',
    reporter_name: 'Village Headman (Rangbah Shnong)',
    contact: '+91-98630-11223'
  });
  const [reportResult, setReportResult] = useState<any | null>(null);

  // Load tables on mount
  useEffect(() => {
    loadTables();
    handleRunQuery(PRESET_QUERIES[0].sql);
  }, []);

  const loadTables = async () => {
    setIsLoadingTables(true);
    try {
      const res = await DrishtiAPI.getSqlTables();
      if (res && res.tables) {
        setTables(res.tables);
      }
    } catch (err: any) {
      console.error('Failed to load SQL tables:', err);
    } finally {
      setIsLoadingTables(false);
    }
  };

  const handleRunQuery = async (queryToRun?: string) => {
    const q = queryToRun || sqlInput;
    if (!q.trim()) return;

    setIsExecuting(true);
    setErrorMessage(null);
    try {
      const res = await DrishtiAPI.executeSql(q);
      setQueryResult(res);
      if (res.error) {
        setErrorMessage(res.error);
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to execute query');
      setQueryResult(null);
    } finally {
      setIsExecuting(false);
    }
  };

  const handleSelectTable = (tableName: string) => {
    setSelectedTable(tableName);
    const sql = `SELECT * FROM ${tableName} LIMIT 50;`;
    setSqlInput(sql);
    setActiveSubTab('query');
    handleRunQuery(sql);
  };

  const handleIngestSensor = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsIngesting(true);
    setIngestSensorResult(null);

    const neighbors = sensorForm.neighbor_readings
      .split(',')
      .map((s) => parseFloat(s.trim()))
      .filter((n) => !isNaN(n));

    try {
      const res = await DrishtiAPI.ingestSensorReading({
        sensor_code: sensorForm.sensor_code,
        name: sensorForm.name,
        river: sensorForm.river,
        lat: parseFloat(sensorForm.lat),
        lng: parseFloat(sensorForm.lng),
        water_level_m: parseFloat(sensorForm.water_level_m),
        danger_mark_m: parseFloat(sensorForm.danger_mark_m),
        warning_mark_m: parseFloat(sensorForm.warning_mark_m),
        rate_of_change_m_hr: parseFloat(sensorForm.rate_of_change_m_hr),
        neighbor_readings: neighbors
      });
      setIngestSensorResult(res);
      loadTables();
    } catch (err: any) {
      setErrorMessage(err.message || 'Ingestion failed');
    } finally {
      setIsIngesting(false);
    }
  };

  const handleIngestReport = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsIngesting(true);
    setReportResult(null);

    try {
      const res = await DrishtiAPI.submitReport({
        category: reportForm.category,
        severity: reportForm.severity,
        lat: parseFloat(reportForm.lat),
        lng: parseFloat(reportForm.lng),
        description: reportForm.description,
        reporter_name: reportForm.reporter_name,
        contact: reportForm.contact
      });
      setReportResult(res);
      loadTables();
    } catch (err: any) {
      setErrorMessage(err.message || 'Report submission failed');
    } finally {
      setIsIngesting(false);
    }
  };

  const exportAsCsv = () => {
    if (!queryResult || !queryResult.columns.length) return;
    const header = queryResult.columns.join(',');
    const rows = queryResult.values.map((r) => r.map((cell) => `"${cell}"`).join(','));
    const csvContent = 'data:text/csv;charset=utf-8,' + [header, ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `drishti_sql_export_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="h-full flex flex-col bg-[#0d0d0d] text-neutral-100 overflow-hidden">
      {/* Top Controls Bar */}
      <div className="px-6 py-4 border-b border-neutral-800 bg-neutral-900/60 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded bg-emerald-600/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              SQL Relational Data Studio & Check-in Portal
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
                LIVE SQL ENGINE
              </span>
            </h2>
            <p className="text-xs text-neutral-400">
              Query relational database tables, ingest raw telemetry streams, and inspect live disaster records.
            </p>
          </div>
        </div>

        {/* Sub-tab Switchers */}
        <div className="flex items-center bg-neutral-950 p-1 rounded-lg border border-neutral-800 text-xs font-medium">
          <button
            onClick={() => setActiveSubTab('spatial')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded transition-colors ${
              activeSubTab === 'spatial'
                ? 'bg-emerald-600 text-white shadow-sm font-bold'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            PostGIS / Spatial Studio
          </button>
          <button
            onClick={() => setActiveSubTab('query')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded transition-colors ${
              activeSubTab === 'query'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Code className="w-3.5 h-3.5" />
            SQL Query Terminal
          </button>
          <button
            onClick={() => setActiveSubTab('ingest')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded transition-colors ${
              activeSubTab === 'ingest'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <PlusCircle className="w-3.5 h-3.5" />
            Data Check-in Wizard
          </button>
          <button
            onClick={() => setActiveSubTab('tables')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded transition-colors ${
              activeSubTab === 'tables'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Table className="w-3.5 h-3.5" />
            Table Schema Browser ({tables.length})
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 p-6 overflow-y-auto space-y-6">
        {/* SUBTAB 0: POSTGIS SPATIAL STUDIO */}
        {activeSubTab === 'spatial' && <SpatialDataStudio />}

        {/* SUBTAB 1: SQL QUERY TERMINAL */}
        {activeSubTab === 'query' && (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Left Col: Query Editor & Presets */}
            <div className="lg:col-span-3 space-y-4">
              {/* Presets dropdown */}
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs text-neutral-400 font-medium">Quick Template Queries:</label>
                <div className="flex items-center gap-2 overflow-x-auto pb-1 max-w-2xl">
                  {PRESET_QUERIES.map((preset, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setSqlInput(preset.sql);
                        handleRunQuery(preset.sql);
                      }}
                      className="text-[11px] whitespace-nowrap px-2.5 py-1 rounded bg-neutral-900 border border-neutral-800 hover:border-emerald-500/50 text-neutral-300 transition-colors"
                    >
                      {preset.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Editor Box */}
              <div className="border border-neutral-800 rounded-lg bg-neutral-950 overflow-hidden shadow-lg">
                <div className="flex items-center justify-between px-4 py-2 border-b border-neutral-800 bg-neutral-900/70">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
                    <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/80" />
                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
                    <span className="text-xs font-mono text-neutral-400 ml-2">SQL Console (SQLite Dialect)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {queryResult && (
                      <span className="text-[11px] font-mono text-emerald-400">
                        {queryResult.rowCount} rows in {queryResult.executionTimeMs}ms
                      </span>
                    )}
                    <button
                      onClick={() => handleRunQuery()}
                      disabled={isExecuting}
                      className="flex items-center gap-1.5 px-3 py-1 rounded bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-bold transition-colors font-mono"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      {isExecuting ? 'Executing...' : 'Run Query (F5)'}
                    </button>
                  </div>
                </div>

                <textarea
                  value={sqlInput}
                  onChange={(e) => setSqlInput(e.target.value)}
                  rows={4}
                  className="w-full bg-neutral-950 text-emerald-300 font-mono text-xs p-4 focus:outline-none resize-y border-none"
                  placeholder="Enter SQL statement (e.g. SELECT * FROM sensors WHERE status = 'NORMAL / VERIFIED';)"
                />
              </div>

              {/* Error Alert */}
              {errorMessage && (
                <div className="p-3 rounded-lg bg-red-950/40 border border-red-800/60 text-red-300 text-xs flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0" />
                  <span className="font-mono">{errorMessage}</span>
                </div>
              )}

              {/* Query Results Table */}
              {queryResult && queryResult.columns.length > 0 && (
                <div className="border border-neutral-800 rounded-lg bg-neutral-900/40 overflow-hidden">
                  <div className="px-4 py-2.5 border-b border-neutral-800 bg-neutral-900 flex items-center justify-between">
                    <span className="text-xs font-bold text-neutral-300 uppercase tracking-wider">
                      Result Set ({queryResult.rowCount} records)
                    </span>
                    <button
                      onClick={exportAsCsv}
                      className="flex items-center gap-1.5 text-xs text-neutral-400 hover:text-white px-2.5 py-1 rounded bg-neutral-800 hover:bg-neutral-700 transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Export CSV
                    </button>
                  </div>

                  <div className="overflow-x-auto max-h-[420px]">
                    <table className="w-full text-left text-xs border-collapse font-mono">
                      <thead className="bg-neutral-950 text-neutral-400 border-b border-neutral-800 sticky top-0">
                        <tr>
                          {queryResult.columns.map((col, idx) => (
                            <th key={idx} className="px-4 py-2 font-semibold tracking-wider uppercase text-[11px]">
                              {col}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-800/60">
                        {queryResult.values.map((row, rowIdx) => (
                          <tr key={rowIdx} className="hover:bg-neutral-800/40 transition-colors">
                            {row.map((cell, cellIdx) => (
                              <td key={cellIdx} className="px-4 py-2 text-neutral-200 whitespace-nowrap">
                                {cell === null ? (
                                  <span className="text-neutral-500 italic">null</span>
                                ) : typeof cell === 'boolean' ? (
                                  cell ? 'TRUE' : 'FALSE'
                                ) : String(cell).includes('CRITICAL') || String(cell).includes('COMPROMISED') ? (
                                  <span className="text-red-400 font-bold">{String(cell)}</span>
                                ) : String(cell).includes('NORMAL') || String(cell).includes('VERIFIED') ? (
                                  <span className="text-emerald-400 font-semibold">{String(cell)}</span>
                                ) : (
                                  String(cell)
                                )}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>

            {/* Right Col: Quick Table List */}
            <div className="space-y-4">
              <div className="border border-neutral-800 rounded-lg bg-neutral-900/60 p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-xs font-bold text-neutral-300 uppercase tracking-wider flex items-center gap-1.5">
                    <Table className="w-3.5 h-3.5 text-emerald-400" />
                    Database Tables
                  </h3>
                  <button
                    onClick={loadTables}
                    className="text-neutral-400 hover:text-white p-1 rounded hover:bg-neutral-800"
                    title="Refresh Table Counts"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isLoadingTables ? 'animate-spin' : ''}`} />
                  </button>
                </div>

                <div className="space-y-2">
                  {tables.map((t) => (
                    <button
                      key={t.name}
                      onClick={() => handleSelectTable(t.name)}
                      className={`w-full text-left p-2.5 rounded border transition-colors flex items-center justify-between ${
                        selectedTable === t.name
                          ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-300'
                          : 'bg-neutral-950/60 border-neutral-800 hover:border-neutral-700 text-neutral-300'
                      }`}
                    >
                      <div>
                        <p className="text-xs font-mono font-bold">{t.name}</p>
                        <p className="text-[10px] text-neutral-500">{t.columns.length} columns</p>
                      </div>
                      <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-neutral-800 text-neutral-300">
                        {t.rowCount}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Data Ingestion Quick Card */}
              <div className="border border-neutral-800 rounded-lg bg-gradient-to-br from-emerald-950/20 to-neutral-900 p-4">
                <h4 className="text-xs font-bold text-white mb-1 flex items-center gap-1.5">
                  <PlusCircle className="w-3.5 h-3.5 text-emerald-400" />
                  Need to Check In Data?
                </h4>
                <p className="text-[11px] text-neutral-400 mb-3">
                  Use the Data Check-in Wizard to feed real-time IoT river levels, citizen field reports, and SAR passes into the SQL database with automated ML verification.
                </p>
                <button
                  onClick={() => setActiveSubTab('ingest')}
                  className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-xs font-bold transition-colors font-mono uppercase tracking-wider"
                >
                  Open Ingestion Portal →
                </button>
              </div>
            </div>
          </div>
        )}

        {/* SUBTAB 2: DATA CHECK-IN WIZARD */}
        {activeSubTab === 'ingest' && (
          <div className="max-w-4xl mx-auto space-y-6">
            {/* Ingestion Type Switcher */}
            <div className="flex items-center gap-2 border-b border-neutral-800 pb-3">
              <button
                onClick={() => setIngestType('sensor')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-colors ${
                  ingestType === 'sensor'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-neutral-900 text-neutral-400 hover:text-white border border-neutral-800'
                }`}
              >
                <Radio className="w-3.5 h-3.5" />
                1. Check-in IoT River Sensor Telemetry
              </button>
              <button
                onClick={() => setIngestType('report')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-colors ${
                  ingestType === 'report'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-neutral-900 text-neutral-400 hover:text-white border border-neutral-800'
                }`}
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                2. Check-in Citizen Incident Report
              </button>
            </div>

            {/* FORM 1: Sensor Ingestion */}
            {ingestType === 'sensor' && (
              <div className="space-y-6">
                <div className="p-5 rounded-lg border border-neutral-800 bg-neutral-900/50">
                  <h3 className="text-sm font-bold text-white mb-1">
                    IoT River Gauge Telemetry Ingestion with ML Trust Scoring
                  </h3>
                  <p className="text-xs text-neutral-400 mb-4">
                    Submitting this form executes real-time spatial neighborhood Z-Score anomaly detection, calculates sensor trust scores, and writes records into the <code className="text-emerald-400">sensors</code> and <code className="text-emerald-400">sensor_telemetry_logs</code> SQL tables.
                  </p>

                  <form onSubmit={handleIngestSensor} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="text-[11px] text-neutral-400 font-mono">Sensor Code</label>
                        <input
                          type="text"
                          value={sensorForm.sensor_code}
                          onChange={(e) => setSensorForm({ ...sensorForm, sensor_code: e.target.value })}
                          className="w-full mt-1 px-3 py-2 bg-neutral-950 border border-neutral-800 rounded text-xs text-white font-mono focus:border-emerald-500 focus:outline-none"
                          required
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-neutral-400 font-mono">Station Name</label>
                        <input
                          type="text"
                          value={sensorForm.name}
                          onChange={(e) => setSensorForm({ ...sensorForm, name: e.target.value })}
                          className="w-full mt-1 px-3 py-2 bg-neutral-950 border border-neutral-800 rounded text-xs text-white focus:border-emerald-500 focus:outline-none"
                          required
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-neutral-400 font-mono">River / Basin</label>
                        <input
                          type="text"
                          value={sensorForm.river}
                          onChange={(e) => setSensorForm({ ...sensorForm, river: e.target.value })}
                          className="w-full mt-1 px-3 py-2 bg-neutral-950 border border-neutral-800 rounded text-xs text-white focus:border-emerald-500 focus:outline-none"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div>
                        <label className="text-[11px] text-neutral-400 font-mono">Current Water Level (m)</label>
                        <input
                          type="number"
                          step="0.1"
                          value={sensorForm.water_level_m}
                          onChange={(e) => setSensorForm({ ...sensorForm, water_level_m: e.target.value })}
                          className="w-full mt-1 px-3 py-2 bg-neutral-950 border border-neutral-800 rounded text-xs text-white font-mono focus:border-emerald-500 focus:outline-none"
                          required
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-neutral-400 font-mono">Danger Mark (m)</label>
                        <input
                          type="number"
                          step="0.1"
                          value={sensorForm.danger_mark_m}
                          onChange={(e) => setSensorForm({ ...sensorForm, danger_mark_m: e.target.value })}
                          className="w-full mt-1 px-3 py-2 bg-neutral-950 border border-neutral-800 rounded text-xs text-white font-mono focus:border-emerald-500 focus:outline-none"
                          required
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-neutral-400 font-mono">Warning Mark (m)</label>
                        <input
                          type="number"
                          step="0.1"
                          value={sensorForm.warning_mark_m}
                          onChange={(e) => setSensorForm({ ...sensorForm, warning_mark_m: e.target.value })}
                          className="w-full mt-1 px-3 py-2 bg-neutral-950 border border-neutral-800 rounded text-xs text-white font-mono focus:border-emerald-500 focus:outline-none"
                          required
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-neutral-400 font-mono">Rate of Change (m/hr)</label>
                        <input
                          type="number"
                          step="0.05"
                          value={sensorForm.rate_of_change_m_hr}
                          onChange={(e) => setSensorForm({ ...sensorForm, rate_of_change_m_hr: e.target.value })}
                          className="w-full mt-1 px-3 py-2 bg-neutral-950 border border-neutral-800 rounded text-xs text-white font-mono focus:border-emerald-500 focus:outline-none"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="text-[11px] text-neutral-400 font-mono">Latitude (°N)</label>
                        <input
                          type="number"
                          step="0.0001"
                          value={sensorForm.lat}
                          onChange={(e) => setSensorForm({ ...sensorForm, lat: e.target.value })}
                          className="w-full mt-1 px-3 py-2 bg-neutral-950 border border-neutral-800 rounded text-xs text-white font-mono focus:border-emerald-500 focus:outline-none"
                          required
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-neutral-400 font-mono">Longitude (°E)</label>
                        <input
                          type="number"
                          step="0.0001"
                          value={sensorForm.lng}
                          onChange={(e) => setSensorForm({ ...sensorForm, lng: e.target.value })}
                          className="w-full mt-1 px-3 py-2 bg-neutral-950 border border-neutral-800 rounded text-xs text-white font-mono focus:border-emerald-500 focus:outline-none"
                          required
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-neutral-400 font-mono">Neighbor Gauge Readings (m)</label>
                        <input
                          type="text"
                          value={sensorForm.neighbor_readings}
                          onChange={(e) => setSensorForm({ ...sensorForm, neighbor_readings: e.target.value })}
                          className="w-full mt-1 px-3 py-2 bg-neutral-950 border border-neutral-800 rounded text-xs text-white font-mono focus:border-emerald-500 focus:outline-none"
                          placeholder="e.g. 11.2, 11.5, 11.4"
                          required
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isIngesting}
                      className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white rounded text-xs font-bold font-mono transition-colors uppercase tracking-wider flex items-center gap-2"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      {isIngesting ? 'Evaluating & Ingesting...' : 'Validate & Ingest Telemetry to SQL'}
                    </button>
                  </form>
                </div>

                {/* Ingest Result Card */}
                {ingestSensorResult && (
                  <div className={`p-5 rounded-lg border ${
                    ingestSensorResult.is_anomalous
                      ? 'bg-amber-950/30 border-amber-600/50 text-amber-200'
                      : 'bg-emerald-950/30 border-emerald-600/50 text-emerald-200'
                  }`}>
                    <div className="flex items-center gap-2 mb-2 font-bold text-sm">
                      {ingestSensorResult.is_anomalous ? (
                        <>
                          <AlertTriangle className="w-5 h-5 text-amber-400" />
                          <span>Anomaly Detected! Sensor Flagged for Audit</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                          <span>Telemetry Verified & Ingested into SQL Database</span>
                        </>
                      )}
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-3 text-xs font-mono">
                      <div>
                        <span className="text-neutral-400 block text-[10px]">Sensor Code:</span>
                        <span className="font-bold">{ingestSensorResult.sensor_code}</span>
                      </div>
                      <div>
                        <span className="text-neutral-400 block text-[10px]">Water Level:</span>
                        <span className="font-bold">{ingestSensorResult.water_level_m}m</span>
                      </div>
                      <div>
                        <span className="text-neutral-400 block text-[10px]">Z-Score:</span>
                        <span className="font-bold">{ingestSensorResult.statistical_z_score}σ</span>
                      </div>
                      <div>
                        <span className="text-neutral-400 block text-[10px]">Trust Score:</span>
                        <span className="font-bold">{ingestSensorResult.trust_score_pct}%</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* FORM 2: Citizen Incident Report Ingestion */}
            {ingestType === 'report' && (
              <div className="p-5 rounded-lg border border-neutral-800 bg-neutral-900/50 space-y-4">
                <h3 className="text-sm font-bold text-white mb-1">
                  Citizen Emergency Field Report Ingestion & Spatial Deduplication
                </h3>
                <p className="text-xs text-neutral-400 mb-4">
                  Check in ground-truth disaster reports with GPS coordinates, auto-clustering, and real-time SQL persistence into <code className="text-emerald-400">incident_reports</code>.
                </p>

                <form onSubmit={handleIngestReport} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[11px] text-neutral-400 font-mono">Incident Category</label>
                      <select
                        value={reportForm.category}
                        onChange={(e) => setReportForm({ ...reportForm, category: e.target.value })}
                        className="w-full mt-1 px-3 py-2 bg-neutral-950 border border-neutral-800 rounded text-xs text-white focus:border-emerald-500 focus:outline-none"
                      >
                        <option>Flash Flood / Water Surge</option>
                        <option>Road Blockage & Landslide</option>
                        <option>Bridge Submerged / Cut-Off</option>
                        <option>Medical Emergency / Stranded Citizens</option>
                        <option>Power & Telecommunications Outage</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[11px] text-neutral-400 font-mono">Severity Level</label>
                      <select
                        value={reportForm.severity}
                        onChange={(e) => setReportForm({ ...reportForm, severity: e.target.value as any })}
                        className="w-full mt-1 px-3 py-2 bg-neutral-950 border border-neutral-800 rounded text-xs text-white focus:border-emerald-500 focus:outline-none"
                      >
                        <option value="CRITICAL">CRITICAL (Immediate Life Threat)</option>
                        <option value="HIGH">HIGH (Severe Infrastructure Damage)</option>
                        <option value="MODERATE">MODERATE (Localized Flooding)</option>
                        <option value="LOW">LOW (Advisory / Minor Inundation)</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[11px] text-neutral-400 font-mono">Latitude (°N)</label>
                      <input
                        type="number"
                        step="0.0001"
                        value={reportForm.lat}
                        onChange={(e) => setReportForm({ ...reportForm, lat: e.target.value })}
                        className="w-full mt-1 px-3 py-2 bg-neutral-950 border border-neutral-800 rounded text-xs text-white font-mono focus:border-emerald-500 focus:outline-none"
                        required
                      />
                    </div>
                    <div>
                      <label className="text-[11px] text-neutral-400 font-mono">Longitude (°E)</label>
                      <input
                        type="number"
                        step="0.0001"
                        value={reportForm.lng}
                        onChange={(e) => setReportForm({ ...reportForm, lng: e.target.value })}
                        className="w-full mt-1 px-3 py-2 bg-neutral-950 border border-neutral-800 rounded text-xs text-white font-mono focus:border-emerald-500 focus:outline-none"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] text-neutral-400 font-mono">Detailed Situation Description</label>
                    <textarea
                      rows={3}
                      value={reportForm.description}
                      onChange={(e) => setReportForm({ ...reportForm, description: e.target.value })}
                      className="w-full mt-1 px-3 py-2 bg-neutral-950 border border-neutral-800 rounded text-xs text-white focus:border-emerald-500 focus:outline-none"
                      placeholder="Describe water depth, number of stranded individuals, access constraints..."
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[11px] text-neutral-400 font-mono">Reporter Name / Role</label>
                      <input
                        type="text"
                        value={reportForm.reporter_name}
                        onChange={(e) => setReportForm({ ...reportForm, reporter_name: e.target.value })}
                        className="w-full mt-1 px-3 py-2 bg-neutral-950 border border-neutral-800 rounded text-xs text-white focus:border-emerald-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] text-neutral-400 font-mono">Contact Phone</label>
                      <input
                        type="text"
                        value={reportForm.contact}
                        onChange={(e) => setReportForm({ ...reportForm, contact: e.target.value })}
                        className="w-full mt-1 px-3 py-2 bg-neutral-950 border border-neutral-800 rounded text-xs text-white font-mono focus:border-emerald-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isIngesting}
                    className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white rounded text-xs font-bold font-mono transition-colors uppercase tracking-wider flex items-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    {isIngesting ? 'Submitting...' : 'Check-in Incident Report to SQL'}
                  </button>
                </form>

                {reportResult && (
                  <div className="p-4 rounded-lg bg-emerald-950/30 border border-emerald-600/50 text-emerald-200 text-xs font-mono">
                    <p className="font-bold flex items-center gap-2 text-sm mb-1 text-emerald-400">
                      <CheckCircle2 className="w-4 h-4" />
                      Report #{reportResult.id} Checked In Successfully!
                    </p>
                    <p className="text-neutral-300">{reportResult.message}</p>
                    <p className="text-neutral-400 text-[11px] mt-1">Assigned Cluster ID: {reportResult.cluster_id}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* SUBTAB 3: TABLE SCHEMA BROWSER */}
        {activeSubTab === 'tables' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {tables.map((tbl) => (
                <div key={tbl.name} className="border border-neutral-800 rounded-lg bg-neutral-900/60 p-5 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-sm font-mono font-bold text-emerald-400 flex items-center gap-2">
                        <Table className="w-4 h-4 text-emerald-400" />
                        {tbl.name}
                      </h4>
                      <span className="text-xs font-mono px-2 py-0.5 rounded bg-neutral-800 text-neutral-200 font-bold">
                        {tbl.rowCount} rows
                      </span>
                    </div>
                    <div className="space-y-1 mt-3">
                      {tbl.columns.map((col, idx) => (
                        <div key={idx} className="flex items-center justify-between text-[11px] font-mono py-0.5 border-b border-neutral-800/40">
                          <span className="text-neutral-300">
                            {col.name} {col.isPrimaryKey && <span className="text-amber-400 font-bold">[PK]</span>}
                          </span>
                          <span className="text-neutral-500">{col.type}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={() => handleSelectTable(tbl.name)}
                    className="w-full py-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 rounded text-xs font-bold font-mono transition-colors flex items-center justify-center gap-1.5"
                  >
                    <Play className="w-3 h-3 fill-current" />
                    Query Table Data
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
