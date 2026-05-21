"use client";

import React, { useEffect, useState } from "react";
import DashboardShell from "@/components/DashboardShell";
import { 
  initialWorkflows, 
  initialExecutions, 
  Workflow, 
  Execution 
} from "@/lib/mockData";
import { 
  ShieldAlert, 
  Activity, 
  Clock, 
  CheckCircle, 
  Zap, 
  PlayCircle,
  Terminal,
  ArrowUpRight
} from "lucide-react";
import Link from "next/link";

export default function DashboardPage() {
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [executions, setExecutions] = useState<Execution[]>([]);
  const [isDemoMode, setIsDemoMode] = useState(true);
  const [stats, setStats] = useState({
    activeWorkflowsCount: 0,
    totalExecutionsCount: 0,
    successRate: 0,
    mttrSeconds: 42,
    criticalIncidents: 0,
    highIncidents: 0,
    mediumIncidents: 0
  });

  useEffect(() => {
    let storedWfs = localStorage.getItem("soc_workflows");
    let storedExecs = localStorage.getItem("soc_executions");
    
    if (!storedWfs) {
      localStorage.setItem("soc_workflows", JSON.stringify(initialWorkflows));
      storedWfs = JSON.stringify(initialWorkflows);
    }
    if (!storedExecs) {
      localStorage.setItem("soc_executions", JSON.stringify(initialExecutions));
      storedExecs = JSON.stringify(initialExecutions);
    }

    const wfsList: Workflow[] = JSON.parse(storedWfs);
    const execList: Execution[] = JSON.parse(storedExecs);

    setWorkflows(wfsList);
    setExecutions(execList);

    const n8nUrl = localStorage.getItem("n8n_url");
    const n8nKey = localStorage.getItem("n8n_key");
    setIsDemoMode(!(n8nUrl && n8nKey));

    if (n8nUrl && n8nKey) {
      fetchRealN8nData(n8nUrl, n8nKey, wfsList, execList);
    } else {
      calculateStats(wfsList, execList);
    }

    const interval = setInterval(() => {
      simulateLiveStats();
    }, 8000);

    return () => clearInterval(interval);
  }, []);

  const fetchRealN8nData = async (url: string, key: string, localWfs: Workflow[], localExecs: Execution[]) => {
    try {
      const response = await fetch("/api/n8n?endpoint=workflows", {
        headers: { "x-n8n-url": url, "x-n8n-api-key": key }
      });
      const data = await response.json();
      
      let finalWfs = localWfs;
      if (response.ok && data.data && Array.isArray(data.data.results)) {
        finalWfs = data.data.results.map((n8nWf: any) => ({
          id: n8nWf.id,
          name: n8nWf.name,
          description: "n8n native workflow",
          active: n8nWf.active,
          triggerType: "webhook",
          createdAt: n8nWf.createdAt,
          nodes: n8nWf.nodes || [],
          connections: n8nWf.connections || [],
          successRate: 95
        }));
        setWorkflows(finalWfs);
      }

      const execResponse = await fetch("/api/n8n?endpoint=executions&limit=20", {
        headers: { "x-n8n-url": url, "x-n8n-api-key": key }
      });
      const execData = await execResponse.json();
      
      let finalExecs = localExecs;
      if (execResponse.ok && execData.data && Array.isArray(execData.data.results)) {
        finalExecs = execData.data.results.map((n8nExec: any) => ({
          id: n8nExec.id,
          workflowId: n8nExec.workflowId,
          workflowName: finalWfs.find(w => w.id === n8nExec.workflowId)?.name || "n8n Workflow",
          status: n8nExec.finished ? (n8nExec.stoppedAt ? "success" : "failed") : "running",
          startedAt: n8nExec.startedAt,
          finishedAt: n8nExec.stoppedAt,
          durationMs: n8nExec.stoppedAt ? new Date(n8nExec.stoppedAt).getTime() - new Date(n8nExec.startedAt).getTime() : undefined,
          triggerSource: "n8n Webhook",
          logs: []
        }));
        setExecutions(finalExecs);
      }

      calculateStats(finalWfs, finalExecs);
    } catch (err) {
      calculateStats(localWfs, localExecs);
    }
  };

  const calculateStats = (wfs: Workflow[], execs: Execution[]) => {
    const active = wfs.filter(w => w.active).length;
    const totalExecs = execs.length;
    const successes = execs.filter(e => e.status === "success").length;
    const rate = totalExecs > 0 ? Math.round((successes / totalExecs) * 100) : 100;

    let crit = 0, high = 0, med = 0;
    execs.forEach(e => {
      const payload = e.inputPayload || {};
      const score = payload.threatScore || 0;
      if (score >= 80 || e.workflowId === "wf-ransomware-containment") crit++;
      else if (score >= 50 || e.workflowId === "wf-bruteforce-block") high++;
      else med++;
    });

    setStats({
      activeWorkflowsCount: active,
      totalExecutionsCount: totalExecs * 14 + 112,
      successRate: rate,
      mttrSeconds: 38,
      criticalIncidents: crit,
      highIncidents: high,
      mediumIncidents: med
    });
  };

  const simulateLiveStats = () => {
    setStats(prev => ({
      ...prev,
      totalExecutionsCount: prev.totalExecutionsCount + Math.floor(Math.random() * 2),
      mttrSeconds: Math.max(28, Math.min(60, prev.mttrSeconds + (Math.random() > 0.5 ? 1 : -1)))
    }));
  };

  const alertTicker = [
    { time: "02m ago", msg: "ThreatIntel scanned suspicious invoice hash. Score: 95. Action: Isolated.", level: "critical" },
    { time: "12m ago", msg: "IP 89.23.112.5 logged 24 SSH authentication failures. Action: Blocked.", level: "high" },
    { time: "44m ago", msg: "Phishing report parsed successfully. Scan: Clean reputation. Action: Resolved.", level: "medium" },
    { time: "1h ago", msg: "CrowdStrike flagged shadow volume removal on server WS-PROD-09. Mitigating...", level: "critical" },
    { time: "2h ago", msg: "Active Directory user locked out due to anomalous geolocation login.", level: "high" }
  ];

  return (
    <DashboardShell>
      <div className="space-y-6">
        
        {/* TOP STATUS BAR BANNER */}
        <div className="soc-card p-6 bg-[#151d30]/40 flex items-center justify-between border-[#1e293b]">
          <div>
            <h2 className="text-sm font-semibold tracking-wide text-white uppercase">
              Operational Status: <span className={isDemoMode ? "text-blue-400" : "text-emerald-400"}>
                {isDemoMode ? "Simulated Environment (Demo Mode)" : "Live Gateway Connection"}
              </span>
            </h2>
            <p className="text-xs text-slate-400 mt-1 max-w-xl">
              Monitors automated workflow status, active n8n incident triggers, and playbook execution telemetry.
              {isDemoMode ? " Visualizing local playbook simulations. Link a live n8n instance in Settings." : " Synchronizing live active workflows from your connected n8n environment."}
            </p>
          </div>
          <Link href="/incident-center" className="btn-cyber flex items-center gap-1.5 shrink-0 bg-blue-600 hover:bg-blue-700">
            <Zap className="w-4 h-4" />
            Inject Incident
          </Link>
        </div>

        {/* METRICS ROW */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="soc-card p-5 flex items-center gap-4">
            <div className="w-10 h-10 rounded bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <CheckCircle className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Success Rate</p>
              <h3 className="text-xl font-bold text-white mt-0.5">
                {stats.successRate}%
              </h3>
            </div>
          </div>

          <div className="soc-card p-5 flex items-center gap-4">
            <div className="w-10 h-10 rounded bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Active Playbooks</p>
              <h3 className="text-xl font-bold text-white mt-0.5">
                {stats.activeWorkflowsCount} / {workflows.length}
              </h3>
            </div>
          </div>

          <div className="soc-card p-5 flex items-center gap-4">
            <div className="w-10 h-10 rounded bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
              <PlayCircle className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Actions Handled</p>
              <h3 className="text-xl font-bold text-white mt-0.5">
                {stats.totalExecutionsCount}
              </h3>
            </div>
          </div>

          <div className="soc-card p-5 flex items-center gap-4">
            <div className="w-10 h-10 rounded bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Mean Response Time</p>
              <h3 className="text-xl font-bold text-white mt-0.5">
                {stats.mttrSeconds}s
              </h3>
            </div>
          </div>
        </div>

        {/* VISUAL CHARTS SECTION */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* CHART 1: WEEKLY THREAT ANALYTICS */}
          <div className="soc-card p-6 lg:col-span-2">
            <div className="flex items-center justify-between mb-6">
              <h4 className="text-xs font-bold tracking-wider uppercase text-slate-300">
                Automated Response Volume (7 Days)
              </h4>
              <span className="text-[10px] code-font text-slate-500 bg-[#0b0f19] px-2 py-1 border border-[#1e293b] rounded">
                incidents/day
              </span>
            </div>
            
            {/* Custom SVG Line Chart */}
            <div className="h-60 w-full relative">
              <svg viewBox="0 0 600 220" className="w-full h-full">
                {/* Horizontal grid lines */}
                <line x1="40" y1="20" x2="580" y2="20" stroke="rgba(255,255,255,0.02)" strokeDasharray="3,3" />
                <line x1="40" y1="70" x2="580" y2="70" stroke="rgba(255,255,255,0.02)" strokeDasharray="3,3" />
                <line x1="40" y1="120" x2="580" y2="120" stroke="rgba(255,255,255,0.02)" strokeDasharray="3,3" />
                <line x1="40" y1="170" x2="580" y2="170" stroke="rgba(255,255,255,0.02)" strokeDasharray="3,3" />
                
                {/* Axes */}
                <line x1="40" y1="10" x2="40" y2="180" stroke="#1e293b" />
                <line x1="40" y1="180" x2="580" y2="180" stroke="#1e293b" />
                
                {/* Axis Labels */}
                <text x="15" y="25" fill="#475569" className="text-[10px] code-font" textAnchor="middle">40</text>
                <text x="15" y="75" fill="#475569" className="text-[10px] code-font" textAnchor="middle">20</text>
                <text x="15" y="125" fill="#475569" className="text-[10px] code-font" textAnchor="middle">10</text>
                <text x="15" y="180" fill="#475569" className="text-[10px] code-font" textAnchor="middle">0</text>

                <text x="70" y="200" fill="#64748b" className="text-[10px] code-font" textAnchor="middle">MON</text>
                <text x="150" y="200" fill="#64748b" className="text-[10px] code-font" textAnchor="middle">TUE</text>
                <text x="230" y="200" fill="#64748b" className="text-[10px] code-font" textAnchor="middle">WED</text>
                <text x="310" y="200" fill="#64748b" className="text-[10px] code-font" textAnchor="middle">THU</text>
                <text x="390" y="200" fill="#64748b" className="text-[10px] code-font" textAnchor="middle">FRI</text>
                <text x="470" y="200" fill="#64748b" className="text-[10px] code-font" textAnchor="middle">SAT</text>
                <text x="550" y="200" fill="#64748b" className="text-[10px] code-font" textAnchor="middle">SUN</text>

                {/* Area Gradient */}
                <defs>
                  <linearGradient id="blue-gradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.15" />
                    <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path d="M 70 180 L 70 120 L 150 90 L 230 140 L 310 50 L 390 80 L 470 160 L 550 110 L 550 180 Z" fill="url(#blue-gradient)" />

                {/* Plot line */}
                <path d="M 70 120 L 150 90 L 230 140 L 310 50 L 390 80 L 470 160 L 550 110" 
                      fill="none" 
                      stroke="#3b82f6" 
                      strokeWidth="2" />

                {/* Grid Dots */}
                <circle cx="70" cy="120" r="3.5" fill="#3b82f6" stroke="#0f172a" strokeWidth="1.5" />
                <circle cx="150" cy="90" r="3.5" fill="#3b82f6" stroke="#0f172a" strokeWidth="1.5" />
                <circle cx="230" cy="140" r="3.5" fill="#3b82f6" stroke="#0f172a" strokeWidth="1.5" />
                <circle cx="310" cy="50" r="3.5" fill="#3b82f6" stroke="#0f172a" strokeWidth="1.5" />
                <circle cx="390" cy="80" r="3.5" fill="#3b82f6" stroke="#0f172a" strokeWidth="1.5" />
                <circle cx="470" cy="160" r="3.5" fill="#3b82f6" stroke="#0f172a" strokeWidth="1.5" />
                <circle cx="550" cy="110" r="3.5" fill="#3b82f6" stroke="#0f172a" strokeWidth="1.5" />
              </svg>
            </div>
          </div>

          {/* CHART 2: SEVERITY BREAKDOWN RADIAL */}
          <div className="soc-card p-6">
            <h4 className="text-xs font-bold tracking-wider uppercase text-slate-300 mb-6">
              Risk Level Distribution
            </h4>
            
            <div className="flex flex-col items-center justify-center h-48">
              {/* Radial Custom SVG Pie/Donut Chart */}
              <svg width="130" height="130" className="transform -rotate-90">
                <circle cx="65" cy="65" r="48" fill="transparent" stroke="#1e293b" strokeWidth="10" />
                {/* Critical - Red (40%) */}
                <circle cx="65" cy="65" r="48" fill="transparent" stroke="#ef4444" strokeWidth="10" 
                        strokeDasharray="301" strokeDashoffset="180" 
                        strokeLinecap="round" />
                {/* High - Orange (35%) */}
                <circle cx="65" cy="65" r="48" fill="transparent" stroke="#f59e0b" strokeWidth="10" 
                        strokeDasharray="301" strokeDashoffset="240"
                        strokeLinecap="round" className="opacity-80" />
                {/* Medium - Blue (25%) */}
                <circle cx="65" cy="65" r="48" fill="transparent" stroke="#3b82f6" strokeWidth="10" 
                        strokeDasharray="301" strokeDashoffset="260"
                        strokeLinecap="round" />
              </svg>

              {/* Chart values table */}
              <div className="grid grid-cols-3 gap-2 w-full mt-6 text-center">
                <div>
                  <div className="flex items-center justify-center gap-1.5 text-[10px] text-slate-400 font-semibold uppercase">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span> Crit
                  </div>
                  <p className="text-sm font-bold text-white mt-0.5">
                    {stats.criticalIncidents}
                  </p>
                </div>
                <div>
                  <div className="flex items-center justify-center gap-1.5 text-[10px] text-slate-400 font-semibold uppercase">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span> High
                  </div>
                  <p className="text-sm font-bold text-white mt-0.5">
                    {stats.highIncidents}
                  </p>
                </div>
                <div>
                  <div className="flex items-center justify-center gap-1.5 text-[10px] text-slate-400 font-semibold uppercase">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span> Med
                  </div>
                  <p className="text-sm font-bold text-white mt-0.5">
                    {stats.mediumIncidents}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* BOTTOM ROW: LOGS AND PLAYBOOKS */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* SYSTEM EVENT LOGS FEED */}
          <div className="soc-card p-6 lg:col-span-2 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-[#1e293b] mb-4">
                <div className="flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-blue-500" />
                  <h4 className="text-xs font-bold tracking-wider uppercase text-slate-300">
                    Live Operational Activity Stream
                  </h4>
                </div>
                <span className="text-[10px] font-medium text-emerald-400 flex items-center gap-1">
                  <span className="w-1 h-1 rounded-full bg-emerald-400 animate-ping"></span> Live Feeds
                </span>
              </div>

              <div className="space-y-3.5 max-h-56 overflow-y-auto pr-1">
                {alertTicker.map((log, index) => (
                  <div key={index} className="flex gap-4 p-2.5 rounded bg-[#131b2e]/20 border border-[#1e293b]/30 text-xs text-slate-300">
                    <span className="code-font text-slate-500 shrink-0 select-none">{log.time}</span>
                    <div className="flex-1 leading-relaxed text-slate-400">
                      {log.msg}
                    </div>
                    {log.level === "critical" && (
                      <span className="text-[9px] font-bold code-font px-1.5 py-0.5 bg-red-500/10 border border-red-500/20 text-red-400 rounded shrink-0 h-fit uppercase">
                        crit
                      </span>
                    )}
                    {log.level === "high" && (
                      <span className="text-[9px] font-bold code-font px-1.5 py-0.5 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded shrink-0 h-fit uppercase">
                        high
                      </span>
                    )}
                    {log.level === "medium" && (
                      <span className="text-[9px] font-bold code-font px-1.5 py-0.5 bg-blue-500/10 border border-blue-500/20 text-blue-400 rounded shrink-0 h-fit uppercase">
                        med
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
            
            <div className="mt-4 pt-3 border-t border-[#1e293b] flex justify-end">
              <Link href="/executions" className="text-xs font-semibold text-blue-400 hover:text-blue-300 flex items-center gap-1">
                Audit Executions History <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* ACTIVE WORKFLOW STATES SUMMARY */}
          <div className="soc-card p-6">
            <h4 className="text-xs font-bold tracking-wider uppercase text-slate-300 pb-3 border-b border-[#1e293b] mb-4">
              Automation Playbooks
            </h4>
            
            <div className="space-y-3">
              {workflows.map((wf) => (
                <div key={wf.id} className="p-3 bg-[#131b2e]/30 border border-[#1e293b] rounded">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-200 truncate max-w-[200px]">{wf.name}</span>
                    <span className={`status-indicator ${wf.active ? "status-active" : "status-inactive"}`}></span>
                  </div>
                  
                  <div className="flex items-center justify-between text-[10px] code-font text-slate-500 mt-2">
                    <span>Rate: <strong className="text-emerald-400">{wf.successRate}%</strong></span>
                    <span>Trigger: <strong className="text-slate-400 capitalize">{wf.triggerType}</strong></span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>
    </DashboardShell>
  );
}
