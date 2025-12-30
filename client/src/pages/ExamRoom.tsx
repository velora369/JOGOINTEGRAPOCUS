import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useNextCase, useEvaluate } from "@/hooks/use-game";
import { RetroCard } from "@/components/RetroCard";
import { ScanlineOverlay } from "@/components/ScanlineOverlay";
import { VitalsMonitor } from "@/components/VitalsMonitor";
import { TypewriterText } from "@/components/TypewriterText";
import { Loader2, ArrowLeft, Send, AlertTriangle, CheckCircle, Brain, Clipboard, Microscope } from "lucide-react";
import { type EvaluateRequest, type EvaluateResponse } from "@shared/schema";
import examRoomImg from "@assets/image_1767092662210.png";
import { motion, AnimatePresence } from "framer-motion";

export default function ExamRoom() {
  const [, setLocation] = useLocation();
  const { data: activeCase, isLoading: isLoadingCase } = useNextCase();
  const { mutate: evaluate, isPending: isEvaluating } = useEvaluate();
  
  const [selectedAction, setSelectedAction] = useState<string>("");
  const [diagnosis, setDiagnosis] = useState("");
  const [notes, setNotes] = useState("");
  const [feedback, setFeedback] = useState<EvaluateResponse | null>(null);
  
  const [showOptions, setShowOptions] = useState(false);

  // Parse JSON fields
  const options = (activeCase?.options as {id: string, label: string}[]) || [];
  
  const handleEvaluate = () => {
    if (!activeCase || !selectedAction || !diagnosis) return;
    
    const request: EvaluateRequest = {
      caseId: activeCase.id,
      actionId: selectedAction,
      diagnosis,
      notes,
    };
    
    evaluate(request, {
      onSuccess: (data) => {
        setFeedback(data);
      }
    });
  };
  
  const handleNext = () => {
    setFeedback(null);
    setSelectedAction("");
    setDiagnosis("");
    setNotes("");
    setShowOptions(false);
    // In a real app we'd refetch next case, here query invalidation should handle it
    // But since `useNextCase` is a query, we need to invalidate it
    // The mutation onSuccess in use-game.ts already invalidates session
    // We should probably also invalidate `api.cases.next.path`
    window.location.reload(); // Simple reload for MVP to fetch fresh state
  };

  const handleReturn = () => {
    setLocation("/");
  };

  if (isLoadingCase) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-cyan-500 font-mono">
        <Loader2 className="w-8 h-8 animate-spin mr-3" />
        LOADING PATIENT DATA...
      </div>
    );
  }

  // End of session / No more cases
  if (!activeCase && !isLoadingCase) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-8 relative overflow-hidden">
        <ScanlineOverlay />
        <RetroCard className="max-w-md w-full text-center space-y-6 bg-slate-900 border-cyan-900">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto" />
          <h2 className="text-2xl font-display text-cyan-400">SHIFT COMPLETE</h2>
          <p className="text-slate-300 font-mono">
            All assigned cases have been resolved. Report to the hallway for debriefing.
          </p>
          <button onClick={handleReturn} className="retro-btn w-full">
            RETURN TO HALLWAY
          </button>
        </RetroCard>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-body relative overflow-hidden flex flex-col md:flex-row">
      <ScanlineOverlay />

      {/* --- LEFT PANEL: VISUALS --- */}
      <div className="relative w-full md:w-1/2 h-64 md:h-auto border-b-4 md:border-b-0 md:border-r-4 border-slate-800">
        <img 
          src={examRoomImg} 
          alt="Exam Room" 
          className="w-full h-full object-cover grayscale-[30%] contrast-125 brightness-75"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-80" />
        
        {/* Vitals Overlay */}
        <div className="absolute top-4 right-4 w-64">
           <VitalsMonitor />
        </div>

        {/* Patient Sprite Placeholder (if we had one separate from BG) */}
        {/* <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 w-32 h-64 bg-red-500/20" /> */}

        {/* Back Button */}
        <button 
          onClick={handleReturn}
          className="absolute top-4 left-4 p-2 bg-slate-900/80 border border-slate-700 hover:bg-slate-800 text-slate-300 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
      </div>

      {/* --- RIGHT PANEL: INTERFACE --- */}
      <div className="w-full md:w-1/2 flex flex-col h-[calc(100vh-16rem)] md:h-screen bg-slate-950 relative z-10">
        
        {/* Case Info Header */}
        <div className="p-6 border-b border-slate-800 bg-slate-900/50">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-display text-cyan-600 uppercase tracking-widest">CASE FILE: {activeCase?.slug}</span>
            <span className="px-2 py-0.5 bg-yellow-900/30 text-yellow-500 border border-yellow-800/50 text-[10px] uppercase font-bold">
              Urgent Priority
            </span>
          </div>
          <h2 className="text-xl md:text-2xl font-display text-white mb-2">{activeCase?.title}</h2>
          <div className="font-mono text-sm text-slate-400 leading-relaxed h-24 overflow-y-auto pr-2 custom-scrollbar">
             <TypewriterText 
                text={activeCase?.description || ""} 
                speed={15} 
                onComplete={() => setShowOptions(true)}
             />
          </div>
        </div>

        {/* Action Area */}
        <div className="flex-1 p-6 overflow-y-auto custom-scrollbar relative">
          
          <AnimatePresence mode="wait">
            {!feedback ? (
              <motion.div 
                key="input-form"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-6"
              >
                {showOptions && (
                  <div className="animate-in slide-in-from-bottom-4 duration-500">
                    {/* Step 1: Action */}
                    <div className="space-y-3">
                      <label className="flex items-center text-sm font-bold text-cyan-400 uppercase tracking-wide">
                        <Microscope className="w-4 h-4 mr-2" />
                        Select Immediate Action
                      </label>
                      <div className="grid grid-cols-1 gap-2">
                        {options.map((opt) => (
                          <button
                            key={opt.id}
                            onClick={() => setSelectedAction(opt.id)}
                            className={`p-3 text-left border-2 font-mono text-sm transition-all duration-200 ${
                              selectedAction === opt.id
                                ? "bg-cyan-900/30 border-cyan-500 text-cyan-100 shadow-[0_0_10px_rgba(6,182,212,0.2)]"
                                : "bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-500 hover:text-slate-200"
                            }`}
                          >
                            <span className="inline-block w-4 mr-2 opacity-50">{selectedAction === opt.id ? ">" : ""}</span>
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Step 2: Diagnosis */}
                    <div className="space-y-3 mt-6">
                      <label className="flex items-center text-sm font-bold text-green-400 uppercase tracking-wide">
                        <Brain className="w-4 h-4 mr-2" />
                        Preliminary Diagnosis
                      </label>
                      <input
                        type="text"
                        value={diagnosis}
                        onChange={(e) => setDiagnosis(e.target.value)}
                        placeholder="ENTER DIAGNOSIS..."
                        className="retro-input uppercase"
                      />
                    </div>

                    {/* Step 3: Notes */}
                    <div className="space-y-3 mt-6">
                      <label className="flex items-center text-sm font-bold text-slate-400 uppercase tracking-wide">
                        <Clipboard className="w-4 h-4 mr-2" />
                        Clinical Notes (Optional)
                      </label>
                      <textarea
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="ADDITIONAL OBSERVATIONS..."
                        className="retro-input min-h-[80px] text-xs"
                      />
                    </div>
                  </div>
                )}
              </motion.div>
            ) : (
              <motion.div
                key="feedback-result"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="h-full flex flex-col"
              >
                <RetroCard 
                  className="flex-1 flex flex-col" 
                  title={feedback.isCorrect ? "SUCCESS" : "INCORRECT"}
                  variant={feedback.isCorrect ? "success" : "danger"}
                >
                  <div className="flex-1 space-y-6">
                    <div className="flex items-center justify-between border-b border-white/10 pb-4">
                      <span className="font-mono text-sm opacity-70">EVALUATION SCORE</span>
                      <span className={`font-display text-2xl ${feedback.isCorrect ? 'text-green-400' : 'text-red-400'}`}>
                        {feedback.score}/100
                      </span>
                    </div>
                    
                    <div>
                      <h4 className="font-bold text-sm mb-2 opacity-80">AI FEEDBACK</h4>
                      <p className="font-mono text-sm leading-relaxed whitespace-pre-wrap">
                        {feedback.feedbackDetailed}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-white/10">
                     <button onClick={handleNext} className="retro-btn w-full bg-slate-800 hover:bg-slate-700 text-white border-slate-500">
                        NEXT CASE
                     </button>
                  </div>
                </RetroCard>
              </motion.div>
            )}
          </AnimatePresence>

        </div>

        {/* Footer Actions */}
        {!feedback && (
          <div className="p-4 border-t border-slate-800 bg-slate-900/80">
            <button
              onClick={handleEvaluate}
              disabled={!selectedAction || !diagnosis || isEvaluating || !showOptions}
              className="retro-btn w-full py-4 text-base flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isEvaluating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  ANALYZING...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  SUBMIT EVALUATION
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
