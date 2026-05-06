import React, { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { motion, AnimatePresence } from 'motion/react';
import { Activity, ChevronRight, BarChart3, Info, BookOpen, Target, Lightbulb, Zap, AlertCircle } from 'lucide-react';

interface ResultsDisplayProps {
  praResults: { metrics: any, timeSeries: any[] } | null;
  pascaResults: { metrics: any, timeSeries: any[] } | null;
  athleteName: string;
}

const MethodologySection = () => (
  <motion.div 
    initial={{ opacity: 0, y: 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    className="premium-card p-8 bg-black/40 border-white/5 relative overflow-hidden"
  >
    <div className="absolute top-0 right-0 w-64 h-64 bg-upi-red/5 rounded-full translate-x-1/2 -translate-y-1/2"></div>
    <h3 className="text-2xl font-display font-black tracking-tight mb-8 flex items-center gap-4 text-white uppercase">
      <BookOpen className="w-6 h-6 text-upi-red" />
      Research Methodology
    </h3>
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 relative z-10">
      {[
        { num: "01", title: "Pose Estimation", desc: "MediaPipe Pose detects 33 body landmarks in real-time." },
        { num: "02", title: "Trigonometry", desc: "Joint angle calculations using high-precision Law of Cosines." },
        { num: "03", title: "Kinematics", desc: "Angular velocity and acceleration analysis between frames." }
      ].map((step, i) => (
        <motion.div 
          key={i} 
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ delay: i * 0.1 }}
          className="space-y-4"
        >
          <div className="w-10 h-10 bg-upi-red/20 border border-upi-red/30 rounded-xl flex items-center justify-center font-display text-xl text-upi-red shadow-lg">
            {step.num}
          </div>
          <h4 className="font-display text-lg text-white/90 uppercase tracking-tight">{step.title}</h4>
          <p className="text-sm text-white/40 leading-relaxed">{step.desc}</p>
        </motion.div>
      ))}
    </div>
  </motion.div>
);

const calculateSkeletonPoints = (kneeAngle: number, hipAngle: number = 160) => {
  const hip = { x: 180, y: 100 };
  const thighLen = 60;
  const shinLen = 65;
  const thighRad = (hipAngle - 90) * (Math.PI / 180);
  const knee = {
    x: hip.x + thighLen * Math.cos(thighRad),
    y: hip.y + thighLen * Math.sin(thighRad)
  };
  const shinRad = thighRad + (180 - kneeAngle) * (Math.PI / 180);
  const ankle = {
    x: knee.x + shinLen * Math.cos(shinRad),
    y: knee.y + shinLen * Math.sin(shinRad)
  };
  return { hip, knee, ankle };
};

const FrameView = ({ frame, label, title }: { frame: any, label: string, title: string }) => {
  if (!frame) return null;
  const { hip, knee, ankle } = calculateSkeletonPoints(frame.kneeAngle, frame.hipAngle);
  
  return (
    <div className="premium-card p-4 overflow-hidden relative group bg-black/40 border-white/5">
      <div className="absolute top-2 left-2 z-20">
        <span className={`px-2 py-0.5 rounded-full text-[8px] font-black backdrop-blur-md border ${label === 'pra' ? 'bg-blue-600/20 text-blue-400 border-blue-500/30' : 'bg-upi-red/20 text-upi-red border-upi-red/30'}`}>
          {title} • {label.toUpperCase()}
        </span>
      </div>
      <div className="relative aspect-video bg-black rounded-xl border border-white/10 flex items-center justify-center overflow-hidden">
        {frame.frame && (
          <img 
            src={frame.frame} 
            alt="Analysis Frame" 
            className="absolute inset-0 w-full h-full object-cover opacity-40"
            referrerPolicy="no-referrer"
          />
        )}
        <div className="absolute inset-0 pointer-events-none z-30 opacity-30">
          <div className="absolute top-2 left-2 w-3 h-3 border-t border-l border-white/50"></div>
          <div className="absolute top-2 right-2 w-3 h-3 border-t border-r border-white/50"></div>
          <div className="absolute bottom-2 left-2 w-3 h-3 border-b border-l border-white/50"></div>
          <div className="absolute bottom-2 right-2 w-3 h-3 border-b border-r border-white/50"></div>
        </div>
        <svg viewBox="0 0 400 225" className="w-full h-full relative z-10">
          <g stroke={label === 'pra' ? '#3b82f6' : '#990000'} strokeWidth="4" strokeLinecap="round" opacity="0.8">
            <line x1={hip.x} y1={hip.y} x2={knee.x} y2={knee.y} />
            <line x1={knee.x} y1={knee.y} x2={ankle.x} y2={ankle.y} />
          </g>
          <g fill="white" stroke="black" strokeWidth="1">
            <circle cx={hip.x} cy={hip.y} r="4" fill={label === 'pra' ? '#3b82f6' : '#990000'} />
            <circle cx={knee.x} cy={knee.y} r="4" fill={label === 'pra' ? '#3b82f6' : '#990000'} />
            <circle cx={ankle.x} cy={ankle.y} r="4" fill={label === 'pra' ? '#3b82f6' : '#990000'} />
          </g>
        </svg>
      </div>
      <div className="mt-3 flex justify-between items-center px-1">
        <p className="text-[10px] font-display text-white/60">{frame.kneeAngle.toFixed(1)}°</p>
        <p className="text-[8px] font-mono text-white/30 uppercase">T+{(frame.time).toFixed(2)}s</p>
      </div>
    </div>
  );
};

const FrameSequence = ({ results, label }: { results: any, label: string }) => {
  if (!results || !results.timeSeries) return null;
  return (
    <div className="premium-card p-8 bg-black/40 border-white/5 relative overflow-hidden">
      <div className="flex items-center justify-between mb-8">
        <h4 className="text-xl font-display font-black flex items-center gap-4 text-white uppercase">
          <div className={`w-3 h-3 rounded-full ${label === 'pra' ? 'bg-blue-600' : 'bg-upi-red'} animate-pulse`}></div>
          Frame Sequence: {label.toUpperCase()}
        </h4>
        <div className="text-[8px] font-black text-white/40 uppercase tracking-widest bg-white/5 px-4 py-2 rounded-xl border border-white/10">
          {results.timeSeries.length} DATAPOINTS
        </div>
      </div>
      <div className="flex overflow-x-auto gap-4 pb-4 scrollbar-hide">
        {results.timeSeries.map((frame: any, i: number) => (
          <div key={i} className="flex-shrink-0 w-32 space-y-2">
            <div className="aspect-video bg-black rounded-lg border border-white/5 relative overflow-hidden">
              {frame.frame && <img src={frame.frame} className="absolute inset-0 w-full h-full object-cover opacity-50" referrerPolicy="no-referrer" />}
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-[8px] font-black text-white/80 bg-black/50 px-1 rounded">{frame.kneeAngle.toFixed(0)}°</span>
              </div>
            </div>
            <p className="text-[8px] font-mono text-white/20 text-center uppercase">T+{(frame.time).toFixed(2)}s</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export const ResultsDisplay: React.FC<ResultsDisplayProps> = ({ praResults, pascaResults, athleteName }) => {
  if (!praResults || !pascaResults) return null;

  const getPhaseFrames = (results: any) => {
    if (!results || !results.timeSeries || results.timeSeries.length === 0) return null;
    let impactIdx = 0;
    let maxKnee = 0;
    results.timeSeries.forEach((f: any, i: number) => {
      if (f.kneeAngle > maxKnee) {
        maxKnee = f.kneeAngle;
        impactIdx = i;
      }
    });
    return {
      kuda: results.timeSeries[0],
      ancang: results.timeSeries[Math.floor(impactIdx / 2)],
      impact: results.timeSeries[impactIdx]
    };
  };

  const praPhases = getPhaseFrames(praResults);
  const pascaPhases = getPhaseFrames(pascaResults);

  const calculateFatigue = () => {
    const speedDrop = ((praResults.metrics.max_speed_ms - pascaResults.metrics.max_speed_ms) / praResults.metrics.max_speed_ms) * 100;
    const timeIncrease = ((pascaResults.metrics.execution_time - praResults.metrics.execution_time) / (praResults.metrics.execution_time || 1)) * 100;
    const score = Math.max(0, Math.min(100, (speedDrop * 2) + (timeIncrease * 1.5)));
    
    if (score > 40) return { level: 'HEAVY FATIGUE', color: 'bg-red-600', score, risk: 'EXTREME' };
    if (score > 15) return { level: 'MILD FATIGUE', color: 'bg-upi-gold', score, risk: 'MODERATE' };
    return { level: 'OPTIMAL CONDITION', color: 'bg-green-500', score, risk: 'LOW' };
  };

  const fatigue = calculateFatigue();

  const combinedData: any[] = [];
  const maxLen = Math.max(praResults.timeSeries.length, pascaResults.timeSeries.length);
  for (let i = 0; i < maxLen; i++) {
    combinedData.push({
      index: i,
      praKnee: praResults.timeSeries[i]?.kneeAngle || null,
      pascaKnee: pascaResults.timeSeries[i]?.kneeAngle || null,
    });
  }

  const MetricCard = ({ title, pra, pasca, unit = "°", inverse = false }: { title: string, pra: number, pasca: number, unit?: string, inverse?: boolean }) => {
    const diff = pasca - pra;
    const percent = ((pasca - pra) / (pra || 1)) * 100;
    const isBetter = inverse ? diff < 0 : diff > 0;
    return (
      <div className="premium-card p-6 bg-black/40 border-white/5 relative overflow-hidden group">
        <div className="relative z-10 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em]">{title}</span>
            <div className={`text-[10px] font-black px-2 py-0.5 rounded-full ${isBetter ? 'text-green-400 bg-green-400/10' : 'text-red-400 bg-red-400/10'}`}>
              {percent > 0 ? '+' : ''}{percent.toFixed(1)}%
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-[8px] font-mono text-white/20 uppercase tracking-widest">Baseline</p>
              <p className="text-2xl font-display">{pra.toFixed(1)}{unit}</p>
            </div>
            <div>
              <p className="text-[8px] font-mono text-white/20 uppercase tracking-widest">Post-Test</p>
              <p className="text-2xl font-display text-upi-red">{pasca.toFixed(1)}{unit}</p>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-12 pb-20">
      {/* Bio-Analytics Header */}
      <div className="premium-card bg-black p-12 relative overflow-hidden border-white/10 shadow-[0_0_50px_rgba(153,0,0,0.1)]">
        <div className="absolute top-0 left-0 w-full h-full cyber-grid opacity-20 pointer-events-none"></div>
        <div className="relative z-10 flex flex-col md:flex-row gap-12 items-center">
            <div className="relative">
                <div className="w-48 h-48 rounded-full border-4 border-white/5 flex items-center justify-center relative bg-black/50 shadow-inner">
                    <svg className="w-full h-full -rotate-90">
                        <circle cx="96" cy="96" r="80" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
                        <motion.circle 
                            cx="96" cy="96" r="80" fill="none" 
                            stroke="#990000" strokeWidth="8" strokeDasharray="502"
                            initial={{ strokeDashoffset: 502 }}
                            animate={{ strokeDashoffset: 502 - (502 * fatigue.score / 100) }}
                            transition={{ duration: 2, ease: "easeOut" }}
                        />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-6xl font-display font-black tracking-tighter">{fatigue.score.toFixed(0)}<span className="text-xl ml-1">%</span></span>
                        <span className="text-[8px] font-black text-white/30 uppercase tracking-[0.3em]">Fatigue Score</span>
                    </div>
                </div>
            </div>

            <div className="flex-grow space-y-4">
                <div className="flex items-center gap-3">
                    <span className="px-4 py-1 rounded-full bg-upi-red/20 border border-upi-red/40 text-upi-red text-[10px] font-black uppercase tracking-widest shadow-[0_0_15px_rgba(153,0,0,0.2)]">
                        System Assessment
                    </span>
                    <span className="px-4 py-1 rounded-full bg-white/5 border border-white/10 text-white/40 text-[10px] font-mono">
                        UID: #{Math.random().toString(36).substr(2,6).toUpperCase()}
                    </span>
                </div>
                <h2 className="text-6xl font-display font-black tracking-tighter uppercase leading-none">
                    Status: <span className="text-upi-red">{fatigue.level}</span>
                </h2>
                <div className="flex gap-8 pt-4">
                    <div>
                        <p className="text-[8px] font-black text-white/20 uppercase tracking-widest mb-1">Injury Risk</p>
                        <p className={`text-2xl font-display ${fatigue.risk === 'EXTREME' ? 'text-red-500' : 'text-green-400'}`}>{fatigue.risk}</p>
                    </div>
                    <div className="w-px h-10 bg-white/10"></div>
                    <div>
                        <p className="text-[8px] font-black text-white/20 uppercase tracking-widest mb-1">Stability Rate</p>
                        <p className="text-2xl font-display">{(100 - (pascaResults.metrics.trunk_variability * 4)).toFixed(1)}%</p>
                    </div>
                    <div className="w-px h-10 bg-white/10"></div>
                    <div>
                        <p className="text-[8px] font-black text-white/20 uppercase tracking-widest mb-1">Impact Velocity</p>
                        <p className="text-2xl font-display text-upi-red">{pascaResults.metrics.max_speed_ms.toFixed(2)} <span className="text-xs">m/s</span></p>
                    </div>
                </div>
            </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 premium-card p-8 bg-black/40 border-white/5 shadow-2xl">
            <div className="flex items-center justify-between mb-8">
                <h3 className="text-2xl font-display font-black flex items-center gap-3 uppercase text-white/90">
                    <Zap className="w-6 h-6 text-upi-red" />
                    Kinematic Dynamics
                </h3>
                <div className="flex gap-4">
                    <div className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-blue-600"></span><span className="text-[10px] font-black text-white/40 uppercase">Baseline</span></div>
                    <div className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-upi-red"></span><span className="text-[10px] font-black text-white/40 uppercase">Post-Fatigue</span></div>
                </div>
            </div>
            <div className="h-[400px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={combinedData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                        <XAxis dataKey="index" stroke="rgba(255,255,255,0.2)" fontSize={10} axisLine={false} tickLine={false} />
                        <YAxis stroke="rgba(255,255,255,0.2)" fontSize={10} axisLine={false} tickLine={false} domain={[0, 180]} />
                        <Tooltip contentStyle={{ backgroundColor: '#000', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }} itemStyle={{ color: '#fff', fontSize: '12px' }} />
                        <Line type="step" dataKey="praKnee" stroke="#2563eb" strokeWidth={3} dot={false} name="PRA" />
                        <Line type="step" dataKey="pascaKnee" stroke="#990000" strokeWidth={3} dot={false} name="PASCA" />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </div>

        <div className="lg:col-span-4 premium-card p-8 bg-black/40 border-white/5">
            <h3 className="text-xl font-display font-black mb-8 flex items-center gap-3 uppercase text-white/90">
                <Activity className="w-5 h-5 text-upi-red" />
                Phase Temporal
            </h3>
            <div className="space-y-8">
                {Object.entries(pascaResults.metrics.phases).map(([phase, range]: [string, any], i) => (
                    <div key={phase} className="space-y-2">
                        <div className="flex justify-between items-center">
                            <span className="text-[10px] font-black uppercase text-white/40 tracking-widest">{phase}</span>
                            <span className="text-[10px] font-mono text-upi-red">{(range[1] - range[0]).toFixed(3)} s</span>
                        </div>
                        <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                            <motion.div 
                                initial={{ width: 0 }}
                                whileInView={{ width: '100%' }}
                                transition={{ duration: 1, delay: i * 0.1 }}
                                className="h-full bg-upi-red/40"
                            />
                        </div>
                    </div>
                ))}
            </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard title="Peak Velocity" pra={praResults.metrics.max_speed_ms} pasca={pascaResults.metrics.max_speed_ms} unit=" m/s" />
        <MetricCard title="Execution Delay" pra={praResults.metrics.execution_time} pasca={pascaResults.metrics.execution_time} unit=" s" inverse={true} />
        <MetricCard title="Impact Extension" pra={praResults.metrics.knee_impact} pasca={pascaResults.metrics.knee_impact} unit="°" />
        <MetricCard title="Trunk Instability" pra={praResults.metrics.trunk_variability} pasca={pascaResults.metrics.trunk_variability} unit="°" inverse={true} />
      </div>

      {/* Methodology and Comparison Stills */}
      <div className="grid grid-cols-1 gap-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
                <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-white/20 text-center">Baseline Kinematic Stills</h4>
                <div className="grid grid-cols-3 gap-4">
                    <FrameView frame={praPhases?.kuda} label="pra" title="Base" />
                    <FrameView frame={praPhases?.ancang} label="pra" title="Swing" />
                    <FrameView frame={praPhases?.impact} label="pra" title="Impact" />
                </div>
            </div>
            <div className="space-y-4">
                <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-upi-red/40 text-center">Post-Fatigue Kinematic Stills</h4>
                <div className="grid grid-cols-3 gap-4">
                    <FrameView frame={pascaPhases?.kuda} label="pasca" title="Base" />
                    <FrameView frame={pascaPhases?.ancang} label="pasca" title="Swing" />
                    <FrameView frame={pascaPhases?.impact} label="pasca" title="Impact" />
                </div>
            </div>
        </div>
        
        <MethodologySection />
        
        <FrameSequence results={praResults} label="pra" />
        <FrameSequence results={pascaResults} label="pasca" />
      </div>
    </div>
  );
};
