"use client";

import React, { useState } from "react";
import DashboardShell from "@/components/DashboardShell";
import { 
  initialWorkflows, 
  Execution, 
  runMockWorkflowSimulation 
} from "@/lib/mockData";
import { 
  ShieldAlert, 
  Mail, 
  Computer, 
  Lock, 
  Terminal, 
  ChevronRight,
  RefreshCw
} from "lucide-react";

export default function IncidentCenterPage() {
  const [activeIncident, setActiveIncident] = useState<Execution | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);

  const [phishingData, setPhishingData] = useState({
    reportedBy: "accounting-staff@company.com",
    senderIp: "185.220.101.44",
    link: "https://secure-login-banking-routing.net",
    attachment: "salary_revised.scr"
  });

  const [ransomwareData, setRansomwareData] = useState({
    hostname: "DC-PROD-01",
    ipAddress: "10.0.1.5",
    user: "domain_admin_svc",
    edrScore: "99"
  });

  const [bruteforceData, setBruteforceData] = useState({
    user: "jdoe",
    sourceIp: "81.2.140.111",
    geoCountry: "Ukraine",
    attempts: "54"
  });

  const handleSimulate = (type: "phishing" | "ransomware" | "bruteforce") => {
    setIsSimulating(true);
    setActiveIncident(null);

    let workflow = initialWorkflows[0];
    let payload = {};

    if (type === "phishing") {
      workflow = initialWorkflows.find(w => w.id === "wf-phishing-investigation")!;
      payload = { ...phishingData, suspicious: true };
    } else if (type === "ransomware") {
      workflow = initialWorkflows.find(w => w.id === "wf-ransomware-containment")!;
      payload = { ...ransomwareData, suspicious: true };
    } else if (type === "bruteforce") {
      workflow = initialWorkflows.find(w => w.id === "wf-bruteforce-block")!;
      payload = { ...bruteforceData, suspicious: true };
    }

    runMockWorkflowSimulation(
      workflow,
      payload,
      (currentExec) => {
        setActiveIncident(currentExec);
      },
      (finalExec) => {
        setActiveIncident(finalExec);
        setIsSimulating(false);

        const stored = localStorage.getItem("soc_executions") || "[]";
        const executions: Execution[] = JSON.parse(stored);
        localStorage.setItem("soc_executions", JSON.stringify([finalExec, ...executions]));
      }
    );
  };

  return (
    <DashboardShell>
      <div className="space-y-6">
        
        {/* TOP BANNER */}
        <div className="soc-card p-5 bg-red-500/5 border-red-500/20">
          <div className="flex items-center gap-2.5 text-red-500">
            <ShieldAlert className="w-5 h-5" />
            <h3 className="text-xs font-bold tracking-wider uppercase font-sans">
              Incident Playground: Trigger Sandbox Simulation
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-1.5 leading-relaxed max-w-3xl">
            Simulate feeds from endpoint logs, email relays, or firewalls. Triggering an incident runs the corresponding n8n automation playbook, allowing you to trace mitigation steps and payload data in real-time.
          </p>
        </div>

        {/* THREAT INJECTORS CARDS */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* PHISHING INJECTOR */}
          <div className="soc-card p-5 border-[#1e293b] bg-[#0f1524]/40 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-slate-350 pb-3 border-b border-[#1e293b] mb-4">
                <Mail className="w-4 h-4 text-blue-500" />
                <h4 className="text-xs font-bold uppercase tracking-wider">
                  Report Phishing Mail
                </h4>
              </div>

              <div className="space-y-3.5 text-xs">
                <div>
                  <label className="block text-[10px] text-slate-500 code-font uppercase mb-1">Reported By</label>
                  <input 
                    type="email" 
                    value={phishingData.reportedBy}
                    onChange={(e) => setPhishingData({...phishingData, reportedBy: e.target.value})}
                    className="w-full bg-[#0b0f19] border border-[#1e293b] rounded px-2.5 py-1.5 text-white code-font focus:outline-none focus:border-blue-500" 
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-500 code-font uppercase mb-1">Sender IP</label>
                  <input 
                    type="text" 
                    value={phishingData.senderIp}
                    onChange={(e) => setPhishingData({...phishingData, senderIp: e.target.value})}
                    className="w-full bg-[#0b0f19] border border-[#1e293b] rounded px-2.5 py-1.5 text-white code-font focus:outline-none focus:border-blue-500" 
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-500 code-font uppercase mb-1">Suspicious URL</label>
                  <input 
                    type="text" 
                    value={phishingData.link}
                    onChange={(e) => setPhishingData({...phishingData, link: e.target.value})}
                    className="w-full bg-[#0b0f19] border border-[#1e293b] rounded px-2.5 py-1.5 text-white code-font focus:outline-none focus:border-blue-500" 
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-500 code-font uppercase mb-1">Attached File</label>
                  <input 
                    type="text" 
                    value={phishingData.attachment}
                    onChange={(e) => setPhishingData({...phishingData, attachment: e.target.value})}
                    className="w-full bg-[#0b0f19] border border-[#1e293b] rounded px-2.5 py-1.5 text-white code-font focus:outline-none focus:border-blue-500" 
                  />
                </div>
              </div>
            </div>

            <button
              onClick={() => handleSimulate("phishing")}
              disabled={isSimulating}
              className="mt-6 w-full btn-cyber py-2 text-xs bg-blue-600 hover:bg-blue-700"
            >
              {isSimulating ? "Triage in progress..." : "Inject Phishing Feed"}
            </button>
          </div>

          {/* RANSOMWARE INJECTOR */}
          <div className="soc-card p-5 border-[#1e293b] bg-[#0f1524]/40 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-slate-350 pb-3 border-b border-[#1e293b] mb-4">
                <Computer className="w-4 h-4 text-red-500" />
                <h4 className="text-xs font-bold uppercase tracking-wider">
                  EDR Host Threat Alert
                </h4>
              </div>

              <div className="space-y-3.5 text-xs">
                <div>
                  <label className="block text-[10px] text-slate-500 code-font uppercase mb-1">Target Hostname</label>
                  <input 
                    type="text" 
                    value={ransomwareData.hostname}
                    onChange={(e) => setRansomwareData({...ransomwareData, hostname: e.target.value})}
                    className="w-full bg-[#0b0f19] border border-[#1e293b] rounded px-2.5 py-1.5 text-white code-font focus:outline-none focus:border-red-500" 
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-500 code-font uppercase mb-1">Host IP Address</label>
                  <input 
                    type="text" 
                    value={ransomwareData.ipAddress}
                    onChange={(e) => setRansomwareData({...ransomwareData, ipAddress: e.target.value})}
                    className="w-full bg-[#0b0f19] border border-[#1e293b] rounded px-2.5 py-1.5 text-white code-font focus:outline-none focus:border-red-500" 
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-500 code-font uppercase mb-1">Target Account</label>
                  <input 
                    type="text" 
                    value={ransomwareData.user}
                    onChange={(e) => setRansomwareData({...ransomwareData, user: e.target.value})}
                    className="w-full bg-[#0b0f19] border border-[#1e293b] rounded px-2.5 py-1.5 text-white code-font focus:outline-none focus:border-red-500" 
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-500 code-font uppercase mb-1">EDR Threat Score (0-100)</label>
                  <input 
                    type="number" 
                    value={ransomwareData.edrScore}
                    onChange={(e) => setRansomwareData({...ransomwareData, edrScore: e.target.value})}
                    className="w-full bg-[#0b0f19] border border-[#1e293b] rounded px-2.5 py-1.5 text-white code-font focus:outline-none focus:border-red-500" 
                  />
                </div>
              </div>
            </div>

            <button
              onClick={() => handleSimulate("ransomware")}
              disabled={isSimulating}
              className="mt-6 w-full btn-cyber btn-cyber-red py-2 text-xs"
            >
              {isSimulating ? "Mitigation active..." : "Inject Host Alert"}
            </button>
          </div>

          {/* BRUTEFORCE INJECTOR */}
          <div className="soc-card p-5 border-[#1e293b] bg-[#0f1524]/40 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-slate-350 pb-3 border-b border-[#1e293b] mb-4">
                <Lock className="w-4 h-4 text-amber-500" />
                <h4 className="text-xs font-bold uppercase tracking-wider">
                  SIEM Authentication Crack
                </h4>
              </div>

              <div className="space-y-3.5 text-xs">
                <div>
                  <label className="block text-[10px] text-slate-500 code-font uppercase mb-1">Target AD User</label>
                  <input 
                    type="text" 
                    value={bruteforceData.user}
                    onChange={(e) => setBruteforceData({...bruteforceData, user: e.target.value})}
                    className="w-full bg-[#0b0f19] border border-[#1e293b] rounded px-2.5 py-1.5 text-white code-font focus:outline-none focus:border-amber-500" 
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-500 code-font uppercase mb-1">Attacker IP</label>
                  <input 
                    type="text" 
                    value={bruteforceData.sourceIp}
                    onChange={(e) => setBruteforceData({...bruteforceData, sourceIp: e.target.value})}
                    className="w-full bg-[#0b0f19] border border-[#1e293b] rounded px-2.5 py-1.5 text-white code-font focus:outline-none focus:border-amber-500" 
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-500 code-font uppercase mb-1">Geo Location (Country)</label>
                  <input 
                    type="text" 
                    value={bruteforceData.geoCountry}
                    onChange={(e) => setBruteforceData({...bruteforceData, geoCountry: e.target.value})}
                    className="w-full bg-[#0b0f19] border border-[#1e293b] rounded px-2.5 py-1.5 text-white code-font focus:outline-none focus:border-amber-500" 
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-500 code-font uppercase mb-1">Failed Logon Attempts</label>
                  <input 
                    type="number" 
                    value={bruteforceData.attempts}
                    onChange={(e) => setBruteforceData({...bruteforceData, attempts: e.target.value})}
                    className="w-full bg-[#0b0f19] border border-[#1e293b] rounded px-2.5 py-1.5 text-white code-font focus:outline-none focus:border-amber-500" 
                  />
                </div>
              </div>
            </div>

            <button
              onClick={() => handleSimulate("bruteforce")}
              disabled={isSimulating}
              className="mt-6 w-full btn-cyber py-2 text-xs bg-amber-600 hover:bg-amber-700"
            >
              {isSimulating ? "Locking User AD..." : "Inject Bruteforce Alarm"}
            </button>
          </div>

        </div>

        {/* ACTIVE RESPONSE TRACKER MONITOR */}
        <div className="soc-card p-6 border-[#1e293b] bg-[#0f1524]/80 min-h-[250px] flex flex-col justify-between">
          {activeIncident ? (
            <div>
              {/* Header */}
              <div className="flex items-center justify-between pb-3.5 border-b border-[#1e293b] mb-5">
                <div className="flex items-center gap-3">
                  <Terminal className="w-5 h-5 text-blue-500" />
                  <div>
                    <h4 className="text-sm font-bold text-white tracking-wide">
                      Active Playbook Monitor: {activeIncident.id}
                    </h4>
                    <p className="text-[10px] code-font text-slate-400 mt-1">
                      Playbook: {activeIncident.workflowName}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className={`text-[10px] font-bold code-font px-2 py-0.5 rounded border ${
                    activeIncident.status === "success" 
                      ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" 
                      : activeIncident.status === "failed"
                        ? "bg-red-500/10 border-red-500/20 text-red-400"
                        : "bg-amber-500/10 border-amber-500/20 text-amber-500 animate-pulse"
                  }`}>
                    {activeIncident.status.toUpperCase()}
                  </span>
                </div>
              </div>

              {/* Steps Progress Map */}
              <div className="mb-6">
                <p className="text-[10px] text-slate-500 code-font uppercase tracking-wider mb-3">Orchestration Steps Sequence</p>
                <div className="flex items-center flex-wrap gap-2 text-xs bg-[#0b0f19]/80 p-4 border border-[#1e293b] rounded">
                  {activeIncident.logs.map((log, idx) => (
                    <React.Fragment key={idx}>
                      <div className={`p-2 border rounded code-font text-[10px] ${
                        log.type === "error" 
                          ? "border-red-500/30 text-red-400 bg-red-500/5" 
                          : log.type === "success"
                            ? "border-emerald-500/30 text-emerald-400 bg-emerald-500/5"
                            : log.type === "warning"
                              ? "border-amber-500/30 text-amber-400 bg-amber-500/5"
                              : "border-blue-500/30 text-blue-400 bg-blue-500/5"
                      }`}>
                        {log.nodeName}
                      </div>
                      {idx < activeIncident.logs.length - 1 && (
                        <ChevronRight className="w-3.5 h-3.5 text-slate-650 shrink-0" />
                      )}
                    </React.Fragment>
                  ))}
                  {isSimulating && (
                    <>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-650 shrink-0" />
                      <div className="p-2 border border-dashed border-slate-700 text-slate-500 rounded code-font text-[10px] animate-pulse flex items-center gap-1">
                        <RefreshCw className="w-3 h-3 animate-spin" /> Processing Node...
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Console log box */}
              <div className="bg-[#0b0f19] border border-[#1e293b] rounded p-4 h-48 overflow-y-auto font-mono text-[11px] text-slate-300 leading-relaxed">
                {activeIncident.logs.map((log, index) => (
                  <p key={index} className="mb-1">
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
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-6 text-slate-500">
              <Terminal className="w-8 h-8 text-slate-600 mb-3" />
              <p className="font-semibold text-xs uppercase tracking-wider">
                Telemetry State Monitor
              </p>
              <p className="text-[11px] text-slate-600 mt-1 max-w-sm">
                No active playbooks executing currently. Inject any threat alert from the panels above to watch the automation run.
              </p>
            </div>
          )}
        </div>

      </div>
    </DashboardShell>
  );
}
