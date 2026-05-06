import React, { useState, useRef, useEffect } from 'react';
import { Pose, Results } from '@mediapipe/pose';
import { Camera } from '@mediapipe/camera_utils';
import { CameraIcon, ScannerIcon, TargetIcon } from './Icons';
import { motion, AnimatePresence } from 'motion/react';
import { Loader2, CheckCircle2, AlertCircle, Activity, Play, Upload } from 'lucide-react';

interface VideoProcessorProps {
  onComplete: (metrics: any, timeSeries: any[]) => void;
  athleteId: string;
  athleteName: string;
  condition: string;
  trial: number;
  label: string;
}

export const VideoProcessor: React.FC<VideoProcessorProps> = ({ onComplete, athleteId, athleteName, condition, trial, label }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [isDone, setIsDone] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const calculateAngle = (a: any, b: any, c: any) => {
    const radians = Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(a.y - b.y, a.x - b.x);
    let angle = Math.abs((radians * 180.0) / Math.PI);
    if (angle > 180.0) angle = 360 - angle;
    return angle;
  };

  const processVideo = async () => {
    if (!videoFile) return;
    setIsProcessing(true);
    setError(null);
    setProgress(0);

    const pose = new Pose({
      locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}`,
    });

    pose.setOptions({
      modelComplexity: 1,
      smoothLandmarks: true,
      minDetectionConfidence: 0.5,
      minTrackingConfidence: 0.5,
    });

    const timeSeries: any[] = [];
    const video = document.createElement('video');
    video.src = URL.createObjectURL(videoFile);
    video.muted = true;
    
    await new Promise((resolve) => {
      video.onloadedmetadata = () => {
        video.currentTime = 0;
        resolve(null);
      };
    });

    const duration = video.duration;
    const fps = 30;
    const totalFrames = Math.floor(duration * fps);
    let processedFrames = 0;

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    pose.onResults((results: Results) => {
      if (results.poseLandmarks) {
        const landmarks = results.poseLandmarks;
        
        // Right side (Dominant assumption)
        const rShoulder = landmarks[12];
        const rHip = landmarks[24];
        const rKnee = landmarks[26];
        const rAnkle = landmarks[28];
        const rToe = landmarks[32]; // Foot index
        
        // Left side
        const lShoulder = landmarks[11];
        const lHip = landmarks[23];
        const lKnee = landmarks[25];
        const lAnkle = landmarks[27];

        if (rHip.visibility! > 0.5 && rKnee.visibility! > 0.5 && rAnkle.visibility! > 0.5) {
          const kneeAngle = calculateAngle(rHip, rKnee, rAnkle);
          const hipAngle = calculateAngle(rShoulder, rHip, rKnee);
          
          // Trunk angle (Stability)
          const trunkAngle = calculateAngle({x: rShoulder.x, y: rShoulder.y - 0.1}, rShoulder, rHip);
          
          // Abduction calculation (simplified: angle between vertical and thigh)
          const hipAbdDom = calculateAngle({x: rHip.x, y: rHip.y - 0.1}, rHip, rKnee);
          const hipAbdNon = calculateAngle({x: lHip.x, y: lHip.y - 0.1}, lHip, lKnee);

          // Capture frame
          canvas.width = 320; // Small size for performance
          canvas.height = (video.videoHeight / video.videoWidth) * 320;
          ctx?.drawImage(video, 0, 0, canvas.width, canvas.height);
          const frameBase64 = canvas.toDataURL('image/jpeg', 0.5);

          timeSeries.push({
            time: video.currentTime,
            kneeAngle: parseFloat(kneeAngle.toFixed(2)),
            hipAngle: parseFloat(hipAngle.toFixed(2)),
            trunkAngle: parseFloat(trunkAngle.toFixed(2)),
            hipAbdDom: parseFloat(hipAbdDom.toFixed(2)),
            hipAbdNon: parseFloat(hipAbdNon.toFixed(2)),
            toePos: { x: rToe.x, y: rToe.y },
            kneePos: { x: rKnee.x, y: rKnee.y },
            hipPos: { x: rHip.x, y: rHip.y },
            frame: frameBase64,
          });
        }
      }
      processedFrames++;
      setProgress(Math.round((processedFrames / totalFrames) * 100));
    });

    for (let i = 0; i < totalFrames; i++) {
      video.currentTime = i / fps;
      await new Promise((resolve) => {
        video.onseeked = async () => {
          await pose.send({ image: video });
          resolve(null);
        };
      });
    }

    if (timeSeries.length < 10) {
      setError("Pose-nya susah kebaca 😅 coba side view & cahaya terang");
      setIsProcessing(false);
      return;
    }

    // 1. Calculate Joint Velocities (Pixel/S)
    const timeSeriesWithVelocities = timeSeries.map((t, i) => {
      if (i === 0) return { ...t, toeSpeed: 0, kneeSpeed: 0, hipSpeed: 0 };
      const prev = timeSeries[i-1];
      const dt = t.time - prev.time;
      
      const getDist = (p1: any, p2: any) => Math.sqrt(Math.pow(p1.x - p2.x, 2) + Math.pow(p1.y - p2.y, 2));
      
      const toeDist = getDist(t.toePos, prev.toePos);
      const kneeDist = getDist(t.kneePos, prev.kneePos);
      const hipDist = getDist(t.hipPos, prev.hipPos);
      
      return { 
        ...t, 
        toeSpeed: dt > 0 ? toeDist / dt : 0,
        kneeSpeed: dt > 0 ? kneeDist / dt : 0,
        hipSpeed: dt > 0 ? hipDist / dt : 0
      };
    });

    // 2. Identify Impact (Max Extension during high speed)
    let impactIdx = 0;
    let maxExt = 0;
    timeSeriesWithVelocities.forEach((t, i) => {
      if (t.kneeAngle > maxExt && t.toeSpeed > 0.5) {
        maxExt = t.kneeAngle;
        impactIdx = i;
      }
    });

    // 3. Identify Start (When speed starts increasing significantly before impact)
    let startIdx = 0;
    for (let i = impactIdx; i >= 0; i--) {
      if (timeSeriesWithVelocities[i].toeSpeed < 0.1) {
        startIdx = i;
        break;
      }
    }

    // 4. Identify Recovery (When speed drops after impact)
    let recoveryIdx = timeSeriesWithVelocities.length - 1;
    for (let i = impactIdx; i < timeSeriesWithVelocities.length; i++) {
      if (timeSeriesWithVelocities[i].toeSpeed < 0.2 && i > impactIdx + 5) {
        recoveryIdx = i;
        break;
      }
    }

    // 5. Kinematic Calculations
    const executionTime = timeSeriesWithVelocities[impactIdx].time - timeSeriesWithVelocities[startIdx].time;
    
    // Scale factor for m/s
    const scaleFactor = 1.7 / 0.6; 

    // Swing Phase Metrics
    const swingFrames = timeSeriesWithVelocities.slice(startIdx, impactIdx + 1);
    
    const avgKneeVel = (swingFrames.reduce((a, b) => a + b.kneeSpeed, 0) / swingFrames.length) * scaleFactor;
    const avgHipVel = (swingFrames.reduce((a, b) => a + b.hipSpeed, 0) / swingFrames.length) * scaleFactor;
    const impactKneeVel = timeSeriesWithVelocities[impactIdx].kneeSpeed * scaleFactor;

    // Trunk Stability
    const trunkAngles = swingFrames.map(f => f.trunkAngle);
    const avgTrunk = trunkAngles.reduce((a, b) => a + b, 0) / trunkAngles.length;
    const trunkVariability = Math.sqrt(trunkAngles.map(x => Math.pow(x - avgTrunk, 2)).reduce((a, b) => a + b, 0) / trunkAngles.length);

    // Kuda-kuda (Initial state)
    const kudaKudaFrames = timeSeriesWithVelocities.slice(0, Math.max(1, startIdx));
    const kneeKuda = kudaKudaFrames.reduce((a, b) => a + b.kneeAngle, 0) / kudaKudaFrames.length;
    const hipKuda = kudaKudaFrames.reduce((a, b) => a + b.hipAngle, 0) / kudaKudaFrames.length;

    // Ancang-ancang (Mid swing)
    const ancangIdx = Math.floor((startIdx + impactIdx) / 2);
    const kneeAncang = timeSeriesWithVelocities[ancangIdx].kneeAngle;

    const metrics = {
      knee_kuda: kneeKuda,
      hip_kuda: hipKuda,
      knee_impact: timeSeriesWithVelocities[impactIdx].kneeAngle,
      hip_impact: timeSeriesWithVelocities[impactIdx].hipAngle,
      knee_ancang: kneeAncang,
      avg_vel_knee: avgKneeVel,
      avg_vel_hip: avgHipVel,
      impact_vel_knee: impactKneeVel,
      max_speed_ms: timeSeriesWithVelocities[impactIdx].toeSpeed * scaleFactor,
      execution_time: executionTime,
      trunk_variability: trunkVariability,
      hip_abd_dom: timeSeriesWithVelocities[impactIdx].hipAbdDom,
      hip_abd_non: timeSeriesWithVelocities[impactIdx].hipAbdNon,
      phases: {
        start: timeSeriesWithVelocities[startIdx].time,
        impact: timeSeriesWithVelocities[impactIdx].time,
        recovery: timeSeriesWithVelocities[recoveryIdx].time
      }
    };

    // Save to server
    try {
      const finalAthleteId = athleteId || `ATLET-${Math.random().toString(36).substr(2, 9)}`;
      const finalAthleteName = athleteName || "Atlet Anonim";

      // First ensure athlete exists
      await fetch('/api/athletes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: finalAthleteId, name: finalAthleteName }),
      });

      // Save session
      await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          athlete_id: finalAthleteId,
          condition,
          trial,
          date: new Date().toISOString(),
          metrics,
          timeSeries,
        }),
      });

      setIsDone(true);
      onComplete(metrics, timeSeries);
    } catch (err) {
      setError("Gagal menyimpan data ke server.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setVideoFile(e.target.files[0]);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-3">
          <div className={`w-3 h-3 rounded-full ${condition === 'pra' ? 'bg-blue-500' : 'bg-upi-red'} animate-pulse shadow-[0_0_10px_rgba(153,0,0,0.2)]`}></div>
          <h4 className="text-xl font-display text-slate-900 uppercase tracking-tight">Kondisi {condition.toUpperCase()}</h4>
        </div>
        {isDone && <CheckCircle2 className="w-5 h-5 text-grass" />}
      </div>

      <div 
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            setVideoFile(e.dataTransfer.files[0]);
            setIsDone(false);
          }
        }}
        onClick={() => fileInputRef.current?.click()}
        className={`relative aspect-video rounded-2xl border-2 border-dashed transition-all duration-500 cursor-pointer overflow-hidden group
          ${isDragging ? 'border-upi-red bg-upi-red/5 scale-[0.98]' : 'border-slate-200 bg-slate-50 hover:border-upi-red/30 hover:bg-slate-100'}
          ${isProcessing ? 'border-upi-red/50 bg-upi-red/5' : ''}
          ${isDone ? 'border-grass/50 bg-grass/5' : ''}
        `}
      >
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleFileChange}
          className="hidden" 
          accept="video/*"
        />

        {/* HUD Corners */}
        <div className="absolute top-4 left-4 w-8 h-8 border-t-2 border-l-2 border-slate-300/50 group-hover:border-upi-red/40 transition-colors z-30"></div>
        <div className="absolute top-4 right-4 w-8 h-8 border-t-2 border-r-2 border-slate-300/50 group-hover:border-upi-red/40 transition-colors z-30"></div>
        <div className="absolute bottom-4 left-4 w-8 h-8 border-b-2 border-l-2 border-slate-300/50 group-hover:border-upi-red/40 transition-colors z-30"></div>
        <div className="absolute bottom-4 right-4 w-8 h-8 border-b-2 border-r-2 border-slate-300/50 group-hover:border-upi-red/40 transition-colors z-30"></div>

        {/* HUD Decorative Elements */}
        <div className="absolute top-1/2 left-4 -translate-y-1/2 w-1 h-12 bg-slate-200/30 rounded-full z-30"></div>
        <div className="absolute top-1/2 right-4 -translate-y-1/2 w-1 h-12 bg-slate-200/30 rounded-full z-30"></div>

        <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center relative z-20">
          <AnimatePresence mode="wait">
            {isDone ? (
              <motion.div 
                key="completed"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-4"
              >
                <div className="w-24 h-24 bg-grass/20 rounded-full flex items-center justify-center mx-auto border border-grass/30 relative">
                  <div className="absolute inset-0 border border-grass/20 rounded-full animate-ping"></div>
                  <CheckCircle2 className="w-12 h-12 text-grass" />
                </div>
                <div>
                  <p className="text-sm font-black text-grass uppercase tracking-widest neon-text-grass">Analisis Selesai</p>
                  <p className="text-[10px] font-medium text-slate-500 uppercase tracking-[0.2em] mt-2">Data Kinematika Tersimpan</p>
                </div>
              </motion.div>
            ) : isProcessing ? (
              <motion.div 
                key="processing"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="w-full max-w-xs space-y-8"
              >
                <div className="relative w-32 h-32 mx-auto">
                  <ScannerIcon className="absolute inset-0 w-full h-full text-upi-red/20" />
                  <motion.div 
                    animate={{ rotate: 360 }}
                    transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                    className="absolute inset-0 border-2 border-upi-red/30 border-t-transparent rounded-full"
                  />
                  <motion.div 
                    animate={{ rotate: -360 }}
                    transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
                    className="absolute inset-4 border border-upi-gold/20 border-b-transparent rounded-full border-dashed"
                  />
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-3xl font-display font-black text-upi-red">{Math.round(progress)}%</span>
                    <span className="text-[8px] font-mono text-slate-400 uppercase tracking-tighter">Processing</span>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between items-center text-[8px] font-mono text-slate-400 uppercase tracking-widest">
                    <span>Neural Link</span>
                    <span className="text-upi-red">Active</span>
                  </div>
                  <div className="h-1 w-full bg-slate-200/50 rounded-full overflow-hidden border border-slate-300/20">
                    <motion.div 
                      className="h-full bg-upi-red"
                      initial={{ width: 0 }}
                      animate={{ width: `${progress}%` }}
                    />
                  </div>
                  <div className="flex justify-between items-center text-[8px] font-mono text-slate-400 uppercase tracking-widest">
                    <span>Frame {Math.floor(progress * 1.2)}</span>
                    <span>30 FPS</span>
                  </div>
                </div>
              </motion.div>
            ) : videoFile ? (
              <motion.div 
                key="ready"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <div className="w-24 h-24 bg-upi-red/10 rounded-3xl flex items-center justify-center mx-auto border border-upi-red/20 relative group-hover:scale-105 transition-transform">
                  <div className="absolute inset-0 border border-upi-red/10 rounded-3xl animate-pulse"></div>
                  <Play className="w-12 h-12 text-upi-red" />
                </div>
                <div>
                  <p className="text-sm font-black text-slate-900 uppercase tracking-widest truncate max-w-[240px]">{videoFile.name}</p>
                  <p className="text-[10px] font-medium text-upi-red uppercase tracking-[0.2em] mt-2">Siap Untuk Analisis</p>
                </div>
              </motion.div>
            ) : (
              <motion.div 
                key="idle"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-8"
              >
                <div className="relative">
                  <div className="w-24 h-24 bg-white rounded-3xl flex items-center justify-center mx-auto group-hover:scale-110 group-hover:bg-upi-red/10 transition-all duration-500 border border-slate-200 shadow-sm relative z-10">
                    <Upload className="w-12 h-12 text-slate-300 group-hover:text-upi-red transition-colors" />
                  </div>
                  <TargetIcon className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 text-slate-100 group-hover:text-upi-red/5 transition-colors" />
                </div>
                <div>
                  <p className="text-sm font-black text-slate-900 uppercase tracking-widest">Input Video {label.toUpperCase()}</p>
                  <p className="text-[10px] font-medium text-slate-400 uppercase tracking-[0.2em] mt-2">Drag & Drop File Disini</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Scan line effect during processing */}
        {isProcessing && (
          <div className="scanning-bar"></div>
        )}
      </div>

      {error && (
        <motion.div 
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2 text-coral text-[10px] font-black uppercase tracking-widest bg-coral/10 p-3 rounded-lg border border-coral/20"
        >
          <AlertCircle className="w-4 h-4" />
          {error}
        </motion.div>
      )}

      {!isDone && !isProcessing && videoFile && (
        <button 
          onClick={processVideo}
          className="gold-button w-full py-4 text-lg rounded-xl flex items-center justify-center gap-3"
        >
          <Play className="w-5 h-5" /> MULAI ANALISIS
        </button>
      )}
    </div>
  );
};
