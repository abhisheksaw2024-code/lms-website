import React, { useState, useEffect } from 'react';
import { checkHealth } from './services/api';
import { 
  CheckCircle2, 
  AlertCircle, 
  Server, 
  Database, 
  Layers, 
  BookOpen, 
  Cpu, 
  ArrowRight,
  ShieldCheck,
  RefreshCw
} from 'lucide-react';

function App() {
  const [healthStatus, setHealthStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchStatus = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await checkHealth();
      setHealthStatus(data);
    } catch (err) {
      console.error('Failed to connect to backend API:', err);
      setError(err.message || 'Cannot reach API server');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 text-white selection:bg-emerald-500 selection:text-white">
      {/* Top Navigation */}
      <header className="border-b border-slate-700/60 backdrop-blur-md bg-slate-900/40 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center font-bold text-slate-950 shadow-lg shadow-emerald-500/20">
              <BookOpen className="w-5 h-5 text-slate-950" />
            </div>
            <div>
              <span className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-100 to-emerald-400 bg-clip-text text-transparent">
                Grofinity
              </span>
              <span className="text-xs ml-2 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-medium">
                Phase 1 Active
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button 
              onClick={fetchStatus} 
              disabled={loading}
              className="flex items-center gap-2 text-xs font-semibold px-3 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 border border-slate-700 transition"
              title="Refresh connection status"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-emerald-400' : 'text-slate-400'}`} />
              <span>Ping Server</span>
            </button>
            <span className="text-xs text-slate-400 hidden sm:inline">LMS Engine v1.0</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-6 py-12">
        {/* Hero Section */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold mb-4">
            <ShieldCheck className="w-4 h-4" />
            Phase 1: Project Setup & Monorepo Foundation
          </div>
          <h1 className="text-4xl sm:text-5xl font-black tracking-tight mb-4">
            Online Learning Platform <br/>
            <span className="bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent">
              Built for Scale & Performance
            </span>
          </h1>
          <p className="text-slate-300 text-base sm:text-lg leading-relaxed">
            The foundation for Grofinity is initialized. Frontend, backend API communication, and database mapping have been successfully established.
          </p>
        </div>

        {/* System Health Status Card */}
        <div className="bg-slate-800/60 border border-slate-700/80 rounded-2xl p-6 mb-10 shadow-xl backdrop-blur-sm">
          <div className="flex items-center justify-between pb-4 border-b border-slate-700/60">
            <div className="flex items-center gap-3">
              <Server className="w-5 h-5 text-emerald-400" />
              <h2 className="font-bold text-lg text-white">Full-Stack Connectivity Status</h2>
            </div>
            {loading ? (
              <span className="text-xs px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/30 flex items-center gap-1.5">
                <RefreshCw className="w-3 h-3 animate-spin" /> Checking API...
              </span>
            ) : healthStatus?.success ? (
              <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center gap-1.5 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5" /> API Connected & Operational
              </span>
            ) : (
              <span className="text-xs px-2.5 py-1 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/30 flex items-center gap-1.5 font-medium">
                <AlertCircle className="w-3.5 h-3.5" /> Connection Failed
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
            <div className="p-4 rounded-xl bg-slate-900/50 border border-slate-800">
              <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Backend Server</div>
              <div className="font-mono text-sm text-emerald-300">
                {healthStatus?.message || 'Grofinity Express API'}
              </div>
              <div className="text-xs text-slate-500 mt-2">
                Uptime: {healthStatus?.uptime || 'Awaiting ping'}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-900/50 border border-slate-800">
              <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Database Layer</div>
              <div className="font-mono text-sm text-sky-300 flex items-center gap-2">
                <Database className="w-4 h-4 text-sky-400" /> PostgreSQL + Prisma
              </div>
              <div className="text-xs text-slate-500 mt-2">
                Client generated & configured
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-900/50 border border-slate-800">
              <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Frontend Client</div>
              <div className="font-mono text-sm text-violet-300 flex items-center gap-2">
                <Layers className="w-4 h-4 text-violet-400" /> React 18 + Vite + Tailwind
              </div>
              <div className="text-xs text-slate-500 mt-2">
                Vite proxy routed to /api
              </div>
            </div>
          </div>
        </div>

        {/* Roadmap Preview Grid */}
        <div>
          <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
            <Cpu className="w-5 h-5 text-emerald-400" />
            Incremental Implementation Phases
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="p-5 rounded-xl bg-emerald-950/30 border border-emerald-500/40 relative overflow-hidden">
              <div className="absolute top-2 right-2 px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                Completed
              </div>
              <span className="text-xs font-mono text-emerald-400">Phase 01</span>
              <h4 className="font-bold text-white text-base mt-1 mb-2">Project Foundation</h4>
              <p className="text-xs text-slate-300">Monorepo structure, Express server, health check endpoints, Prisma ORM, Vite client & Tailwind setup.</p>
            </div>

            <div className="p-5 rounded-xl bg-slate-800/40 border border-slate-700/60 opacity-90">
              <span className="text-xs font-mono text-slate-400">Phase 02 (Next)</span>
              <h4 className="font-bold text-white text-base mt-1 mb-2">Authentication & RBAC</h4>
              <p className="text-xs text-slate-400">User registration, bcrypt password hashing, JWT HttpOnly cookies, and Student/Instructor roles.</p>
            </div>

            <div className="p-5 rounded-xl bg-slate-800/30 border border-slate-800 opacity-60">
              <span className="text-xs font-mono text-slate-500">Phase 03</span>
              <h4 className="font-bold text-white text-base mt-1 mb-2">Course Studio</h4>
              <p className="text-xs text-slate-500">Instructor curriculum editor, sections, lessons, thumbnails, and draft/publish workflows.</p>
            </div>

            <div className="p-5 rounded-xl bg-slate-800/30 border border-slate-800 opacity-60">
              <span className="text-xs font-mono text-slate-500">Phase 04</span>
              <h4 className="font-bold text-white text-base mt-1 mb-2">Student Player</h4>
              <p className="text-xs text-slate-500">Course catalog, student enrollment, video player, and lesson progress checklists.</p>
            </div>

            <div className="p-5 rounded-xl bg-slate-800/30 border border-slate-800 opacity-60">
              <span className="text-xs font-mono text-slate-500">Phase 05</span>
              <h4 className="font-bold text-white text-base mt-1 mb-2">Razorpay Payments</h4>
              <p className="text-xs text-slate-500">Order generation, checkout modal, webhook validation, and instant course access.</p>
            </div>

            <div className="p-5 rounded-xl bg-slate-800/30 border border-slate-800 opacity-60">
              <span className="text-xs font-mono text-slate-500">Phase 06 & 07</span>
              <h4 className="font-bold text-white text-base mt-1 mb-2">Video Security & Launch</h4>
              <p className="text-xs text-slate-500">Cloudflare Stream / Mux integration, signed tokens, admin analytics, and cloud deployment.</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;

