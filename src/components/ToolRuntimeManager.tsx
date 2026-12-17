import React, { useState, useEffect } from 'react';
import { 
  Cpu, 
  Terminal, 
  Play, 
  RotateCw, 
  Zap, 
  Activity, 
  HardDrive, 
  Layers, 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  ShieldCheck, 
  Key, 
  ExternalLink,
  Code2,
  Sliders,
  Filter,
  RefreshCw,
  Copy,
  Download,
  Flame
} from 'lucide-react';
import { toolRuntimeService, ToolRuntimeDefinition, ExecutionLog } from '../services/toolRuntime';
import { AppConfig } from '../services/config';

interface ToolRuntimeManagerProps {
  onNavigateToTab?: (tabId: string) => void;
}

export const ToolRuntimeManager: React.FC<ToolRuntimeManagerProps> = ({ onNavigateToTab }) => {
  const [runtimes, setRuntimes] = useState<ToolRuntimeDefinition[]>([]);
  const [selectedToolId, setSelectedToolId] = useState<string>('sar_radar');
  const [activeCategory, setActiveCategory] = useState<string>('ALL');
  const [isExecuting, setIsExecuting] = useState<boolean>(false);
  const [isBenchmarkingAll, setIsBenchmarkingAll] = useState<boolean>(false);
  const [customParamsJson, setCustomParamsJson] = useState<string>('');
  const [executionOutput, setExecutionOutput] = useState<any>(null);
  const [copiedStatus, setCopiedStatus] = useState<boolean>(false);

  // Load initial runtimes
  useEffect(() => {
    const list = toolRuntimeService.getAllRuntimes();
    setRuntimes(list);
    const initialTool = toolRuntimeService.getRuntime('sar_radar');
    if (initialTool) {
      setCustomParamsJson(JSON.stringify(initialTool.defaultParameters, null, 2));
    }
  }, []);

  const selectedTool = runtimes.find((r) => r.id === selectedToolId) || runtimes[0];

  // When selected tool changes, sync parameters
  const handleSelectTool = (toolId: string) => {
    setSelectedToolId(toolId);
    const tool = toolRuntimeService.getRuntime(toolId);
    if (tool) {
      setCustomParamsJson(JSON.stringify(tool.defaultParameters, null, 2));
      setExecutionOutput(tool.lastResult || null);
    }
  };

  // Run single tool sandbox
  const handleRunTool = async () => {
    if (!selectedTool) return;
    setIsExecuting(true);
    try {
      let parsedParams = {};
      try {
        parsedParams = JSON.parse(customParamsJson);
      } catch (e) {
        console.warn('Invalid JSON in test parameters, using defaults');
      }

      const res = await toolRuntimeService.executeTool(selectedTool.id, parsedParams);
      setExecutionOutput(res.result);
      // Refresh runtimes list
      setRuntimes(toolRuntimeService.getAllRuntimes());
    } catch (err) {
      console.error('Execution failed:', err);
    } finally {
      setIsExecuting(false);
    }
  };

  // Run 10x Benchmark across all tools
  const handleBenchmarkAll = async () => {
    setIsBenchmarkingAll(true);
    try {
      await toolRuntimeService.runAllBenchmarks();
      setRuntimes(toolRuntimeService.getAllRuntimes());
      const current = toolRuntimeService.getRuntime(selectedToolId);
      if (current) {
        setExecutionOutput(current.lastResult || null);
      }
    } catch (err) {
      console.error('Benchmark suite error:', err);
    } finally {
      setIsBenchmarkingAll(false);
    }
  };

  // Restart tool sandbox
  const handleRestartTool = async (toolId: string) => {
    await toolRuntimeService.restartRuntime(toolId);
    setRuntimes(toolRuntimeService.getAllRuntimes());
  };

  // Copy output JSON
  const handleCopyOutput = () => {
    if (!executionOutput) return;
    navigator.clipboard.writeText(JSON.stringify(executionOutput, null, 2));
    setCopiedStatus(true);
    setTimeout(() => setCopiedStatus(false), 2000);
  };

  // Download logs as file
  const handleDownloadLogs = () => {
    if (!selectedTool) return;
    const blob = new Blob([JSON.stringify(selectedTool.logs, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selectedTool.id}-runtime-logs.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Filtered list
  const filteredRuntimes = runtimes.filter((r) => {
    if (activeCategory === 'ALL') return true;
    return r.category === activeCategory;
  });

  // Global KPIs
  const totalMemory = runtimes.reduce((acc, r) => acc + r.telemetry.currentMemoryMB, 0);
  const avgLatency = runtimes.length > 0 
    ? (runtimes.reduce((acc, r) => acc + r.telemetry.averageLatencyMs, 0) / runtimes.length).toFixed(1)
    : '0.0';
  const totalExecutions = runtimes.reduce((acc, r) => acc + r.telemetry.executionCount, 0);

  return (
    <div className="flex-1 bg-[#09090b] text-neutral-100 flex flex-col overflow-hidden">
      {/* Header KPI Strip */}
      <div className="border-b border-neutral-800 bg-[#0d0d12] px-6 py-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="p-1.5 rounded-lg bg-blue-500/10 border border-blue-500/30 text-blue-400">
                <Cpu className="w-5 h-5" />
              </div>
              <h1 className="text-lg font-bold text-white tracking-wide">
                Tool Runtime Environments & Sandboxes
              </h1>
              <span className="px-2 py-0.5 text-[11px] font-mono font-semibold rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                10 RUNTIMES ONLINE
              </span>
            </div>
            <p className="text-xs text-neutral-400 mt-1">
              Isolated WebWorker & WASM execution sandboxes, real-time performance telemetry, and test benches for all DRISHTI core algorithms.
            </p>
          </div>

          {/* Quick Global Action Buttons */}
          <div className="flex items-center gap-2.5">
            <button
              onClick={handleBenchmarkAll}
              disabled={isBenchmarkingAll}
              className="flex items-center gap-2 px-3.5 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-lg text-xs font-semibold shadow-lg shadow-blue-900/30 transition disabled:opacity-50"
            >
              {isBenchmarkingAll ? (
                <RotateCw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Flame className="w-3.5 h-3.5 text-amber-300" />
              )}
              <span>Benchmark All 10 Tools</span>
            </button>

            <button
              onClick={() => {
                runtimes.forEach((r) => toolRuntimeService.restartRuntime(r.id));
                setRuntimes(toolRuntimeService.getAllRuntimes());
              }}
              className="flex items-center gap-1.5 px-3 py-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded-lg text-xs font-medium border border-neutral-700 transition"
              title="Reset all sandboxes"
            >
              <RotateCw className="w-3.5 h-3.5" />
              <span>Reset All</span>
            </button>
          </div>
        </div>

        {/* System Resource Telemetry Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3 mt-4">
          <div className="bg-[#121218] border border-neutral-800 rounded-lg p-3">
            <div className="flex items-center justify-between text-neutral-400 text-[11px]">
              <span>Active Environments</span>
              <Activity className="w-3.5 h-3.5 text-blue-400" />
            </div>
            <p className="text-lg font-bold text-white font-mono mt-0.5">
              10 <span className="text-xs text-emerald-400 font-normal">/ 10 Ready</span>
            </p>
          </div>

          <div className="bg-[#121218] border border-neutral-800 rounded-lg p-3">
            <div className="flex items-center justify-between text-neutral-400 text-[11px]">
              <span>Mean Latency</span>
              <Clock className="w-3.5 h-3.5 text-cyan-400" />
            </div>
            <p className="text-lg font-bold text-cyan-300 font-mono mt-0.5">
              {avgLatency} <span className="text-xs text-neutral-400 font-normal">ms</span>
            </p>
          </div>

          <div className="bg-[#121218] border border-neutral-800 rounded-lg p-3">
            <div className="flex items-center justify-between text-neutral-400 text-[11px]">
              <span>Memory Footprint</span>
              <HardDrive className="w-3.5 h-3.5 text-indigo-400" />
            </div>
            <p className="text-lg font-bold text-indigo-300 font-mono mt-0.5">
              {totalMemory.toFixed(1)} <span className="text-xs text-neutral-400 font-normal">MB</span>
            </p>
          </div>

          <div className="bg-[#121218] border border-neutral-800 rounded-lg p-3">
            <div className="flex items-center justify-between text-neutral-400 text-[11px]">
              <span>Total Cycles Executed</span>
              <Zap className="w-3.5 h-3.5 text-amber-400" />
            </div>
            <p className="text-lg font-bold text-amber-300 font-mono mt-0.5">
              {totalExecutions.toLocaleString()}
            </p>
          </div>

          <div className="bg-[#121218] border border-neutral-800 rounded-lg p-3">
            <div className="flex items-center justify-between text-neutral-400 text-[11px]">
              <span>Security Isolation</span>
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            </div>
            <p className="text-sm font-bold text-emerald-400 font-mono mt-1">
              V8 / WASM VFS
            </p>
          </div>

          <div className="bg-[#121218] border border-neutral-800 rounded-lg p-3">
            <div className="flex items-center justify-between text-neutral-400 text-[11px]">
              <span>API Gateway Sentinel</span>
              <Key className="w-3.5 h-3.5 text-purple-400" />
            </div>
            <p className="text-sm font-bold text-purple-300 font-mono mt-1">
              SECURED (.env)
            </p>
          </div>
        </div>
      </div>

      {/* Main Workspace Layout: 2 Columns */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Left Column: Tool Runtime Navigator */}
        <div className="w-full lg:w-96 border-r border-neutral-800 flex flex-col bg-[#0b0b0f]">
          {/* Category Filter Pills */}
          <div className="p-3 border-b border-neutral-800 overflow-x-auto flex gap-1.5 text-[11px] font-medium">
            {['ALL', 'REMOTE_SENSING', 'OPTIMIZATION', 'MACHINE_LEARNING', 'SIMULATION', 'DATABASE', 'BROADCAST'].map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-2.5 py-1 rounded whitespace-nowrap transition ${
                  activeCategory === cat
                    ? 'bg-blue-600/20 text-blue-400 border border-blue-500/40 font-bold'
                    : 'text-neutral-400 hover:text-neutral-200 hover:bg-neutral-800/60'
                }`}
              >
                {cat.replace('_', ' ')}
              </button>
            ))}
          </div>

          {/* List of Tool Runtimes */}
          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {filteredRuntimes.map((tool) => {
              const isSelected = selectedTool?.id === tool.id;
              return (
                <div
                  key={tool.id}
                  onClick={() => handleSelectTool(tool.id)}
                  className={`p-3 rounded-lg border cursor-pointer transition ${
                    isSelected
                      ? 'bg-blue-950/20 border-blue-500/50 shadow-md shadow-blue-950/40'
                      : 'bg-[#101015] border-neutral-800/80 hover:border-neutral-700 hover:bg-[#15151c]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-neutral-800 text-neutral-400 border border-neutral-700/60 mr-1.5">
                        {tool.version}
                      </span>
                      <span className="text-xs font-bold text-white">
                        {tool.name}
                      </span>
                    </div>

                    <span className={`px-2 py-0.5 text-[10px] font-mono font-semibold rounded shrink-0 ${
                      tool.state === 'READY' || tool.state === 'CONVERGED'
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                        : tool.state === 'RUNNING'
                        ? 'bg-blue-500/10 text-blue-400 border border-blue-500/30 animate-pulse'
                        : 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                    }`}>
                      {tool.state}
                    </span>
                  </div>

                  <p className="text-[11px] text-neutral-400 mt-1 line-clamp-2">
                    {tool.description}
                  </p>

                  <div className="flex items-center justify-between text-[10px] font-mono text-neutral-400 mt-2.5 pt-2 border-t border-neutral-800/60">
                    <span className="text-blue-400/90">{tool.isolationMode}</span>
                    <span className="text-neutral-300">
                      ⚡ {tool.telemetry.lastExecutionTimeMs} ms • 💾 {tool.telemetry.currentMemoryMB} MB
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Interactive Sandbox Console & Test Bench */}
        {selectedTool && (
          <div className="flex-1 flex flex-col overflow-y-auto bg-[#0a0a0e] p-5 space-y-4">
            {/* Top Tool Banner */}
            <div className="bg-[#121218] border border-neutral-800 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-bold text-white">
                    {selectedTool.name}
                  </h2>
                  <span className="px-2 py-0.5 text-[10px] font-mono font-semibold rounded bg-blue-500/10 text-blue-400 border border-blue-500/30">
                    {selectedTool.isolationMode}
                  </span>
                  <span className="px-2 py-0.5 text-[10px] font-mono font-semibold rounded bg-neutral-800 text-neutral-300 border border-neutral-700">
                    {selectedTool.version}
                  </span>
                </div>
                <p className="text-xs text-neutral-400 mt-1">
                  <strong className="text-neutral-300">Engine:</strong> {selectedTool.engine}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={handleRunTool}
                  disabled={isExecuting}
                  className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-semibold shadow-md shadow-blue-900/30 transition disabled:opacity-50"
                >
                  {isExecuting ? <RotateCw className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                  <span>Run Sandbox Cycle</span>
                </button>

                <button
                  onClick={() => handleRestartTool(selectedTool.id)}
                  className="flex items-center gap-1.5 px-3 py-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded-lg text-xs font-medium border border-neutral-700 transition"
                  title="Soft-reset sandbox"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Soft Reset</span>
                </button>

                {onNavigateToTab && selectedTool.targetTabId && (
                  <button
                    onClick={() => onNavigateToTab(selectedTool.targetTabId)}
                    className="flex items-center gap-1.5 px-3 py-2 bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 rounded-lg text-xs font-semibold transition"
                    title="Open Full GUI for this tool"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Open GUI</span>
                  </button>
                )}
              </div>
            </div>

            {/* Grid of Parameter Bench & Live Terminal */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
              {/* Parameter Editor Bench */}
              <div className="bg-[#121218] border border-neutral-800 rounded-xl p-4 flex flex-col">
                <div className="flex items-center justify-between mb-2.5">
                  <div className="flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-blue-400" />
                    <h3 className="text-xs font-bold text-neutral-200">
                      Sandbox Input Parameters (JSON)
                    </h3>
                  </div>
                  <button
                    onClick={() => setCustomParamsJson(JSON.stringify(selectedTool.defaultParameters, null, 2))}
                    className="text-[11px] text-blue-400 hover:underline"
                  >
                    Reset Defaults
                  </button>
                </div>

                <div className="flex-1 min-h-[180px]">
                  <textarea
                    value={customParamsJson}
                    onChange={(e) => setCustomParamsJson(e.target.value)}
                    className="w-full h-full min-h-[180px] bg-[#09090d] border border-neutral-800 rounded-lg p-3 font-mono text-xs text-neutral-200 focus:outline-none focus:border-blue-500 transition resize-none"
                    spellCheck={false}
                  />
                </div>

                {/* Required Environment Keys Indicator */}
                {selectedTool.requiredEnvKeys.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-neutral-800/80">
                    <p className="text-[10px] font-mono uppercase tracking-wider text-neutral-500 mb-1.5">
                      Required Environment Keys
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedTool.requiredEnvKeys.map((key) => (
                        <span
                          key={key}
                          className="px-2 py-0.5 rounded text-[10px] font-mono bg-purple-950/30 border border-purple-800/40 text-purple-300 flex items-center gap-1"
                        >
                          <Key className="w-2.5 h-2.5" />
                          {key}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Execution Profile Telemetry */}
              <div className="bg-[#121218] border border-neutral-800 rounded-xl p-4 flex flex-col">
                <div className="flex items-center justify-between mb-2.5">
                  <div className="flex items-center gap-2">
                    <Activity className="w-4 h-4 text-emerald-400" />
                    <h3 className="text-xs font-bold text-neutral-200">
                      Real-time Execution Telemetry
                    </h3>
                  </div>
                  <span className="text-[11px] font-mono text-neutral-400">
                    Last Run: {selectedTool.telemetry.lastRunTimestamp}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  <div className="bg-[#0b0b0f] p-2.5 rounded-lg border border-neutral-800/80">
                    <span className="text-[10px] text-neutral-500">Last Latency</span>
                    <p className="text-base font-bold text-cyan-400 font-mono">
                      {selectedTool.telemetry.lastExecutionTimeMs} <span className="text-[10px] text-neutral-400 font-normal">ms</span>
                    </p>
                  </div>

                  <div className="bg-[#0b0b0f] p-2.5 rounded-lg border border-neutral-800/80">
                    <span className="text-[10px] text-neutral-500">Avg Latency (EMA)</span>
                    <p className="text-base font-bold text-blue-400 font-mono">
                      {selectedTool.telemetry.averageLatencyMs} <span className="text-[10px] text-neutral-400 font-normal">ms</span>
                    </p>
                  </div>

                  <div className="bg-[#0b0b0f] p-2.5 rounded-lg border border-neutral-800/80">
                    <span className="text-[10px] text-neutral-500">Peak Memory</span>
                    <p className="text-base font-bold text-indigo-400 font-mono">
                      {selectedTool.telemetry.peakMemoryMB} <span className="text-[10px] text-neutral-400 font-normal">MB</span>
                    </p>
                  </div>

                  <div className="bg-[#0b0b0f] p-2.5 rounded-lg border border-neutral-800/80">
                    <span className="text-[10px] text-neutral-500">Heap Allocated</span>
                    <p className="text-base font-bold text-neutral-200 font-mono">
                      {selectedTool.telemetry.currentMemoryMB} <span className="text-[10px] text-neutral-400 font-normal">MB</span>
                    </p>
                  </div>

                  <div className="bg-[#0b0b0f] p-2.5 rounded-lg border border-neutral-800/80">
                    <span className="text-[10px] text-neutral-500">Worker Threads</span>
                    <p className="text-base font-bold text-emerald-400 font-mono">
                      {selectedTool.telemetry.workerThreads} <span className="text-[10px] text-neutral-400 font-normal">Threads</span>
                    </p>
                  </div>

                  <div className="bg-[#0b0b0f] p-2.5 rounded-lg border border-neutral-800/80">
                    <span className="text-[10px] text-neutral-500">Total Invocations</span>
                    <p className="text-base font-bold text-amber-400 font-mono">
                      {selectedTool.telemetry.executionCount}
                    </p>
                  </div>
                </div>

                <div className="mt-3 p-3 bg-blue-950/20 border border-blue-900/40 rounded-lg text-[11px] text-neutral-300">
                  <p>
                    <strong className="text-blue-300 font-semibold">Deterministic Isolation:</strong> All memory allocations for this tool run within dedicated sandbox limits with automatic garbage collection upon cycle convergence.
                  </p>
                </div>
              </div>
            </div>

            {/* Bottom Row: Live Terminal Logs & Output Inspector */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
              {/* Step-by-Step Live Execution Terminal */}
              <div className="bg-[#09090d] border border-neutral-800 rounded-xl p-4 flex flex-col font-mono">
                <div className="flex items-center justify-between mb-2.5 pb-2 border-b border-neutral-800">
                  <div className="flex items-center gap-2 text-neutral-300 text-xs font-bold">
                    <Terminal className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Live Step-by-Step Execution Console</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleDownloadLogs}
                      className="text-[11px] text-neutral-400 hover:text-neutral-200 flex items-center gap-1"
                      title="Download logs"
                    >
                      <Download className="w-3 h-3" />
                      <span>Export</span>
                    </button>
                  </div>
                </div>

                <div className="flex-1 h-56 overflow-y-auto space-y-1.5 text-[11px] text-neutral-300 pr-1">
                  {selectedTool.logs.map((log) => {
                    let badgeColor = 'text-blue-400';
                    if (log.level === 'SUCCESS') badgeColor = 'text-emerald-400';
                    if (log.level === 'WARN') badgeColor = 'text-amber-400';
                    if (log.level === 'ERROR') badgeColor = 'text-red-400';
                    if (log.level === 'DEBUG') badgeColor = 'text-purple-400';

                    return (
                      <div key={log.id} className="flex items-start gap-2 leading-relaxed">
                        <span className="text-neutral-500 shrink-0 select-none">[{log.timestamp}]</span>
                        <span className={`font-bold shrink-0 ${badgeColor}`}>[{log.phase}]</span>
                        <span className="text-neutral-300 break-words">{log.message}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Formatted Output Inspector */}
              <div className="bg-[#09090d] border border-neutral-800 rounded-xl p-4 flex flex-col font-mono">
                <div className="flex items-center justify-between mb-2.5 pb-2 border-b border-neutral-800">
                  <div className="flex items-center gap-2 text-neutral-300 text-xs font-bold">
                    <Code2 className="w-3.5 h-3.5 text-blue-400" />
                    <span>Computed Result Artifact</span>
                  </div>
                  {executionOutput && (
                    <button
                      onClick={handleCopyOutput}
                      className="text-[11px] text-blue-400 hover:text-blue-300 flex items-center gap-1"
                    >
                      <Copy className="w-3 h-3" />
                      <span>{copiedStatus ? 'Copied!' : 'Copy JSON'}</span>
                    </button>
                  )}
                </div>

                <div className="flex-1 h-56 overflow-y-auto bg-[#050508] p-3 rounded-lg border border-neutral-800/80">
                  {executionOutput ? (
                    <pre className="text-[11px] text-emerald-300 whitespace-pre-wrap break-all leading-relaxed">
                      {JSON.stringify(executionOutput, null, 2)}
                    </pre>
                  ) : (
                    <div className="h-full flex items-center justify-center text-neutral-500 text-xs">
                      Press "Run Sandbox Cycle" to compute output artifact
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
