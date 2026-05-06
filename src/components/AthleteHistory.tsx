import React, { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { motion, AnimatePresence } from 'motion/react';
import { History, User, Calendar, Activity, Download, ChevronDown, ChevronUp, Database, Zap, FileJson } from 'lucide-react';
import * as XLSX from 'xlsx';

export const AthleteHistory: React.FC = () => {
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<number | null>(null);

  useEffect(() => {
    fetch('/api/history')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setHistory(data);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error("HISTORY_QUERY_FAIL:", err);
        setLoading(false);
      });
  }, []);

  const exportToExcel = () => {
    const dataToExport = history.map(item => ({
      'Timestamp': format(new Date(item.date), 'yyyy-MM-dd HH:mm:ss'),
      'Subject ID': item.athlete_id,
      'Name': item.athlete_name,
      'Protocol': item.condition.toUpperCase(),
      'Trial': item.trial,
      'Max Speed (m/s)': item.metrics?.max_speed_ms?.toFixed(3),
      'Exc Time (s)': item.metrics?.execution_time?.toFixed(3),
      'Knee impact (deg)': item.metrics?.knee_impact?.toFixed(1),
      'Hip impact (deg)': item.metrics?.hip_impact?.toFixed(1),
      'Trunk Var (deg)': item.metrics?.trunk_variability?.toFixed(2),
    }));

    const ws = XLSX.utils.json_to_sheet(dataToExport);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Kinematic_Dataset");
    XLSX.writeFile(wb, `UPI_SILAT_DATASET_${format(new Date(), 'yyyyMMdd_HHmm')}.xlsx`);
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center p-32 space-y-8">
        <div className="w-16 h-16 border-4 border-upi-red border-t-transparent rounded-full animate-spin"></div>
        <p className="text-[10px] font-black text-white/20 uppercase tracking-[0.5em]">Syncing Central Database</p>
    </div>
  );

  return (
    <div className="space-y-12">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 pb-12 border-b border-white/5">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-upi-red/10 border border-upi-red/20 rounded-full">
            <Database className="w-3 h-3 text-upi-red" />
            <span className="text-[10px] font-black text-upi-red uppercase tracking-widest">Master Archive</span>
          </div>
          <h2 className="text-6xl font-display font-black tracking-tighter uppercase leading-none">
            Kinematic <span className="text-upi-red">Registry</span>
          </h2>
          <p className="text-white/40 text-sm max-w-xl font-medium tracking-wide">Historical archive of biomechanical trials and fatigue assessment protocols for Pencak Silat athletes.</p>
        </div>
        <div className="flex gap-4">
            <button 
                onClick={() => {}} 
                className="px-8 py-4 bg-white/5 border border-white/10 text-white rounded-2xl font-display font-black uppercase tracking-widest hover:bg-white/10 transition-all flex items-center gap-3 active:scale-95"
            >
                <FileJson className="w-5 h-5 text-white/50" /> JSON Export
            </button>
            <button 
                onClick={exportToExcel}
                className="px-8 py-4 bg-white text-black rounded-2xl font-display font-black uppercase tracking-widest hover:bg-upi-red hover:text-white transition-all flex items-center gap-3 shadow-xl active:scale-95"
            >
                <Download className="w-5 h-5" /> Dataset (CSV)
            </button>
        </div>
      </div>

      {/* Registry List */}
      <div className="grid grid-cols-1 gap-6">
        <AnimatePresence>
            {history.map((item, idx) => (
            <motion.div 
                key={item.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="premium-card bg-black/40 border-white/5 group hover:border-upi-red/30"
            >
                <div 
                    className="p-8 cursor-pointer flex items-center justify-between transition-colors"
                    onClick={() => setExpandedId(expandedId === item.id ? null : item.id)}
                >
                    <div className="flex flex-wrap items-center gap-12">
                        <div className="flex items-center gap-6">
                            <div className="w-16 h-16 bg-white/5 rounded-[20px] flex items-center justify-center text-white/20 group-hover:bg-upi-red/20 group-hover:text-upi-red transition-all border border-white/5">
                                <User className="w-8 h-8" />
                            </div>
                            <div>
                                <p className="text-[8px] font-black text-white/20 uppercase tracking-widest mb-1">Subject Name</p>
                                <p className="text-2xl font-display font-black tracking-tight">{item.athlete_name}</p>
                            </div>
                        </div>

                        <div>
                            <p className="text-[8px] font-black text-white/20 uppercase tracking-widest mb-1">Condition</p>
                            <span className={`inline-flex items-center px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${item.condition === 'pra' ? 'bg-blue-600/10 text-blue-400 border-blue-500/20' : 'bg-upi-red/10 text-upi-red border-upi-red/20'}`}>
                                {item.condition.toUpperCase()} KELELAHAN
                            </span>
                        </div>

                        <div className="hidden lg:block">
                            <p className="text-[8px] font-black text-white/20 uppercase tracking-widest mb-1">Session Date</p>
                            <div className="flex items-center gap-2 text-white/60">
                                <Calendar className="w-3 h-3" />
                                <span className="text-sm font-mono">{format(new Date(item.date), 'dd MMM yyyy')}</span>
                            </div>
                        </div>

                        <div>
                            <p className="text-[8px] font-black text-white/20 uppercase tracking-widest mb-1">Peak Velocity</p>
                            <div className="flex items-baseline gap-1">
                                <span className="text-2xl font-display font-black text-upi-red">{item.metrics?.max_speed_ms?.toFixed(2)}</span>
                                <span className="text-[10px] font-mono text-white/20">m/s</span>
                            </div>
                        </div>
                    </div>

                    <div className={`${expandedId === item.id ? 'text-upi-red' : 'text-white/20'} transition-colors`}>
                        {expandedId === item.id ? <ChevronUp className="w-8 h-8" /> : <ChevronDown className="w-8 h-8" />}
                    </div>
                </div>

                <AnimatePresence>
                {expandedId === item.id && (
                    <motion.div 
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="px-8 pb-10 pt-4 border-t border-white/5 bg-upi-red/[0.02]"
                    >
                        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-10">
                            {[
                                { label: 'Knee Impact', val: item.metrics?.knee_impact, unit: '°' },
                                { label: 'Hip Impact', val: item.metrics?.hip_impact, unit: '°' },
                                { label: 'Trunk Variation', val: item.metrics?.trunk_variability, unit: '°' },
                                { label: 'Execution Time', val: item.metrics?.execution_time, unit: 's' },
                                { label: 'Trial Sequence', val: `#${item.trial}`, unit: '' },
                            ].map((met, i) => (
                                <div key={i} className="space-y-1">
                                    <p className="text-[8px] font-black text-white/20 uppercase tracking-[0.2em]">{met.label}</p>
                                    <p className="text-3xl font-display font-black text-white/80">
                                        {typeof met.val === 'number' ? met.val.toFixed(2) : met.val}{met.unit}
                                    </p>
                                </div>
                            ))}
                        </div>
                        
                        <div className="mt-8 pt-8 border-t border-white/5 flex items-center justify-between">
                            <div className="flex items-center gap-6">
                                <div className="text-[8px] font-mono text-white/10 uppercase tracking-widest">Hash ID: {btoa(item.id.toString()).substr(0,12)}</div>
                                <div className="text-[8px] font-mono text-white/10 uppercase tracking-widest">Engine: CV_KINEMATIC_V2.0</div>
                            </div>
                            <button className="text-[10px] font-black text-upi-red uppercase tracking-widest hover:underline flex items-center gap-2">
                                <Zap className="w-3 h-3" /> Re-Scan Dataset
                            </button>
                        </div>
                    </motion.div>
                )}
                </AnimatePresence>
            </motion.div>
            ))}
        </AnimatePresence>
      </div>

      {history.length === 0 && (
        <div className="text-center py-32 premium-card border-dashed border-white/10 bg-black/40">
            <History className="w-16 h-16 text-white/5 mx-auto mb-6" />
            <p className="text-2xl font-display font-black text-white/20 uppercase tracking-widest">No Records Found</p>
            <p className="text-[10px] font-mono text-white/10 mt-2">Database is currently empty. Run a new analysis to begin data population.</p>
        </div>
      )}
    </div>
  );
};
