import React, { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { motion } from 'motion/react';
import { History, User, Calendar, Activity, Download, ChevronDown, ChevronUp } from 'lucide-react';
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
        } else {
          console.error("History data is not an array:", data);
          setHistory([]);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to fetch history:", err);
        setHistory([]);
        setLoading(false);
      });
  }, []);

  const exportToExcel = () => {
    const dataToExport = history.map(item => ({
      'Tanggal': format(new Date(item.date), 'dd/MM/yyyy HH:mm'),
      'ID Atlet': item.athlete_id,
      'Nama Atlet': item.athlete_name,
      'Kondisi': item.condition === 'pra' ? 'Pra-Kelelahan' : 'Pasca-Kelelahan',
      'Trial': item.trial,
      'Knee Kuda-Kuda (°)': item.knee_kuda?.toFixed(2),
      'Hip Kuda-Kuda (°)': item.hip_kuda?.toFixed(2),
      'Knee Ancang-Ancang (°)': item.knee_ancang?.toFixed(2),
      'Hip Ancang-Ancang (°)': item.hip_ancang?.toFixed(2),
      'Vel Knee Ancang (°/s)': item.vel_knee_ancang?.toFixed(2),
      'Vel Hip Ancang (°/s)': item.vel_hip_ancang?.toFixed(2),
      'Hip Abd Dominan (°)': item.hip_abd_dom?.toFixed(2),
      'Hip Abd Non-Dom (°)': item.hip_abd_non?.toFixed(2),
      'Vel Knee Impact (°/s)': item.vel_knee_impact?.toFixed(2),
    }));

    const ws = XLSX.utils.json_to_sheet(dataToExport);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Riwayat Analisis");
    XLSX.writeFile(wb, `SilatKick_History_${format(new Date(), 'yyyyMMdd_HHmm')}.xlsx`);
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center p-20 space-y-4">
      <div className="w-12 h-12 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
      <p className="font-medium text-slate-500">Memuat riwayat...</p>
    </div>
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b-2 border-slate-200 pb-8">
        <div>
          <h2 className="text-7xl font-display tracking-tighter text-upi-red leading-none">
            RIWAYAT <span className="text-upi-gold block md:inline">ANALISIS</span>
          </h2>
          <div className="flex items-center gap-3 mt-4">
            <div className="h-1 w-12 bg-upi-red"></div>
            <p className="text-sm text-slate-500 font-black uppercase tracking-widest">Database Performa Atlet</p>
          </div>
        </div>
        <button 
          onClick={exportToExcel}
          className="action-button !py-4 !px-10"
        >
          <Download className="w-5 h-5" /> EXPORT EXCEL
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {history.map((item, idx) => (
          <motion.div 
            key={item.id}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: (idx % 5) * 0.05 }}
            className="premium-card overflow-hidden"
          >
            <div 
              className="p-6 cursor-pointer flex items-center justify-between"
              onClick={() => setExpandedId(expandedId === item.id ? null : item.id)}
            >
              <div className="flex flex-wrap items-center gap-8">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-upi-gold rounded-xl flex items-center justify-center text-upi-red shadow-lg">
                    <User className="w-8 h-8" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Atlet</p>
                    <p className="text-xl font-bold text-slate-900">{item.athlete_name}</p>
                  </div>
                </div>

                <div className="hidden sm:block">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Kondisi</p>
                  <span className={`inline-flex items-center px-4 py-1 rounded-full text-xs font-bold mt-1 shadow-lg ${item.condition === 'pra' ? 'bg-blue-600 text-white' : 'bg-upi-red text-white'}`}>
                    {item.condition === 'pra' ? 'Pra-Kelelahan' : 'Pasca-Kelelahan'}
                  </span>
                </div>

                <div className="hidden md:block">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Tanggal</p>
                  <p className="font-bold text-slate-600">{format(new Date(item.date), 'dd MMM yyyy')}</p>
                </div>

                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Vel Impact</p>
                  <p className="text-xl font-black text-upi-red">{item.vel_knee_impact?.toFixed(1)} °/s</p>
                </div>
              </div>

              <div className="text-slate-300">
                {expandedId === item.id ? <ChevronUp /> : <ChevronDown />}
              </div>
            </div>

            {expandedId === item.id && (
              <motion.div 
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                className="px-6 pb-8 pt-4 border-t border-slate-100 bg-slate-50/50"
              >
                <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                  <div className="space-y-4">
                    <h4 className="font-display text-upi-red text-xl uppercase tracking-widest">Kuda-Kuda</h4>
                    <div>
                      <p className="text-xs font-bold text-slate-400">Knee Kuda</p>
                      <p className="text-2xl font-black text-slate-900">{item.knee_kuda?.toFixed(1)}°</p>
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-400">Hip Kuda</p>
                      <p className="text-2xl font-black text-slate-900">{item.hip_kuda?.toFixed(1)}°</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h4 className="font-display text-upi-red text-xl uppercase tracking-widest">Ancang-Ancang</h4>
                    <div>
                      <p className="text-xs font-bold text-slate-400">Knee Ancang</p>
                      <p className="text-2xl font-black text-slate-900">{item.knee_ancang?.toFixed(1)}°</p>
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-400">Vel Knee</p>
                      <p className="text-2xl font-black text-slate-900">{item.vel_knee_ancang?.toFixed(1)} °/s</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h4 className="font-display text-upi-red text-xl uppercase tracking-widest">Impact</h4>
                    <div>
                      <p className="text-xs font-bold text-slate-400">Hip Abd Dom</p>
                      <p className="text-2xl font-black text-slate-900">{item.hip_abd_dom?.toFixed(1)}°</p>
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-400">Vel Impact</p>
                      <p className="text-2xl font-black text-slate-900">{item.vel_knee_impact?.toFixed(1)} °/s</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h4 className="font-display text-upi-red text-xl uppercase tracking-widest">Lainnya</h4>
                    <div>
                      <p className="text-xs font-bold text-slate-400">Trial</p>
                      <p className="text-2xl font-black text-slate-900">#{item.trial}</p>
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-400">Validitas</p>
                      <p className="text-2xl font-black text-slate-900">{(item.valid_ratio * 100).toFixed(0)}%</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </motion.div>
        ))}
      </div>

      {history.length === 0 && (
        <div className="text-center py-20 bg-white border-2 border-dashed border-slate-200 rounded-3xl">
          <p className="text-2xl font-bold text-slate-300">Belum ada data analisis yang tersimpan.</p>
        </div>
      )}
    </div>
  );
};
