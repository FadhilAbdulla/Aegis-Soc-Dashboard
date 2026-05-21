"use client";

import React, { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { 
  LayoutDashboard, 
  Play, 
  History, 
  Radio, 
  Settings, 
  LogOut, 
  Shield, 
  Wifi, 
  WifiOff, 
  Server,
  User,
  Key,
  Database,
  X,
  CheckCircle,
  RefreshCw,
  Menu
} from "lucide-react";

interface DashboardShellProps {
  children: React.ReactNode;
}

export default function DashboardShell({ children }: DashboardShellProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isClient, setIsClient] = useState(false);
  const [managerName, setManagerName] = useState("SOC Manager");
  const [n8nStatus, setN8nStatus] = useState<"demo" | "connected" | "connecting" | "error">("demo");
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Close mobile sidebar on route change
  useEffect(() => {
    setIsSidebarOpen(false);
  }, [pathname]);
  
  // Settings Form State
  const [n8nUrl, setN8nUrl] = useState("");
  const [n8nKey, setN8nKey] = useState("");
  const [statusMessage, setStatusMessage] = useState("");

  // Check authentication
  useEffect(() => {
    setIsClient(true);
    const loggedIn = localStorage.getItem("soc_logged_in");
    const name = localStorage.getItem("soc_manager_name") || "Admin Manager";
    setManagerName(name);

    if (!loggedIn) {
      router.push("/login");
      return;
    }

    // Load connection settings
    const storedUrl = localStorage.getItem("n8n_url") || "";
    const storedKey = localStorage.getItem("n8n_key") || "";
    setN8nUrl(storedUrl);
    setN8nKey(storedKey);

    if (storedUrl && storedKey) {
      verifyN8nConnection(storedUrl, storedKey);
    } else {
      setN8nStatus("demo");
    }
  }, [router]);

  const verifyN8nConnection = async (url: string, key: string) => {
    setN8nStatus("connecting");
    setStatusMessage("Connecting to n8n API...");
    try {
      const response = await fetch("/api/n8n?endpoint=workflows", {
        headers: {
          "x-n8n-url": url,
          "x-n8n-api-key": key
        }
      });
      const data = await response.json();
      if (response.ok && !data.demoMode && !data.error) {
        setN8nStatus("connected");
        setStatusMessage("Connection established successfully!");
      } else {
        setN8nStatus("error");
        setStatusMessage(data.error || "Failed to reach n8n. Verify URL/Key.");
      }
    } catch (err: any) {
      setN8nStatus("error");
      setStatusMessage(`Network error: ${err.message}`);
    }
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem("n8n_url", n8nUrl);
    localStorage.setItem("n8n_key", n8nKey);
    
    if (n8nUrl && n8nKey) {
      verifyN8nConnection(n8nUrl, n8nKey);
    } else {
      setN8nStatus("demo");
      setStatusMessage("Running in offline Demo Mode.");
    }
    setTimeout(() => {
      setShowSettingsModal(false);
      window.location.reload();
    }, 1000);
  };

  const handleLogout = () => {
    localStorage.removeItem("soc_logged_in");
    router.push("/login");
  };

  if (!isClient) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0b0f19]">
        <div className="text-center">
          <RefreshCw className="animate-spin text-blue-500 w-8 h-8 mx-auto mb-4" />
          <p className="code-font text-sm text-slate-400">Loading Aegis Portal...</p>
        </div>
      </div>
    );
  }

  const navItems = [
    { name: "Overview", href: "/", icon: LayoutDashboard },
    { name: "Automations", href: "/workflows", icon: Play },
    { name: "Executions", href: "/executions", icon: History },
    { name: "Incident Playground", href: "/incident-center", icon: Radio },
  ];

  return (
    <div className="app-container">
      {/* Sidebar Backdrop for Mobile */}
      <div 
        className={`sidebar-backdrop ${isSidebarOpen ? "open" : ""}`}
        onClick={() => setIsSidebarOpen(false)}
      />

      {/* SIDEBAR NAVIGATION - Static Fixed Height */}
      <aside className={`sidebar-aside ${isSidebarOpen ? "open" : ""} w-64 bg-[#0f1524] border-r border-[#1e293b] flex flex-col justify-between shrink-0 h-screen select-none`}>
        <div>
          {/* Logo Brand Header */}
          <div className="h-16 flex items-center px-6 border-b border-[#1e293b] bg-[#131b2e]/30">
            <Shield className="w-5 h-5 text-blue-500 mr-2" />
            <span className="font-semibold text-base tracking-wide text-white font-sans">
              Aegis <span className="text-blue-500">SOC Portal</span>
            </span>
          </div>

          {/* User Info Capsule */}
          <div className="p-4 mx-3 my-4 bg-[#151d30]/70 border border-[#1e293b]/40 rounded-lg flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#1b263b] border border-blue-500/30 flex items-center justify-center text-blue-400">
              <User className="w-4 h-4" />
            </div>
            <div className="overflow-hidden">
              <p className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">SOC Operator</p>
              <p className="text-sm font-semibold truncate text-white">{managerName}</p>
            </div>
          </div>

          {/* Menu Items */}
          <nav className="px-3 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`flex items-center px-4 py-2.5 rounded-md text-sm font-medium transition-all ${
                    active
                      ? "bg-blue-600/10 text-blue-400 border-l-2 border-blue-500 font-semibold"
                      : "text-slate-400 hover:text-slate-200 hover:bg-[#151d30]/50"
                  }`}
                >
                  <Icon className={`w-4 h-4 mr-3 ${active ? "text-blue-400" : "text-slate-400"}`} />
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Utility Sidebar */}
        <div className="p-3 border-t border-[#1e293b] space-y-2">
          {/* Connection Status Tag */}
          <div 
            onClick={() => setShowSettingsModal(true)}
            className="flex items-center justify-between p-2 rounded bg-[#151d30]/40 border border-[#1e293b]/60 cursor-pointer hover:border-[#1e293b] transition-all"
          >
            <div className="flex items-center gap-2">
              <Database className="w-3.5 h-3.5 text-slate-500" />
              <span className="text-xs font-medium text-slate-400">n8n Engine</span>
            </div>
            
            {n8nStatus === "connected" && (
              <span className="flex items-center text-[10px] font-bold text-emerald-400">
                <Wifi className="w-3 h-3 mr-1" /> Connected
              </span>
            )}
            {n8nStatus === "demo" && (
              <span className="flex items-center text-[10px] font-bold text-blue-400">
                <Server className="w-3 h-3 mr-1" /> Demo Mode
              </span>
            )}
            {n8nStatus === "connecting" && (
              <span className="flex items-center text-[10px] font-bold text-amber-500 animate-pulse">
                Pinging...
              </span>
            )}
            {n8nStatus === "error" && (
              <span className="flex items-center text-[10px] font-bold text-red-500">
                <WifiOff className="w-3 h-3 mr-1" /> Offline
              </span>
            )}
          </div>

          <button
            onClick={() => setShowSettingsModal(true)}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 border border-[#1e293b] text-slate-300 hover:bg-[#151d30] rounded text-xs font-medium tracking-wide transition-all"
          >
            <Settings className="w-3.5 h-3.5" />
            Connection Settings
          </button>
          
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 text-slate-400 hover:text-red-400 hover:bg-red-950/10 rounded text-xs font-medium tracking-wide transition-all"
          >
            <LogOut className="w-3.5 h-3.5" />
            Logout
          </button>
        </div>
      </aside>

      {/* MAIN CONTAINER */}
      <main className="main-content-wrapper">
        {/* TOP STATUS BAR */}
        <header className="h-16 bg-[#0f1524] border-b border-[#1e293b] flex items-center justify-between px-4 md:px-8 z-10 shrink-0 select-none">
          <div className="flex items-center gap-3 md:gap-4">
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="menu-toggle-btn p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-[#151d30] focus:outline-none hidden"
            >
              <Menu className="w-5 h-5" />
            </button>
            
            <h1 className="text-sm md:text-base font-semibold tracking-wide text-white font-sans truncate">
              {pathname === "/" && "Dashboard Control Center"}
              {pathname === "/workflows" && "Automated Workflows"}
              {pathname === "/executions" && "Execution History"}
              {pathname === "/incident-center" && "Incident Playground"}
            </h1>
            
            <div className="h-4 w-px bg-slate-700"></div>
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              <span className="font-medium text-slate-400">All Systems Operational</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-[11px] code-font text-slate-500 bg-[#0b0f19] px-2.5 py-1 rounded border border-[#1e293b]">
              UTC: {new Date().toISOString().substring(11, 19)}
            </span>
          </div>
        </header>

        {/* SCROLLABLE INNER CONTENT */}
        <div className="scrollable-content">
          <div className="content-container">
            {children}
          </div>
        </div>
      </main>

      {/* SETTINGS / N8N CONNECTION MODAL */}
      {showSettingsModal && (
        <div className="fixed inset-0 bg-[#000000]/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[#151d30] border border-[#1e293b] rounded-lg max-w-lg w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-[#1e293b]">
              <div className="flex items-center gap-2 text-slate-200">
                <Server className="w-5 h-5 text-blue-500" />
                <h3 className="text-base font-semibold tracking-wide">
                  n8n Connection Settings
                </h3>
              </div>
              <button 
                onClick={() => setShowSettingsModal(false)}
                className="text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveSettings} className="space-y-4 pt-4">
              <p className="text-xs text-slate-400 leading-relaxed">
                Configure your self-hosted n8n connection. Credentials are saved locally in the browser and routed securely. Leave blank to reset to Simulated Demo Mode.
              </p>

              <div>
                <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider mb-1.5 code-font">
                  n8n Instance URL
                </label>
                <input 
                  type="url" 
                  placeholder="https://n8n.yourcompany.com"
                  value={n8nUrl}
                  onChange={(e) => setN8nUrl(e.target.value)}
                  className="w-full bg-[#0b0f19] border border-[#1e293b] rounded px-3 py-2 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 code-font"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider mb-1.5 code-font">
                  n8n API Key
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                    <Key className="w-4 h-4" />
                  </span>
                  <input 
                    type="password" 
                    placeholder="n8n_api_key_..."
                    value={n8nKey}
                    onChange={(e) => setN8nKey(e.target.value)}
                    className="w-full bg-[#0b0f19] border border-[#1e293b] rounded pl-10 pr-3 py-2 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 code-font"
                  />
                </div>
              </div>

              {statusMessage && (
                <div className={`p-3 rounded text-xs border ${
                  n8nStatus === "connected" 
                    ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400" 
                    : n8nStatus === "error"
                      ? "bg-red-500/10 border-red-500/30 text-red-400"
                      : "bg-blue-500/10 border-blue-500/30 text-blue-400"
                }`}>
                  <div className="flex items-center gap-2">
                    {n8nStatus === "connected" ? (
                      <CheckCircle className="w-4 h-4 shrink-0" />
                    ) : (
                      <RefreshCw className="w-4 h-4 animate-spin shrink-0" />
                    )}
                    <span className="font-medium">{statusMessage}</span>
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setN8nUrl("");
                    setN8nKey("");
                    setN8nStatus("demo");
                    setStatusMessage("Resetting to offline demo mode...");
                    localStorage.removeItem("n8n_url");
                    localStorage.removeItem("n8n_key");
                    setTimeout(() => {
                      setShowSettingsModal(false);
                      window.location.reload();
                    }, 800);
                  }}
                  className="btn-secondary-clean"
                >
                  Reset to Demo Mode
                </button>
                
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded text-xs font-medium transition-all flex items-center gap-1.5"
                >
                  {n8nStatus === "connecting" && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  Connect & Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
