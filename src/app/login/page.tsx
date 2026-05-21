"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Shield, Lock, User, AlertCircle, Info } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    setTimeout(() => {
      if (username.toLowerCase() === "admin" && password === "socmanager123") {
        localStorage.setItem("soc_logged_in", "true");
        localStorage.setItem("soc_manager_name", "Alex Mercer (SecOps Lead)");
        router.push("/");
      } else {
        setError("Invalid security credentials. Access denied.");
        setLoading(false);
      }
    }, 800);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-[#0b0f19]">
      <div className="w-full max-w-md">
        
        {/* BRAND HEADER */}
        <div className="flex flex-col items-center mb-6">
          <div className="w-12 h-12 rounded bg-blue-600/10 border border-blue-500/20 flex items-center justify-center mb-3">
            <Shield className="w-6 h-6 text-blue-500" />
          </div>
          <h1 className="text-xl font-bold tracking-wide text-white font-sans">
            Aegis Security Operations
          </h1>
          <p className="text-xs text-slate-500 font-sans tracking-wide mt-1">
            Sign in to access the automation workspace
          </p>
        </div>

        {/* PROMPT CREDENTIALS HELPER */}
        <div className="bg-[#151d30] border border-[#1e293b] rounded-t-lg p-4 flex gap-3 text-xs text-slate-400 select-none mb-[-1px] border-b-0">
          <Info className="w-5 h-5 text-blue-500 shrink-0" />
          <div className="leading-relaxed">
            <p className="font-semibold text-slate-300">Developer Demo Mode</p>
            <p className="mt-1">
              Log in with Username: <strong className="text-blue-400">admin</strong> and Password: <strong className="text-blue-400">socmanager123</strong>
            </p>
          </div>
        </div>

        {/* LOGIN FORM CARD */}
        <div className="soc-card p-8 rounded-b-lg border-[#1e293b]">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 code-font">
                Operator Username
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                  <User className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  required
                  placeholder="admin"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-[#0b0f19] border border-[#1e293b] rounded pl-10 pr-3 py-2 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 code-font"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 code-font">
                Security Password
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  type="password"
                  required
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#0b0f19] border border-[#1e293b] rounded pl-10 pr-3 py-2 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 code-font"
                />
              </div>
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/30 rounded p-3 text-xs text-red-400 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span className="font-semibold code-font">{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-cyber py-2 flex items-center justify-center gap-1.5"
            >
              {loading ? "Decrypting credentials..." : "Decrypt Credentials & Access"}
            </button>
          </form>
        </div>

      </div>
    </div>
  );
}
