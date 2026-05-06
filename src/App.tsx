import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mascot, HudCornerIcon, TargetIcon } from './components/Icons';
import { VideoProcessor } from './components/VideoProcessor';
import { ResultsDisplay } from './components/ResultsDisplay';
import { AthleteHistory } from './components/AthleteHistory';
import { LayoutDashboard, History as HistoryIcon, PlusCircle, ChevronRight, Activity, User, BarChart3 } from 'lucide-react';

type Page = 'dashboard' | 'history' | 'results';

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>('dashboard');
  const [athleteData, setAthleteData] = useState({
    id: '',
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

  const showResults = () => {
    if (praResults || pascaResults) {
      setCurrentPage('results');
    }
  };

  const resetAnalysis = () => {
    setPraResults(null);
    setPascaResults(null);
    setCurrentPage('dashboard');
  };

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden bg-slate-50">
      {/* Cinematic Background Elements */}
      <div className="absolute top-0 left-0 w-full h-screen pointer-events-none overflow-hidden z-0">
        <motion.div 
          animate={{ 
            scale: [1, 1.2, 1],
            opacity: [0.05, 0.1, 0.05] 
          }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-[20%] -left-[10%] w-[60%] h-[60%] bg-upi-red/10 blur-[120px] rounded-full"
        />
        <motion.div 
          animate={{ 
            scale: [1, 1.3, 1],
            opacity: [0.02, 0.05, 0.02] 
          }}
          transition={{ duration: 15, repeat: Infinity, ease: "easeInOut", delay: 2 }}
          className="absolute top-[40%] -right-[10%] w-[50%] h-[50%] bg-upi-gold/5 blur-[100px] rounded-full"
        />
        
        {/* Floating Particles */}
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="floating-particle"
            style={{
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
              opacity: Math.random() * 0.3,
            }}
            animate={{
              y: [0, -30, 0],
              x: [0, 15, 0],
            }}
            transition={{
              duration: 5 + Math.random() * 10,
              repeat: Infinity,
              delay: Math.random() * 5,
            }}
          />
        ))}
        
        <div className="absolute inset-0 cyber-grid opacity-[0.03]"></div>
      </div>

      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-slate-200/60 p-4 sticky top-0 z-50 shadow-sm overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-upi-red/50 to-transparent"></div>
        <div className="max-w-7xl mx-auto flex items-center justify-between relative z-10">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="cursor-pointer group flex items-center gap-4" 
            onClick={() => setCurrentPage('dashboard')}
          >
            <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-lg shadow-slate-200/50 group-hover:scale-110 transition-transform overflow-hidden border border-slate-100">
              <img 
                src="https://lh3.googleusercontent.com/d/150kr_WKX4Ha1bV6x8hnAJhB7X02PZKhk" 
                alt="UPI Logo" 
                className="w-10 h-10 object-contain"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="flex flex-col">
              <h1 className="text-3xl font-display font-black tracking-tighter text-slate-900 leading-none group-hover:text-upi-red transition-colors title-glitch">
                PERFORMA <span className="text-upi-red group-hover:text-slate-900 transition-colors">ANALYSIS</span>
              </h1>
            </div>
          </motion.div>
          <nav className="hidden md:flex items-center gap-2">
            <NavButton 
              active={currentPage === 'dashboard'} 
              onClick={() => setCurrentPage('dashboard')} 
              icon={<LayoutDashboard className="w-4 h-4" />}
              label="Beranda" 
            />
            {(praResults || pascaResults) && (
              <NavButton 
                active={currentPage === 'results'} 
                onClick={() => setCurrentPage('results')} 
                icon={<Activity className="w-4 h-4" />}
                label="Hasil" 
              />
            )}
            <NavButton 
              active={currentPage === 'history'} 
              onClick={() => setCurrentPage('history')} 
              icon={<HistoryIcon className="w-4 h-4" />}
              label="Riwayat" 
            />
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto w-full p-6 mt-8 flex-grow relative z-10">
        <AnimatePresence mode="wait">
          {currentPage === 'dashboard' && (
            <motion.div 
              key="dashboard"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-12"
            >
              {/* Hero Section */}
              <motion.div 
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center mb-16 relative"
              >
                <div className="absolute -top-10 -left-10 w-40 h-40 bg-upi-red/5 blur-3xl rounded-full pulse-bg"></div>
                <div className="lg:col-span-7 space-y-8 relative z-10">
                  <div className="space-y-6">
                    <div className="flex items-center gap-3 mb-6">
                      <span className="inline-block px-4 py-1.5 rounded-full bg-upi-red/5 border border-upi-red/10 text-upi-red text-[10px] font-black uppercase tracking-[0.3em]">
                        Advanced Biomechanics Platform
                      </span>
                      <div className="h-[1px] w-12 bg-upi-red/20"></div>
                      <span className="text-[10px] font-mono text-slate-400">V2.5.0-STABLE</span>
                    </div>
                    <h2 className="text-7xl md:text-8xl font-display font-black text-slate-900 leading-[0.85] tracking-tighter mb-8 title-glitch">
                      ANALISIS <br />
                      <span className="text-upi-red">KELELAHAN</span> <br />
                      <span className="text-transparent bg-clip-text bg-gradient-to-r from-upi-gold to-upi-red">ATLET</span>
                    </h2>
                    <p className="text-xl text-slate-500 font-light max-w-xl leading-relaxed">
                      Sistem cerdas berbasis visi komputer untuk mendeteksi degradasi performa dan risiko cedera melalui analisis kinematika presisi tinggi.
                    </p>
                    
                    <div className="flex items-center gap-8 pt-6">
                      <div className="flex flex-col">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Accuracy</span>
                        <span className="text-2xl font-display font-black text-slate-900">99.8<span className="text-upi-red">%</span></span>
                      </div>
                      <div className="w-px h-10 bg-slate-200"></div>
                      <div className="flex flex-col">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Latency</span>
                        <span className="text-2xl font-display font-black text-slate-900">12<span className="text-upi-red">ms</span></span>
                      </div>
                      <div className="w-px h-10 bg-slate-200"></div>
                      <div className="flex flex-col">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">AI Engine</span>
                        <span className="text-2xl font-display font-black text-slate-900">PRO<span className="text-upi-red">+</span></span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="lg:col-span-5 relative">
                  <div className="absolute inset-0 bg-upi-red/5 blur-3xl rounded-full pulse-bg"></div>
                  <AIPoseIllustration />
                </div>
              </motion.div>

              {/* Workflow Section */}
              <div className="space-y-8">
                <motion.div 
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  className="flex items-center justify-between"
                >
                  <h3 className="text-3xl font-display font-black text-slate-900 uppercase tracking-tight title-glitch">Alur Kerja Sistem</h3>
                  <div className="h-px flex-grow mx-8 bg-slate-200"></div>
                </motion.div>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  {[
                    { icon: <PlusCircle className="w-6 h-6" />, title: "DATA ACQUISITION", desc: "Input rekaman video tendangan Sabit" },
                    { icon: <Activity className="w-6 h-6" />, title: "AI POSE ESTIMATION", desc: "MediaPipe mendeteksi 33 landmark koordinat" },
                    { icon: <BarChart3 className="w-6 h-6" />, title: "KINEMATIC ENGINE", desc: "Komputasi sudut & kecepatan angular" },
                    { icon: <LayoutDashboard className="w-6 h-6" />, title: "FATIGUE ANALYSIS", desc: "Komparasi performa Pra vs Pasca" }
                  ].map((step, i) => (
                    <motion.div 
                      key={i} 
                      initial={{ opacity: 0, y: 30 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.15, duration: 0.5 }}
                      className="premium-card p-8 group relative overflow-hidden h-full cyber-border"
                    >
                      <div className="absolute top-0 left-0 w-full h-full digital-grain pointer-events-none"></div>
                      <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-slate-50 rounded-full group-hover:bg-upi-red/5 transition-colors duration-500"></div>
                      <div className="absolute top-4 right-6 text-4xl font-display text-slate-100 group-hover:text-upi-red/10 transition-colors">0{i+1}</div>
                      <div className="w-14 h-14 bg-upi-red rounded-xl flex items-center justify-center text-white mb-6 shadow-lg group-hover:rotate-12 transition-transform relative z-10">
                        {step.icon}
                      </div>
                      <h4 className="font-display text-2xl text-slate-900 tracking-tight relative z-10 group-hover:text-upi-red transition-colors">{step.title}</h4>
                      <p className="text-sm text-slate-500 font-medium mt-3 leading-relaxed relative z-10 group-hover:text-slate-600 transition-colors">{step.desc}</p>
                    </motion.div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Form Section */}
                <motion.div 
                  initial={{ opacity: 0, x: -30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6 }}
                  className="lg:col-span-4 space-y-6"
                >
                  <div className="red-card p-8 space-y-8 cyber-border">
                    <div className="absolute top-0 left-0 w-full h-full digital-grain pointer-events-none opacity-10"></div>
                    <div className="flex items-center justify-between relative z-10">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center text-white border border-white/20">
                          <User className="w-5 h-5" />
                        </div>
                        <h3 className="text-2xl font-display text-white">PROFIL ATLET</h3>
                      </div>
                      <div className="text-[10px] font-mono text-white/30">REF: SKL-2026</div>
                    </div>
                    
                    <div className="space-y-6 relative z-10">
                      <div className="relative group">
                        <label className="section-label !text-upi-gold !mb-1">ID ATLET</label>
                        <input 
                          type="text" 
                          className="form-input !bg-white/5 !border-white/10 !text-white placeholder:text-white/20 focus:!bg-white/10 transition-all" 
                          placeholder="SKL-001"
                          value={athleteData.id}
                          onChange={(e) => setAthleteData({ ...athleteData, id: e.target.value })}
                        />
                        <div className="absolute bottom-0 left-0 h-[2px] w-0 bg-upi-gold group-focus-within:w-full transition-all duration-500"></div>
                      </div>
                      <div className="relative group">
                        <label className="section-label !text-upi-gold !mb-1">NAMA LENGKAP</label>
                        <input 
                          type="text" 
                          className="form-input !bg-white/5 !border-white/10 !text-white placeholder:text-white/20 focus:!bg-white/10 transition-all" 
                          placeholder="MASUKKAN NAMA"
                          value={athleteData.name}
                          onChange={(e) => setAthleteData({ ...athleteData, name: e.target.value })}
                        />
                        <div className="absolute bottom-0 left-0 h-[2px] w-0 bg-upi-gold group-focus-within:w-full transition-all duration-500"></div>
                      </div>
                      <div className="relative group">
                        <label className="section-label !text-upi-gold !mb-1">TRIAL KE-</label>
                        <input 
                          type="number" 
                          className="form-input !bg-white/5 !border-white/10 !text-white focus:!bg-white/10 transition-all" 
                          min="1"
                          value={athleteData.trial}
                          onChange={(e) => setAthleteData({ ...athleteData, trial: parseInt(e.target.value) })}
                        />
                        <div className="absolute bottom-0 left-0 h-[2px] w-0 bg-upi-gold group-focus-within:w-full transition-all duration-500"></div>
                      </div>
                    </div>
                  </div>

                  {(praResults || pascaResults) && (
                    <motion.button 
                      initial={{ scale: 0.9, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={showResults}
                      className="gold-button w-full py-4 text-lg rounded-xl"
                    >
                      Buka Dashboard Hasil 📊
                    </motion.button>
                  )}
                </motion.div>

                {/* Upload Section */}
                <motion.div 
                  initial={{ opacity: 0, x: 30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6 }}
                  className="lg:col-span-8 space-y-6"
                >
                  <div className="premium-card p-8 cyber-border">
                    <div className="absolute top-0 left-0 w-full h-full digital-grain pointer-events-none"></div>
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10 border-b border-slate-100 pb-6 relative z-10">
                      <div>
                        <h3 className="text-5xl font-display font-black tracking-tighter text-upi-red leading-none title-glitch">LABORATORIUM <span className="text-slate-900">ANALISIS</span></h3>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mt-2">Sistem Monitoring Biomekanika Real-time</p>
                      </div>
                      <div className="flex gap-2">
                        <span className="px-4 py-1.5 bg-blue-600 text-white rounded-md text-[10px] font-black shadow-lg uppercase tracking-widest">Kondisi Pra</span>
                        <span className="px-4 py-1.5 bg-upi-red text-white rounded-md text-[10px] font-black shadow-lg uppercase tracking-widest">Kondisi Pasca</span>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10">
                      <VideoProcessor 
                        athleteId={athleteData.id}
                        athleteName={athleteData.name}
                        condition="pra"
                        trial={athleteData.trial}
                        label="pra"
                        onComplete={handlePraComplete}
                      />
                      <VideoProcessor 
                        athleteId={athleteData.id}
                        athleteName={athleteData.name}
                        condition="pasca"
                        trial={athleteData.trial}
                        label="pasca"
                        onComplete={handlePascaComplete}
                      />
                    </div>
                  </div>
                </motion.div>
              </div>

              <div className="flex flex-col md:flex-row items-center justify-between gap-4 pt-8 border-t border-white/5">
                <div className="flex items-center gap-6">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-grass rounded-full"></div>
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">System Online</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-upi-gold rounded-full"></div>
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">MediaPipe AI Active</span>
                  </div>
                </div>
                <p className="text-[10px] font-black text-slate-600 uppercase tracking-[0.4em]">UPI Research Lab © 2026</p>
              </div>
            </motion.div>
          )}

          {currentPage === 'results' && (
            <motion.div 
              key="results"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.02 }}
              className="space-y-10"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-slate-200 pb-8">
                <div>
                  <h2 className="text-7xl font-display font-black tracking-tighter text-slate-900 leading-none title-glitch">
                    DASHBOARD <span className="text-upi-red block md:inline">HASIL</span>
                  </h2>
                  <div className="flex items-center gap-3 mt-4">
                    <div className="h-1 w-12 bg-upi-red"></div>
                    <p className="text-sm text-slate-500 font-black uppercase tracking-widest">Analisis Biomekanika Komparatif</p>
                  </div>
                </div>
                <button 
                  onClick={resetAnalysis}
                  className="secondary-button !py-4 !px-10"
                >
                  <PlusCircle className="w-5 h-5" /> ANALISIS BARU
                </button>
              </div>
              <ResultsDisplay 
                praResults={praResults}
                pascaResults={pascaResults}
                athleteName={athleteData.name}
              />
            </motion.div>
          )}

          {currentPage === 'history' && (
            <motion.div 
              key="history"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <AthleteHistory />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="bg-white border-t border-slate-200 py-12 mt-20">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-12">
          <div className="space-y-4">
            <h4 className="text-xl font-display text-slate-900 uppercase">Performa Analysis</h4>
            <p className="text-sm text-slate-500 max-w-xs leading-relaxed">
              Platform riset biomekanika masa depan untuk pengembangan prestasi olahraga nasional melalui integrasi AI dan data kinematika presisi.
            </p>
          </div>
          <div className="space-y-4">
            <h4 className="text-xs font-black text-slate-400 uppercase tracking-[0.4em]">Technology Stack</h4>
            <div className="flex flex-wrap gap-2">
              <TechBadge label="MediaPipe AI" />
              <TechBadge label="Vite" />
              <TechBadge label="React" />
              <TechBadge label="Tailwind" />
            </div>
          </div>
          <div className="md:text-right space-y-4">
            <div className="flex justify-end">
              <img 
                src="https://lh3.googleusercontent.com/d/150kr_WKX4Ha1bV6x8hnAJhB7X02PZKhk" 
                alt="UPI Logo" 
                className="w-12 h-12 object-contain opacity-50 grayscale hover:grayscale-0 hover:opacity-100 transition-all duration-500"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="space-y-1">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">© 2024 UPI Bandung</p>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Kinematic Engine v2.5.0-stable</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

const NavButton = ({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) => (
  <button 
    onClick={onClick}
    className={`px-6 py-2 rounded-xl flex items-center gap-2 font-display text-sm uppercase tracking-widest transition-all ${
      active ? 'bg-upi-red text-white shadow-lg shadow-upi-red/20' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
    }`}
  >
    {icon}
    {label}
  </button>
);

const TechBadge = ({ label }: { label: string }) => (
  <span className="px-3 py-1 bg-slate-50 border border-slate-200 rounded-full text-[10px] font-black text-slate-500 uppercase tracking-widest">
    {label}
  </span>
);

const AIPoseIllustration = () => (
  <div className="relative w-full aspect-square max-w-md mx-auto">
    {/* Abstract Neural Network Visualization */}
    <div className="absolute inset-0 flex items-center justify-center">
      <div className="w-full h-full relative">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
          className="absolute inset-0 border border-upi-red/20 rounded-full"
        />
        <motion.div 
          animate={{ rotate: -360 }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute inset-4 border border-upi-gold/10 rounded-full border-dashed"
        />
        
        <div className="absolute inset-0 flex items-center justify-center opacity-20">
          <TargetIcon className="w-full h-full text-upi-red animate-pulse" />
        </div>
        
        {/* Joint Points */}
        {[...Array(8)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 bg-upi-red rounded-full"
            style={{
              top: `${50 + 40 * Math.sin((i * Math.PI) / 4)}%`,
              left: `${50 + 40 * Math.cos((i * Math.PI) / 4)}%`,
            }}
            animate={{
              scale: [1, 1.5, 1],
              opacity: [0.5, 1, 0.5],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              delay: i * 0.2,
            }}
          />
        ))}
        
        {/* Scanning Line */}
        <motion.div 
          animate={{ top: ['0%', '100%', '0%'] }}
          transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
          className="absolute left-0 w-full h-px bg-gradient-to-r from-transparent via-upi-red to-transparent z-20"
        />
        
        <div className="absolute inset-0 flex items-center justify-center">
          <img 
            src="https://lh3.googleusercontent.com/d/150kr_WKX4Ha1bV6x8hnAJhB7X02PZKhk" 
            alt="UPI Logo Background" 
            className="w-32 h-32 object-contain opacity-5 grayscale"
            referrerPolicy="no-referrer"
          />
        </div>
      </div>
    </div>
  </div>
);
