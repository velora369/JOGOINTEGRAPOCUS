import { useEffect, useState } from "react";
import { RetroCard } from "./RetroCard";
import { Heart, Activity, Thermometer } from "lucide-react";

export function VitalsMonitor() {
  const [heartRate, setHeartRate] = useState(72);
  const [spo2, setSpo2] = useState(98);
  
  // Simulate vitals fluctuation
  useEffect(() => {
    const interval = setInterval(() => {
      setHeartRate(prev => Math.max(60, Math.min(100, prev + (Math.random() > 0.5 ? 1 : -1) * Math.floor(Math.random() * 3))));
      setSpo2(prev => Math.max(95, Math.min(100, prev + (Math.random() > 0.5 ? 1 : -1) * (Math.random() > 0.8 ? 1 : 0))));
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <RetroCard className="border-slate-800 bg-black/80 p-4">
      <div className="grid grid-cols-3 gap-4 font-mono text-xs">
        {/* Heart Rate */}
        <div className="flex flex-col items-center space-y-1">
          <div className="flex items-center text-green-500 animate-pulse">
            <Heart className="w-4 h-4 mr-1 fill-current" />
            <span className="text-[10px] tracking-widest uppercase opacity-70">HR</span>
          </div>
          <span className="text-2xl font-bold text-green-400 font-display tabular-nums">
            {heartRate}
          </span>
          <span className="text-[10px] text-green-600">BPM</span>
        </div>

        {/* SpO2 */}
        <div className="flex flex-col items-center space-y-1 border-l border-white/10">
          <div className="flex items-center text-cyan-500">
            <Activity className="w-4 h-4 mr-1" />
            <span className="text-[10px] tracking-widest uppercase opacity-70">SpO2</span>
          </div>
          <span className="text-2xl font-bold text-cyan-400 font-display tabular-nums">
            {spo2}
          </span>
          <span className="text-[10px] text-cyan-600">%</span>
        </div>

        {/* BP (Static for MVP) */}
        <div className="flex flex-col items-center space-y-1 border-l border-white/10">
          <div className="flex items-center text-yellow-500">
            <Thermometer className="w-4 h-4 mr-1" />
            <span className="text-[10px] tracking-widest uppercase opacity-70">TEMP</span>
          </div>
          <span className="text-2xl font-bold text-yellow-400 font-display tabular-nums">
            37.2
          </span>
          <span className="text-[10px] text-yellow-600">°C</span>
        </div>
      </div>
      
      {/* ECG Line Animation (CSS Only) */}
      <div className="mt-4 h-8 w-full bg-slate-900/50 rounded overflow-hidden relative border border-slate-800">
        <div className="absolute inset-0 flex items-center">
            <svg viewBox="0 0 500 100" className="w-full h-full stroke-green-500 fill-none stroke-2">
                <path d="M0,50 L50,50 L60,20 L70,80 L80,50 L120,50 L130,20 L140,80 L150,50 L300,50" className="animate-[dash_2s_linear_infinite]" strokeDasharray="500" strokeDashoffset="500" />
            </svg>
        </div>
      </div>
      <style>{`
        @keyframes dash {
          to { stroke-dashoffset: 0; }
        }
      `}</style>
    </RetroCard>
  );
}
