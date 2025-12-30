import { useSession, useStartSession, useUser } from "@/hooks/use-game";
import { RetroCard } from "@/components/RetroCard";
import { ScanlineOverlay } from "@/components/ScanlineOverlay";
import { Button } from "@/components/ui/button";
import { Loader2, Play, User as UserIcon, LogOut } from "lucide-react";
import { useLocation } from "wouter";
import hallwayImg from "@assets/image_1767092689164.png";

export default function Hallway() {
  const { data: user, isLoading: isUserLoading } = useUser();
  const { data: session } = useSession();
  const { mutate: startSession, isPending: isStarting } = useStartSession();
  const [, setLocation] = useLocation();

  const handleStart = () => {
    startSession(undefined, {
      onSuccess: () => {
        setLocation("/exam");
      }
    });
  };

  const handleContinue = () => {
    setLocation("/exam");
  };

  if (isUserLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-cyan-500">
        <Loader2 className="w-12 h-12 animate-spin" />
        <span className="ml-4 font-display animate-pulse">BOOTING SYSTEM...</span>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950 text-slate-100 font-body">
      <ScanlineOverlay />
      
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        <img 
          src={hallwayImg} 
          alt="Hospital Hallway" 
          className="w-full h-full object-cover opacity-40 grayscale-[20%] contrast-125"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/50 to-transparent" />
      </div>

      <div className="relative z-10 container mx-auto px-4 py-8 h-screen flex flex-col">
        {/* Header */}
        <header className="flex justify-between items-center mb-12">
          <div>
            <h1 className="text-3xl md:text-5xl font-display text-cyan-400 drop-shadow-[0_0_10px_rgba(34,211,238,0.5)]">
              MED-SIM 2000
            </h1>
            <p className="text-slate-400 font-mono text-sm mt-2 tracking-widest uppercase">
              Clinical Reasoning Module v1.0
            </p>
          </div>
          
          <div className="flex items-center gap-4">
             <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-slate-900/80 border border-slate-700 rounded-sm">
                <UserIcon className="w-4 h-4 text-cyan-500" />
                <span className="font-mono text-sm text-cyan-300">
                  DR. {user?.username || "GUEST"}
                </span>
             </div>
          </div>
        </header>

        {/* Main Menu */}
        <div className="flex-1 flex items-center justify-center">
          <RetroCard className="w-full max-w-md p-8 bg-slate-900/95 border-slate-500 shadow-2xl animate-in fade-in zoom-in duration-500">
            <div className="space-y-6 text-center">
              <div className="space-y-2 mb-8">
                <h2 className="text-xl font-display text-white">SELECT OPERATION</h2>
                <div className="h-0.5 w-1/3 mx-auto bg-gradient-to-r from-transparent via-cyan-500 to-transparent" />
              </div>

              {session?.isActive ? (
                <div className="space-y-4">
                  <div className="bg-slate-800/50 p-4 border border-slate-700 mb-6 text-left">
                    <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">Active Session</p>
                    <p className="text-cyan-300 font-mono">Phase: {session.currentPhase}</p>
                    <p className="text-cyan-300 font-mono">Score: {session.score}</p>
                  </div>
                  
                  <button 
                    onClick={handleContinue}
                    className="retro-btn w-full py-4 text-lg bg-cyan-900/30 border-cyan-500/50 hover:bg-cyan-900/50 hover:border-cyan-400"
                  >
                    CONTINUE ROUNDS
                  </button>
                  
                  <button 
                    onClick={handleStart} // Start fresh
                    className="retro-btn w-full py-3 opacity-70 hover:opacity-100"
                  >
                    NEW SHIFT
                  </button>
                </div>
              ) : (
                <button 
                  onClick={handleStart}
                  disabled={isStarting}
                  className="retro-btn w-full py-6 text-xl group relative overflow-hidden"
                >
                  <span className="relative z-10 flex items-center justify-center gap-2">
                    {isStarting ? (
                      <Loader2 className="animate-spin w-5 h-5" />
                    ) : (
                      <Play className="w-5 h-5 group-hover:fill-cyan-400" />
                    )}
                    START ROUNDS
                  </span>
                  <div className="absolute inset-0 bg-cyan-500/10 transform translate-y-full group-hover:translate-y-0 transition-transform duration-200" />
                </button>
              )}

              <div className="mt-8 pt-6 border-t border-slate-800 flex justify-between text-xs text-slate-500 font-mono">
                <span>SYSTEM STATUS: ONLINE</span>
                <span>SERVER: US-EAST-1</span>
              </div>
            </div>
          </RetroCard>
        </div>

        {/* Footer Stats */}
        <footer className="mt-auto grid grid-cols-2 md:grid-cols-4 gap-4 text-xs font-mono opacity-60">
          <div className="bg-slate-900/50 p-2 border border-slate-800">
            <span className="block text-slate-500">TOTAL SCORE</span>
            <span className="text-cyan-400">{user?.totalScore || 0}</span>
          </div>
          <div className="bg-slate-900/50 p-2 border border-slate-800">
            <span className="block text-slate-500">CASES SOLVED</span>
            <span className="text-cyan-400">{user?.gamesPlayed || 0}</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
