"use client";

import React, { useEffect, useState } from "react";
import DashboardShell from "@/components/DashboardShell";
import { 
  Workflow, 
  WorkflowNode, 
  Execution,
  runMockWorkflowSimulation
} from "@/lib/mockData";
import { 
  PlayCircle, 
  Power, 
  Clock, 
  Settings, 
  Activity, 
  ExternalLink,
  ChevronRight,
  Terminal,
  Zap,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Info,
  ShieldCheck,
  AlertTriangle,
  Play
} from "lucide-react";

export default function WorkflowsPage() {
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [selectedWf, setSelectedWf] = useState<Workflow | null>(null);
  const [activeTab, setActiveTab] = useState<"details" | "trigger" | "nodes">("nodes");
  
  const [runningExecution, setRunningExecution] = useState<Execution | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);
  const [customPayload, setCustomPayload] = useState<string>("{\n  \"senderIp\": \"185.120.44.91\",\n  \"suspicious\": true,\n  \"forceFailure\": false\n}");

  useEffect(() => {
    const stored = localStorage.getItem("soc_workflows");
    if (stored) {
      setWorkflows(JSON.parse(stored));
    }
  }, []);

  const saveWorkflows = (updated: Workflow[]) => {
    setWorkflows(updated);
    localStorage.setItem("soc_workflows", JSON.stringify(updated));
  };

  const toggleWorkflowStatus = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = workflows.map(wf => {
      if (wf.id === id) {
        return { ...wf, active: !wf.active };
      }
      return wf;
    });
    saveWorkflows(updated);
  };

  const handleSelectWorkflow = (wf: Workflow) => {
    setSelectedWf(wf);
    if (wf.id === "wf-phishing-investigation") {
      setCustomPayload(JSON.stringify({
        reportedBy: "employee@company.com",
        senderIp: "185.220.101.99",
        suspicious: true,
        forceFailure: false
      }, null, 2));
    } else if (wf.id === "wf-ransomware-containment") {
      setCustomPayload(JSON.stringify({
        hostname: "DESKTOP-PROD-24",
        ipAddress: "192.168.12.82",
        suspicious: true,
        forceFailure: false
      }, null, 2));
    } else {
      setCustomPayload(JSON.stringify({
        targetUser: "admin_root",
        sourceIp: "94.22.181.10",
        suspicious: true,
        forceFailure: false
      }, null, 2));
    }
    setRunningExecution(null);
    setIsSimulating(false);
    setActiveTab("nodes");
  };

  const handleTriggerWorkflow = () => {
    if (!selectedWf) return;

    let payload = {};
    try {
      payload = JSON.parse(customPayload);
    } catch (err) {
      alert("Invalid JSON payload.");
      return;
    }

    setIsSimulating(true);
    setRunningExecution(null);

    runMockWorkflowSimulation(
      selectedWf,
      payload,
      (currentExec) => {
        setRunningExecution(currentExec);
      },
      (finalExec) => {
        setRunningExecution(finalExec);
        setIsSimulating(false);

        const storedExecs = localStorage.getItem("soc_executions") || "[]";
        const executions: Execution[] = JSON.parse(storedExecs);
        localStorage.setItem("soc_executions", JSON.stringify([finalExec, ...executions]));
        
        const updatedWfs = workflows.map(w => {
          if (w.id === selectedWf.id) {
            return { ...w, lastRun: finalExec.startedAt };
          }
          return w;
        });
        saveWorkflows(updatedWfs);
      }
    );
  };

  const getNodeIcon = (type: string) => {
    switch (type) {
      case "Webhook":
      case "ElasticsearchTrigger":
        return <PlayCircle className="w-5 h-5 text-emerald-500" />;
      case "ThreatIntel":
      case "MaxMind":
        return <ShieldCheck className="w-5 h-5 text-indigo-500" />;
      case "Decision":
        return <AlertTriangle className="w-5 h-5 text-amber-500" />;
      case "Slack":
      case "SlackInteractive":
      case "SlackEmail":
        return <Info className="w-5 h-5 text-blue-500" />;
      default:
        return <Settings className="w-5 h-5 text-slate-400" />;
    }
  };

  return (
    <DashboardShell>
      <div className="space-y-6">
        
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          
          {/* WORKFLOWS GRID LIST */}
          <div className="xl:col-span-2 space-y-4">
            <h3 className="text-xs font-bold tracking-wider uppercase text-slate-400 mb-2">
              Automated Operations Directory
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {workflows.map((wf) => {
                const isSelected = selectedWf?.id === wf.id;
                return (
                  <div 
                    key={wf.id}
                    onClick={() => handleSelectWorkflow(wf)}
                    className={`soc-card p-5 cursor-pointer border ${
                      isSelected 
                        ? "border-blue-500 bg-blue-600/5 shadow-md" 
                        : "border-[#1e293b]"
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="text-sm font-bold text-white tracking-wide">{wf.name}</h4>
                        <p className="text-xs text-slate-400 mt-1.5 leading-relaxed line-clamp-2">{wf.description}</p>
                      </div>
                      
                      <button 
                        onClick={(e) => toggleWorkflowStatus(wf.id, e)}
                        className={`p-1.5 rounded border transition-all ${
                          wf.active 
                            ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20" 
                            : "bg-[#0b0f19] border-slate-700 text-slate-500 hover:bg-slate-800"
                        }`}
                      >
                        <Power className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center gap-4 mt-6 pt-4 border-t border-slate-800/40 text-[11px] code-font text-slate-400">
                      <div className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-slate-500" />
                        <span>Last Run: {wf.lastRun ? new Date(wf.lastRun).toLocaleTimeString() : "Never"}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Activity className="w-3 h-3 text-slate-500" />
                        <span>Success Rate: <strong className="text-emerald-400">{wf.successRate}%</strong></span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* SIDE PANEL DETAIL / ORCHESTRATION ENGINE */}
          <div className="soc-card p-6 border-[#1e293b] bg-[#0f1524]/75 flex flex-col min-h-[500px]">
            {selectedWf ? (
              <div className="flex-1 flex flex-col">
                {/* Header */}
                <div className="pb-4 border-b border-[#1e293b]">
                  <h4 className="text-sm font-bold text-white tracking-wide">
                    {selectedWf.name}
                  </h4>
                  <div className="flex items-center gap-2 text-[10px] code-font text-slate-500 mt-2">
                    <span className="px-2 py-0.5 bg-[#0b0f19] border border-slate-800 rounded text-slate-400">
                      ID: {selectedWf.id}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className={`status-indicator ${selectedWf.active ? "status-active" : "status-inactive"}`}></span>
                      {selectedWf.active ? "Active" : "Inactive"}
                    </span>
                  </div>
                </div>

                {/* Tabs */}
                <div className="flex border-b border-slate-800 mt-4">
                  <button 
                    onClick={() => setActiveTab("nodes")}
                    className={`flex-1 pb-2.5 text-xs font-semibold tracking-wider uppercase code-font border-b-2 transition-all ${
                      activeTab === "nodes" ? "border-blue-500 text-blue-400" : "border-transparent text-slate-500 hover:text-slate-300"
                    }`}
                  >
                    Nodes ({selectedWf.nodes.length})
                  </button>
                  <button 
                    onClick={() => setActiveTab("trigger")}
                    className={`flex-1 pb-2.5 text-xs font-semibold tracking-wider uppercase code-font border-b-2 transition-all ${
                      activeTab === "trigger" ? "border-blue-500 text-blue-400" : "border-transparent text-slate-500 hover:text-slate-300"
                    }`}
                  >
                    Trigger Config
                  </button>
                </div>

                {/* Tab Contents */}
                <div className="flex-1 py-4 overflow-y-auto min-h-[300px]">
                  {activeTab === "nodes" && (
                    <div className="space-y-4">
                      <p className="text-[11px] text-slate-500 leading-relaxed italic mb-2">
                        Playbook node sequencing logic:
                      </p>

                      <div className="space-y-3">
                        {selectedWf.nodes.map((node, index) => {
                          let status = node.status;
                          if (runningExecution) {
                            const isCurrent = runningExecution.currentNodeId === node.id;
                            const logIndex = runningExecution.logs.findIndex(l => l.nodeId === node.id);
                            
                            if (isCurrent) {
                              status = "running";
                            } else if (logIndex !== -1) {
                              const hasError = runningExecution.logs.some(l => l.nodeId === node.id && l.type === "error");
                              status = hasError ? "failed" : "success";
                            } else {
                              status = "pending";
                            }
                          }

                          return (
                            <div key={node.id} className="relative">
                              <div className={`flex items-center gap-3 p-3 bg-[#131b2e]/30 border rounded transition-all ${
                                status === "running" 
                                  ? "border-amber-500/50 bg-amber-500/5" 
                                  : status === "success" 
                                    ? "border-emerald-500/20 bg-emerald-500/5" 
                                    : status === "failed"
                                      ? "border-red-500/20 bg-red-500/5"
                                      : "border-slate-800/80 opacity-60"
                              }`}>
                                <div className="p-2 rounded bg-[#0b0f19] border border-slate-800">
                                  {getNodeIcon(node.type)}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center justify-between">
                                    <span className="text-xs font-bold text-slate-200 truncate">{node.name}</span>
                                    <span className="text-[9px] code-font text-slate-500 bg-[#0b0f19] px-1.5 py-0.5 rounded uppercase border border-slate-800/80 shrink-0">
                                      {node.type}
                                    </span>
                                  </div>
                                  <p className="text-[10px] text-slate-400 truncate mt-0.5">{node.description}</p>
                                </div>
                                
                                <div className="ml-2">
                                  <span className={`status-indicator ${
                                    status === "running" 
                                      ? "status-warning" 
                                      : status === "success" 
                                        ? "status-active" 
                                        : status === "failed"
                                          ? "status-critical"
                                          : "status-inactive"
                                  }`}></span>
                                </div>
                              </div>
                              
                              {index < selectedWf.nodes.length - 1 && (
                                <div className="w-0.5 h-4 bg-slate-800 mx-auto my-0.5 opacity-50"></div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {activeTab === "trigger" && (
                    <div className="space-y-4">
                      {selectedWf.triggerType === "webhook" && (
                        <div className="p-3 bg-[#0b0f19] border border-[#1e293b] rounded">
                          <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1 code-font">
                            Webhook Target Endpoint
                          </label>
                          <div className="flex items-center justify-between gap-2 bg-[#0c101b] border border-slate-850 rounded px-2.5 py-1.5 mt-1">
                            <span className="text-xs text-slate-300 font-mono select-all truncate">
                              {selectedWf.triggerEndpoint}
                            </span>
                            <ExternalLink className="w-3.5 h-3.5 text-slate-500 shrink-0 cursor-pointer hover:text-white" />
                          </div>
                        </div>
                      )}

                      <div>
                        <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 code-font">
                          Trigger Payload (JSON)
                        </label>
                        <textarea
                          rows={6}
                          value={customPayload}
                          onChange={(e) => setCustomPayload(e.target.value)}
                          className="w-full bg-[#0b0f19] border border-[#1e293b] rounded p-2.5 text-xs text-white code-font focus:outline-none focus:border-blue-500 leading-relaxed resize-none"
                          disabled={isSimulating}
                        ></textarea>
                      </div>

                      <button
                        onClick={handleTriggerWorkflow}
                        disabled={isSimulating || !selectedWf.active}
                        className="w-full btn-cyber py-2 flex items-center justify-center gap-1.5 bg-blue-600 hover:bg-blue-700"
                      >
                        {isSimulating ? (
                          <>
                            <RefreshCw className="w-4 h-4 animate-spin" />
                            Executing playbooks nodes...
                          </>
                        ) : (
                          <>
                            <Play className="w-3.5 h-3.5 fill-current" />
                            Trigger Playbook Run
                          </>
                        )}
                      </button>

                      {runningExecution && (
                        <div className="border border-[#1e293b] rounded bg-[#0b0f19] p-3 mt-4">
                          <div className="flex items-center justify-between pb-1.5 border-b border-slate-800 mb-2">
                            <span className="text-[10px] font-bold text-slate-300 uppercase tracking-wider code-font">
                              Execution Progress
                            </span>
                            <span className={`text-[9px] font-bold code-font px-1.5 py-0.5 rounded ${
                              runningExecution.status === "success" 
                                ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" 
                                : runningExecution.status === "failed"
                                  ? "bg-red-500/10 text-red-400 border border-red-500/20"
                                  : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                            }`}>
                              {runningExecution.status.toUpperCase()}
                            </span>
                          </div>

                          <div className="space-y-1.5 max-h-40 overflow-y-auto text-[10px] code-font text-slate-400 leading-relaxed">
                            {runningExecution.logs.map((log, lIdx) => (
                              <p key={lIdx}>
                                <span className="text-slate-600">[{new Date(log.timestamp).toLocaleTimeString()}]</span>{" "}
                                <span className={
                                  log.type === "error" 
                                    ? "text-red-400" 
                                    : log.type === "success" 
                                      ? "text-emerald-400" 
                                      : log.type === "warning"
                                        ? "text-amber-400"
                                        : "text-blue-400"
                                }>
                                  {log.nodeName}:
                                </span>{" "}
                                {log.message}
                              </p>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-6 text-slate-500">
                <Terminal className="w-8 h-8 text-slate-600 mb-3" />
                <p className="font-semibold text-xs uppercase tracking-wider">
                  Select a Playbook
                </p>
                <p className="text-[11px] text-slate-600 mt-1 max-w-[200px]">
                  Choose any automation workflow on the left to configure inputs, trigger manually, and view node logs.
                </p>
              </div>
            )}
          </div>

        </div>

      </div>
    </DashboardShell>
  );
}
