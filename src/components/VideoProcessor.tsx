import React, { useState, useRef, useEffect } from 'react';
import { Pose, Results } from '@mediapipe/pose';
import { Camera } from '@mediapipe/camera_utils';
import { CameraIcon, ScannerIcon, TargetIcon } from './Icons';
import { motion, AnimatePresence } from 'motion/react';
import { Loader2, CheckCircle2, AlertCircle, Activity, Play, Upload, Zap, Cpu, Monitor, Target, FileJson } from 'lucide-react';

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
  const [status, setStatus] = useState<string>('IDLE');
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
    setStatus('POSE DETECTION');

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
        const rToe = landmarks[32]; 
        
        // Left side
        const lShoulder = landmarks[11];
        const lHip = landmarks[23];
        const lKnee = landmarks[25];
        const lAnkle = landmarks[27];

        if (rHip.visibility! > 0.5 && rKnee.visibility! > 0.5 && rAnkle.visibility! > 0.5) {
          const kneeAngle = calculateAngle(rHip, rKnee, rAnkle);
          const hipAngle = calculateAngle(rShoulder, rHip, rKnee);
          const trunkAngle = calculateAngle({x: rShoulder.x, y: rShoulder.y - 0.1}, rShoulder, rHip);
          const hipAbdDom = calculateAngle({x: rHip.x, y: rHip.y - 0.1}, rHip, rKnee);
          const hipAbdNon = calculateAngle({x: lHip.x, y: lHip.y - 0.1}, lHip, lKnee);

          canvas.width = 320; 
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
      const currentProgress = (processedFrames / totalFrames) * 100;
      setProgress(Math.round(currentProgress));
      
      if (currentProgress > 40 && status === 'POSE DETECTION') setStatus('MOTION TRACKING');
      if (currentProgress > 70 && status === 'MOTION TRACKING') setStatus('FEATURE EXTRACTION');
      if (currentProgress > 90 && status === 'FEATURE EXTRACTION') setStatus('FATIGUE ANALYSIS');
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
      setError("Analysis Failed: Low pose visibility (min 10 frames req). Check lighting/angle.");
      setIsProcessing(false);
      return;
    }

    // 1. Calculate Joint Velocities
    const timeSeriesWithVelocities = timeSeries.map((t, i) => {
      if (i === 0) return { ...t, toeSpeed: 0, kneeSpeed: 0, hipSpeed: 0 };
      const prev = timeSeries[i-1];
      const dt = t.time - prev.time;
      const getDist = (p1: any, p2: any) => Math.sqrt(Math.pow(p1.x - p2.x, 2) + Math.pow(p1.y - p2.y, 2));
      const toeDist = getDist(t.toePos, prev.toePos);
      return { ...t, toeSpeed: dt > 0 ? toeDist / dt : 0 };
    });

    let impactIdx = 0;
    let maxExt = 0;
    timeSeriesWithVelocities.forEach((t, i) => {
      if (t.kneeAngle > maxExt && t.toeSpeed > 0.5) {
        maxExt = t.kneeAngle;
        impactIdx = i;
      }
    });

    let startIdx = 0;
    for (let i = impactIdx; i >= 0; i--) {
      if (timeSeriesWithVelocities[i].toeSpeed < 0.1) {
        startIdx = i;
        break;
      }
    }

    let recoveryIdx = timeSeriesWithVelocities.length - 1;
    for (let i = impactIdx; i < timeSeriesWithVelocities.length; i++) {
      if (timeSeriesWithVelocities[i].toeSpeed < 0.2 && i > impactIdx + 5) {
        recoveryIdx = i;
        break;
      }
    }

    const executionTime = timeSeriesWithVelocities[impactIdx].time - timeSeriesWithVelocities[startIdx].time;
    const scaleFactor = 1.7 / 0.6; 
    const swingFrames = timeSeriesWithVelocities.slice(startIdx, impactIdx + 1);
    const trunkAngles = swingFrames.map(f => f.trunkAngle);
    const avgTrunk = trunkAngles.reduce((a, b) => a + b, 0) / trunkAngles.length;
    const trunkVariability = Math.sqrt(trunkAngles.map(x => Math.pow(x - avgTrunk, 2)).reduce((a, b) => a + b, 0) / trunkAngles.length);

    const metrics = {
      knee_kuda: timeSeriesWithVelocities[0].kneeAngle,
      hip_kuda: timeSeriesWithVelocities[0].hipAngle,
      knee_impact: timeSeriesWithVelocities[impactIdx].kneeAngle,
      hip_impact: timeSeriesWithVelocities[impactIdx].hipAngle,
      knee_ancang: timeSeriesWithVelocities[Math.floor((startIdx + impactIdx) / 2)].kneeAngle,
      avg_vel_knee: (swingFrames.reduce((a, b) => a + (b.kneeAngle || 0), 0) / swingFrames.length) * 0.1, // Proxy for speed
      avg_vel_hip: (swingFrames.reduce((a, b) => a + (b.hipAngle || 0), 0) / swingFrames.length) * 0.1,
      impact_vel_knee: timeSeriesWithVelocities[impactIdx].toeSpeed * scaleFactor,
      max_speed_ms: timeSeriesWithVelocities[impactIdx].toeSpeed * scaleFactor,
      execution_time: executionTime,
      trunk_variability: trunkVariability,
      hip_abd_dom: timeSeriesWithVelocities[impactIdx].hipAbdDom,
      hip_abd_non: timeSeriesWithVelocities[impactIdx].hipAbdNon,
      phases: {
        preparation: [0, timeSeriesWithVelocities[startIdx].time],
        windup: [timeSeriesWithVelocities[startIdx].time, timeSeriesWithVelocities[Math.floor((startIdx+impactIdx)/2)].time],
        impact: [timeSeriesWithVelocities[Math.floor((startIdx+impactIdx)/2)].time, timeSeriesWithVelocities[impactIdx].time],
        recovery: [timeSeriesWithVelocities[impactIdx].time, timeSeriesWithVelocities[recoveryIdx].time]
      }
    };

    try {
      const finalAthleteId = athleteId || `ATLET-${Math.random().toString(36).substr(2, 9)}`;
      const finalAthleteName = athleteName || "Research Subject";
      await fetch('/api/athletes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: finalAthleteId, name: finalAthleteName }),
      });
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
      setError("SERVER_COMM_ERROR: Failed to persist results.");
    } finally {
      setIsProcessing(false);
      setStatus('COMPLETED');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setVideoFile(e.target.files[0]);
      setIsDone(false);
    }
  };

  return (
    <div className="bg-black/40 backdrop-blur-xl border border-white/5 p-8 rounded-[32px] space-y-6 group/proc relative overflow-hidden">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={`w-3 h-3 rounded-full ${condition === 'pra' ? 'bg-blue-500' : 'bg-upi-red'} animate-pulse shadow-[0_0_10px_rgba(255,255,255,0.1)]`}></div>
          <h4 className="text-xl font-display uppercase tracking-tight text-white/90">{label}</h4>
        </div>
        {isDone && <CheckCircle2 className="w-5 h-5 text-green-400" />}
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
        className={`relative aspect-video rounded-3xl border border-dashed transition-all duration-500 cursor-pointer overflow-hidden
          ${isDragging ? 'border-upi-red bg-upi-red/5' : 'border-white/10 bg-white/2 hover:border-upi-red/40 hover:bg-white/5'}
          ${isProcessing ? 'border-upi-red/50 bg-upi-red/5' : ''}
          ${isDone ? 'border-green-500/50 bg-green-500/5' : ''}
        `}
      >
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleFileChange}
          className="hidden" 
          accept="video/*"
        />

        {/* HUD Decoration */}
        <div className="absolute top-2 left-6 right-6 h-px bg-white/5"></div>
        <div className="absolute bottom-2 left-6 right-6 h-px bg-white/5"></div>
        
        <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center z-20">
          <AnimatePresence mode="wait">
            {isDone ? (
              <motion.div key="done" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
                <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto border border-green-500/30">
                  <CheckCircle2 className="w-10 h-10 text-green-400" />
                </div>
                <p className="text-[10px] font-black text-green-400 uppercase tracking-widest">Dataset Extracted</p>
              </motion.div>
            ) : isProcessing ? (
              <motion.div key="proc" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full max-w-[200px] space-y-6">
                <div className="relative w-24 h-24 mx-auto">
                    <motion.div 
                        animate={{ rotate: 360 }}
                        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                        className="absolute inset-0 border-2 border-upi-red rounded-full border-t-transparent"
                    />
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-2xl font-display font-black">{progress}%</span>
                    </div>
                </div>
                <div className="space-y-2">
                    <div className="flex justify-between text-[8px] font-mono text-white/40 uppercase tracking-widest">
                        <span>{status}</span>
                        <span>RUN_0{condition === 'pra' ? '1' : '2'}</span>
                    </div>
                    <div className="h-1 w-full bg-white/10 rounded-full overflow-hidden">
                        <motion.div className="h-full bg-upi-red" initial={{ width: 0 }} animate={{ width: `${progress}%` }} />
                    </div>
                </div>
              </motion.div>
            ) : videoFile ? (
              <motion.div key="ready" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
                <div className="w-20 h-20 bg-upi-red/20 rounded-2xl flex items-center justify-center mx-auto border border-upi-red/40">
                  <Play className="w-10 h-10 text-upi-red" />
                </div>
                <p className="text-xs font-bold text-white/80">{videoFile.name}</p>
                <p className="text-[10px] font-black text-upi-red uppercase tracking-widest">Ready to Analyze</p>
              </motion.div>
            ) : (
              <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
                <div className="w-20 h-20 bg-white/5 rounded-3xl flex items-center justify-center mx-auto border border-white/10 group-hover/proc:border-upi-red/40 transition-colors">
                  <Upload className="w-8 h-8 text-white/20 group-hover/proc:text-upi-red transition-colors" />
                </div>
                <div>
                  <p className="text-sm font-black text-white/90 uppercase tracking-widest">Upload Video</p>
                  <p className="text-[10px] font-medium text-white/30 uppercase tracking-[0.2em] mt-2">MP4 / MOV / AVI</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {isProcessing && <div className="scanning-bar opacity-30"></div>}
      </div>

      {error && (
        <div className="flex items-center gap-2 text-red-400 text-[10px] font-black uppercase tracking-widest bg-red-400/10 p-4 rounded-xl border border-red-400/20">
          <AlertCircle className="w-4 h-4" />
          {error}
        </div>
      )}

      {!isDone && !isProcessing && videoFile && (
        <button 
          onClick={processVideo}
          className="w-full bg-white text-black py-4 rounded-xl font-display font-black uppercase tracking-widest hover:bg-upi-red hover:text-white transition-all shadow-xl flex items-center justify-center gap-3"
        >
          <Zap className="w-5 h-5 fill-current" /> Process System
        </button>
      )}
    </div>
  );
};
