import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { VideoProcessor } from './components/VideoProcessor';
import { ResultsDisplay } from './components/ResultsDisplay';
import { AthleteHistory } from './components/AthleteHistory';
import { 
  LayoutDashboard, 
  History as HistoryIcon, 
  Zap, 
  Activity, 
  User, 
  Database,
  Target,
  FlaskConical,
  BarChart3,
  Search,
  Plus
} from 'lucide-react';

type Page = 'dashboard' | 'analysis' | 'results' | 'history';

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>('dashboard');
  const [athleteData, setAthleteData] = useState({
    id: `ATH-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
    name: '',
    trial: 1
  });
  
  const [praResults, setPraResults] = useState<{ metrics: any, timeSeries: any[] } | null>(null);
  const [pascaResults, setPascaResults] = useState<{ metrics: any, timeSeries: any[] } | null>(null);

  const handlePraComplete = (metrics: any, timeSeries: any[]) => {
    setPraResults({ metrics, timeSeries });
  };

  const handlePascaComplete = (metrics: any, timeSeries: any[]) => {
    setPascaResults({ metrics, timeSeries });
  };

  const startAnalysis = () => {
    if (!athleteData.name) {
      alert("Please enter subject name first.");
      return;
    }
    setCurrentPage('analysis');
  };

  const resetAnalysis = () => {
    setPraResults(null);
    setPascaResults(null);
    setCurrentPage('dashboard');
  };

  return (
    <div className="min-h-screen flex bg-[#050505] text-white font-sans selection:bg-upi-red selection:text-white overflow-hidden">
      {/* Cinematic Background */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_0%,#450a0a_0%,transparent_50%)] opacity-30"></div>
        <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-upi-red/5 blur-[120px] rounded-full"></div>
        <div className="absolute inset-0 cyber-grid opacity-5"></div>
      </div>

      {/* Modern Sidebar */}
      <aside className="w-20 md:w-72 border-r border-white/5 bg-black/40 backdrop-blur-3xl flex flex-col sticky top-0 h-screen z-50 transition-all shrink-0">
        <div className="p-8 mb-10">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-upi-red rounded-2xl flex items-center justify-center shadow-[0_0_30px_rgba(153,0,0,0.3)]">
                <FlaskConical className="w-7 h-7 text-white" />
            </div>
            <div className="hidden md:block">
              <h1 className="text-lg font-display font-black tracking-tighter leading-none">KINEMATIC<span className="text-upi-red">LAB</span></h1>
              <p className="text-[10px] font-mono text-white/30 uppercase tracking-[0.2em] mt-1">Research Engine v3</p>
            </div>
          </div>
        </div>

        <nav className="flex-grow space-y-2 px-6">
          <SidebarLink 
            active={currentPage === 'dashboard'} 
            onClick={() => setCurrentPage('dashboard')} 
            icon={<LayoutDashboard className="w-5 h-5" />}
            label="Dashboard" 
          />
          <SidebarLink 
            active={currentPage === 'analysis'} 
            onClick={() => setCurrentPage('analysis')} 
            icon={<Zap className="w-5 h-5" />}
            label="Run Analysis" 
          />
          <SidebarLink 
            active={currentPage === 'results'} 
            onClick={() => { if(praResults && pascaResults) setCurrentPage('results') }} 
            icon={<Activity className="w-5 h-5" />}
            label="Live Results" 
            disabled={!praResults || !pascaResults}
          />
          <SidebarLink 
            active={currentPage === 'history'} 
            onClick={() => setCurrentPage('history')} 
            icon={<Database className="w-5 h-5" />}
            label="Registry" 
          />
        </nav>

        <div className="p-8">
            <div className="hidden md:block p-5 rounded-[24px] bg-white/5 border border-white/10 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[8px] font-black text-white/40 uppercase tracking-widest">Processing Node</span>
                <span className="text-[8px] font-mono text-green-400">ONLINE</span>
              </div>
              <div className="h-1 bg-white/10 rounded-full overflow-hidden">
                <motion.div 
                    animate={{ width: ['20%', '60%', '45%'] }}
                    transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                    className="h-full bg-upi-red"
                />
              </div>
              <p className="text-[8px] font-mono text-white/20 uppercase">Latency: 14ms | Lat: 6.9°S</p>
            </div>
        </div>
      </aside>

      {/* Main Container */}
      <main className="flex-grow h-screen overflow-y-auto relative z-10 scrollbar-hide">
        <header className="sticky top-0 z-40 bg-[#050505]/80 backdrop-blur-md px-12 py-6 flex justify-between items-center border-b border-white/5">
            <div className="flex items-center gap-4">
                <div className="w-2 h-2 rounded-full bg-upi-red"></div>
                <h2 className="text-[10px] font-black uppercase tracking-[0.5em] text-white/40">Current Protocol: Fatigue Resistance Analysis</h2>
            </div>
            <div className="flex items-center gap-6">
                <div className="flex items-center gap-3 bg-white/5 px-4 py-2 rounded-full border border-white/10">
                    <Search className="w-4 h-4 text-white/30" />
                    <input type="text" placeholder="Global Search..." className="bg-transparent text-[10px] uppercase font-black tracking-widest outline-none w-32 placeholder:text-white/20" />
                </div>
                <div className="w-10 h-10 rounded-full bg-upi-red/20 border border-upi-red/40 flex items-center justify-center text-upi-red font-black text-xs">
                    AD
                </div>
            </div>
        </header>

        <div className="p-12 max-w-7xl mx-auto">
            <AnimatePresence mode="wait">
                {currentPage === 'dashboard' && (
                    <motion.div 
                        key="dashboard"
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 1.02 }}
                        className="space-y-16"
                    >
                        {/* Hero Section */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                            <div className="space-y-8">
                                <h1 className="text-7xl font-display font-black tracking-tighter leading-[0.9] uppercase">
                                    Pencak Silat <br />
                                    <span className="text-upi-red">Bio-Dynamics</span>
                                </h1>
                                <p className="text-lg text-white/40 font-medium leading-relaxed max-w-lg">
                                    Advanced computer vision integration for measuring kinematic degradation in elite athletes during high-intensity training.
                                </p>
                                <div className="flex gap-4">
                                    <button 
                                        onClick={startAnalysis}
                                        className="px-10 py-5 bg-upi-red text-white rounded-2xl font-display font-black uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-[0_20px_50px_rgba(153,0,0,0.3)]"
                                    >
                                        Initiate Protocol
                                    </button>
                                    <div className="px-1 py-1 rounded-2xl bg-white/5 border border-white/10 flex">
                                        <div className="flex -space-x-3 items-center px-4">
                                            {[1,2,3].map(i => (
                                                <div key={i} className={`w-8 h-8 rounded-full border-2 border-black bg-slate-${i*2}00 shadow-xl overflow-hidden`}>
                                                    <img src={`https://i.pravatar.cc/100?u=${i}`} className="w-full h-full object-cover grayscale" />
                                                </div>
                                            ))}
                                            <div className="w-8 h-8 rounded-full bg-upi-red flex items-center justify-center text-[10px] font-black border-2 border-black">+12</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="premium-card p-10 bg-black/40 border-white/10 relative overflow-hidden group">
                                <div className="absolute top-0 right-0 w-64 h-64 bg-upi-red/5 rounded-full translate-x-1/2 -translate-y-1/2 blur-2xl"></div>
                                <h3 className="text-2xl font-display font-black uppercase tracking-tight mb-8">Subject Registration</h3>
                                <div className="space-y-6">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-white/30 uppercase tracking-widest">Athlete Identity</label>
                                        <div className="relative">
                                            <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
                                            <input 
                                                type="text" 
                                                value={athleteData.name}
                                                onChange={(e) => setAthleteData({...athleteData, name: e.target.value})}
                                                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 focus:border-upi-red outline-none transition-all placeholder:text-white/10 text-sm font-black uppercase tracking-widest"
                                                placeholder="FULL NAME"
                                            />
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-white/30 uppercase tracking-widest">Protocol ID</label>
                                            <input 
                                                type="text" 
                                                readOnly
                                                value={athleteData.id}
                                                className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 px-4 text-sm font-mono text-white/40 cursor-not-allowed"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-white/30 uppercase tracking-widest">Trial Iteration</label>
                                            <input 
                                                type="number" 
                                                value={athleteData.trial}
                                                onChange={(e) => setAthleteData({...athleteData, trial: parseInt(e.target.value)})}
                                                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-4 text-sm font-black text-white outline-none focus:border-upi-red"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Workflow Breakdown */}
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                            {[
                                { icon: <Target className="w-5 h-5" />, title: "Detection", desc: "Real-time pose estimation using CV engine." },
                                { icon: <Activity className="w-5 h-5" />, title: "Dynamics", desc: "Angle calculation and velocity extraction." },
                                { icon: <BarChart3 className="w-5 h-5" />, title: "Analytics", desc: "Comparative analysis across conditions." },
                                { icon: <Database className="w-5 h-5" />, title: "Archive", desc: "Secure storage of kinematic datasets." },
                            ].map((step, i) => (
                                <div key={i} className="premium-card p-8 bg-black/40 border-white/5 hover:border-upi-red/20 transition-all group">
                                    <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center text-white/20 group-hover:text-upi-red transition-all mb-6">
                                        {step.icon}
                                    </div>
                                    <h4 className="text-lg font-display font-black uppercase tracking-tight mb-2">{step.title}</h4>
                                    <p className="text-xs text-white/30 leading-relaxed font-medium">{step.desc}</p>
                                </div>
                            ))}
                        </div>
                    </motion.div>
                )}

                {currentPage === 'analysis' && (
                    <motion.div 
                        key="analysis"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="space-y-12"
                    >
                        <div className="flex items-center justify-between pb-8 border-b border-white/5">
                            <div>
                                <h1 className="text-4xl font-display font-black tracking-tight uppercase">Live Analysis Lab</h1>
                                <p className="text-white/40 text-[10px] font-black uppercase tracking-widest mt-1">Research Subject: {athleteData.name}</p>
                            </div>
                            <button onClick={() => setCurrentPage('dashboard')} className="text-[10px] font-black uppercase tracking-[0.4em] text-white/20 hover:text-white transition-colors">Discard Analysis</button>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                            <VideoProcessor 
                                label="Baseline Condition" 
                                condition="pra" 
                                athleteId={athleteData.id}
                                athleteName={athleteData.name}
                                trial={athleteData.trial}
                                onComplete={handlePraComplete}
                            />
                            <VideoProcessor 
                                label="Fatigue condition" 
                                condition="pasca" 
                                athleteId={athleteData.id}
                                athleteName={athleteData.name}
                                trial={athleteData.trial}
                                onComplete={handlePascaComplete}
                            />
                        </div>

                        {praResults && pascaResults && (
                            <motion.div 
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="flex justify-center pt-8"
                            >
                                <button 
                                    onClick={() => setCurrentPage('results')}
                                    className="px-16 py-6 bg-upi-red text-white flex items-center gap-4 rounded-3xl font-display text-2xl font-black uppercase tracking-[0.25em] shadow-[0_0_60px_rgba(153,0,0,0.4)] hover:scale-105 active:scale-95 transition-all"
                                >
                                    Generate Report <Plus className="w-8 h-8" />
                                </button>
                            </motion.div>
                        )}
                    </motion.div>
                )}

                {currentPage === 'results' && (
                    <ResultsDisplay 
                        praResults={praResults} 
                        pascaResults={pascaResults} 
                        athleteName={athleteData.name} 
                    />
                )}

                {currentPage === 'history' && (
                    <AthleteHistory />
                )}
            </AnimatePresence>
        </div>
        
        <footer className="mt-auto px-12 py-10 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-8 bg-black/20">
            <div className="flex items-center gap-4">
                <FlaskConical className="w-5 h-5 text-upi-red" />
                <p className="text-[10px] font-black text-white/20 uppercase tracking-[0.5em]">UPI Biomechanics Lab © 2024</p>
            </div>
            <div className="flex gap-10">
                {['Methodology', 'Privacy', 'Network', 'Support'].map(link => (
                    <button key={link} className="text-[8px] font-black text-white/10 uppercase tracking-widest hover:text-white/40 transition-colors">{link}</button>
                ))}
            </div>
        </footer>
      </main>
    </div>
  );
}

function SidebarLink({ active, onClick, icon, label, disabled = false }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string, disabled?: boolean }) {
  return (
    <button 
      onClick={onClick}
      disabled={disabled}
      className={`w-full flex items-center gap-6 px-6 py-4 rounded-2xl transition-all group relative ${disabled ? 'opacity-20 cursor-not-allowed grayscale' : ''} ${
        active 
        ? 'bg-upi-red text-white shadow-[0_10px_30px_rgba(153,0,0,0.3)]' 
        : 'text-white/30 hover:text-white hover:bg-white/5'
      }`}
    >
      <span className={`${active ? 'scale-110' : 'group-hover:scale-110'} transition-transform`}>
        {icon}
      </span>
      <span className="hidden md:block text-[10px] font-black uppercase tracking-[0.2em]">{label}</span>
      {active && (
          <motion.div layoutId="nav-glow" className="absolute inset-0 bg-white/10 rounded-2xl pointer-events-none" />
      )}
    </button>
  );
}
