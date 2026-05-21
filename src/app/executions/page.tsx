"use client";

import React, { useEffect, useState } from "react";
import DashboardShell from "@/components/DashboardShell";
import { Execution } from "@/lib/mockData";
import { 
  History, 
  Filter, 
  Trash2, 
  X, 
  Terminal, 
  Database,
  CheckCircle,
  XCircle,
  AlertCircle
} from "lucide-react";

export default function ExecutionsPage() {
  const [executions, setExecutions] = useState<Execution[]>([]);
  const [filteredExecs, setFilteredExecs] = useState<Execution[]>([]);
  const [selectedExec, setSelectedExec] = useState<Execution | null>(null);

  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("all-workflows");

  useEffect(() => {
    loadExecutions();
  }, []);

  const loadExecutions = () => {
    const stored = localStorage.getItem("soc_executions");
    if (stored) {
      const parsed = JSON.parse(stored);
      setExecutions(parsed);
      setFilteredExecs(parsed);
    }
  };

  useEffect(() => {
    let result = [...executions];

    if (statusFilter !== "all") {
      result = result.filter(e => e.status === statusFilter);
    }

    if (searchQuery !== "all-workflows") {
      result = result.filter(e => e.workflowId === searchQuery);
    }

    setFilteredExecs(result);
  }, [statusFilter, searchQuery, executions]);

  const handleClearHistory = () => {
    if (window.confirm("Are you sure you want to clear all execution log history?")) {
      localStorage.setItem("soc_executions", "[]");
      setExecutions([]);
      setFilteredExecs([]);
      setSelectedExec(null);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "success":
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold code-font px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 uppercase">
            <CheckCircle className="w-3 h-3" /> success
          </span>
        );
      case "failed":
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold code-font px-2 py-0.5 rounded bg-red-500/10 border border-red-500/20 text-red-400 uppercase">
            <XCircle className="w-3 h-3" /> failed
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold code-font px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/20 text-amber-500 uppercase">
            <AlertCircle className="w-3 h-3 animate-pulse" /> running
          </span>
        );
    }
  };

  const getUniqueWorkflows = () => {
    const list: { id: string; name: string }[] = [];
    executions.forEach(e => {
      if (!list.some(item => item.id === e.workflowId)) {
        list.push({ id: e.workflowId, name: e.workflowName });
      }
    });
    return list;
  };

  return (
    <DashboardShell>
      <div className="space-y-6">
        
        {/* FILTER BAR PANEL */}
        <div className="soc-card p-4 flex flex-wrap items-center justify-between gap-4 border-[#1e293b] bg-[#0f1524]/40">
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-2 text-slate-400">
              <Filter className="w-4 h-4 text-blue-500" />
              <span className="text-xs font-semibold code-font uppercase">Audit Filters</span>
            </div>

            <select
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-[#0b0f19] border border-[#1e293b] text-xs text-slate-300 rounded px-3 py-1.5 focus:outline-none focus:border-blue-500 code-font cursor-pointer"
            >
              <option value="all-workflows">All Playbooks</option>
              {getUniqueWorkflows().map(w => (
                <option key={w.id} value={w.id}>{w.name}</option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-[#0b0f19] border border-[#1e293b] text-xs text-slate-300 rounded px-3 py-1.5 focus:outline-none focus:border-blue-500 code-font cursor-pointer"
            >
              <option value="all">All Statuses</option>
              <option value="success">Success</option>
              <option value="failed">Failed</option>
              <option value="running">Running</option>
            </select>
          </div>

          <button
            onClick={handleClearHistory}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-red-400 border border-red-500/20 hover:border-red-500/40 hover:bg-red-500/10 rounded code-font transition-all"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear Logs History
          </button>
        </div>

        {/* LOG HISTORY TABLE */}
        <div className="soc-card overflow-hidden border-[#1e293b]">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#0f1524] border-b border-[#1e293b] text-[10px] code-font text-slate-400 uppercase tracking-wider">
                  <th className="py-4 px-6">Run ID</th>
                  <th className="py-4 px-6">Playbook / Workflow</th>
                  <th className="py-4 px-6">Source</th>
                  <th className="py-4 px-6">Timestamp</th>
                  <th className="py-4 px-6">Duration</th>
                  <th className="py-4 px-6 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1e293b]/40 text-xs text-slate-300">
                {filteredExecs.length > 0 ? (
                  filteredExecs.map((exec) => (
                    <tr 
                      key={exec.id}
                      onClick={() => setSelectedExec(exec)}
                      className="hover:bg-slate-800/20 cursor-pointer transition-colors"
                    >
                      <td className="py-4 px-6 code-font font-bold text-blue-400">{exec.id}</td>
                      <td className="py-4 px-6 font-semibold text-white">{exec.workflowName}</td>
                      <td className="py-4 px-6 text-slate-400 truncate max-w-[200px]">{exec.triggerSource}</td>
                      <td className="py-4 px-6 code-font text-slate-400">
                        {new Date(exec.startedAt).toLocaleString()}
                      </td>
                      <td className="py-4 px-6 code-font text-slate-400">
                        {exec.durationMs ? `${(exec.durationMs / 1000).toFixed(1)}s` : "Running"}
                      </td>
                      <td className="py-4 px-6 text-center">{getStatusBadge(exec.status)}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-500 code-font">
                      No executions matched the active filter criteria.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* DETAILS OVERLAY MODAL */}
        {selectedExec && (
          <div className="fixed inset-0 bg-[#000000]/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-[#151d30] border border-[#1e293b] rounded-lg max-w-4xl w-full max-h-[85vh] flex flex-col shadow-2xl">
              {/* Header */}
              <div className="flex items-center justify-between p-5 border-b border-[#1e293b]">
                <div className="flex items-center gap-3">
                  <History className="w-5 h-5 text-blue-500" />
                  <div>
                    <h3 className="text-sm font-bold text-white font-sans tracking-wide">
                      Execution Report: {selectedExec.id.toUpperCase()}
                    </h3>
                    <p className="text-[10px] code-font text-slate-400 mt-1">
                      Playbook: {selectedExec.workflowName}
                    </p>
                  </div>
                </div>
                <button 
                  onClick={() => setSelectedExec(null)}
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Body */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                
                {/* Meta details list */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-[#0b0f19] border border-[#1e293b] rounded">
                  <div>
                    <p className="text-[9px] font-bold text-slate-500 uppercase code-font">Status</p>
                    <p className="mt-1">{getStatusBadge(selectedExec.status)}</p>
                  </div>
                  <div>
                    <p className="text-[9px] font-bold text-slate-500 uppercase code-font">Trigger Source</p>
                    <p className="text-xs font-semibold text-white mt-1.5 truncate">{selectedExec.triggerSource}</p>
                  </div>
                  <div>
                    <p className="text-[9px] font-bold text-slate-500 uppercase code-font">Start Time</p>
                    <p className="text-xs code-font text-white mt-1.5">
                      {new Date(selectedExec.startedAt).toLocaleTimeString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-[9px] font-bold text-slate-500 uppercase code-font">Run Duration</p>
                    <p className="text-xs code-font text-white mt-1.5">
                      {selectedExec.durationMs ? `${(selectedExec.durationMs / 1000).toFixed(2)} seconds` : "N/A"}
                    </p>
                  </div>
                </div>

                {/* Nodes Execution Logs Timeline */}
                <div>
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3 code-font flex items-center gap-1.5">
                    <Terminal className="w-4 h-4 text-blue-500" /> Sequential Node Logs
                  </h4>
                  <div className="bg-[#0b0f19] border border-[#1e293b] rounded p-4 space-y-2.5 max-h-60 overflow-y-auto">
                    {selectedExec.logs.map((log, index) => (
                      <div key={index} className="flex items-start gap-3 text-[11px] code-font text-slate-300 leading-relaxed">
                        <span className="text-slate-600 shrink-0">[{new Date(log.timestamp).toLocaleTimeString()}]</span>
                        <span className={`font-semibold shrink-0 ${
                          log.type === "error" 
                            ? "text-red-400" 
                            : log.type === "success" 
                              ? "text-emerald-400" 
                              : log.type === "warning"
                                ? "text-amber-400"
                                : "text-blue-400"
                        }`}>
                          {log.nodeName}:
                        </span>
                        <span className="text-slate-400">{log.message}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Payload JSONs */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-2 code-font flex items-center gap-1.5">
                      <Database className="w-3.5 h-3.5 text-blue-500" /> Input Payload JSON
                    </h4>
                    <pre className="bg-[#0b0f19] border border-[#1e293b] rounded p-3 text-[11px] code-font text-slate-300 overflow-x-auto max-h-48 leading-relaxed">
                      {JSON.stringify(selectedExec.inputPayload || {}, null, 2)}
                    </pre>
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-2 code-font flex items-center gap-1.5">
                      <Database className="w-3.5 h-3.5 text-emerald-500" /> Output Payload JSON
                    </h4>
                    <pre className="bg-[#0b0f19] border border-[#1e293b] rounded p-3 text-[11px] code-font text-slate-300 overflow-x-auto max-h-48 leading-relaxed">
                      {JSON.stringify(selectedExec.outputPayload || { message: "No execution outputs." }, null, 2)}
                    </pre>
                  </div>
                </div>

              </div>

              {/* Footer */}
              <div className="p-4 border-t border-[#1e293b] bg-[#0f1524]/60 flex justify-end">
                <button
                  onClick={() => setSelectedExec(null)}
                  className="btn-secondary-clean"
                >
                  Dismiss Report
                </button>
              </div>

            </div>
          </div>
        )}

      </div>
    </DashboardShell>
  );
}
