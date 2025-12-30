import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface RetroCardProps {
  children: ReactNode;
  className?: string;
  title?: string;
  variant?: "default" | "danger" | "success";
}

export function RetroCard({ children, className, title, variant = "default" }: RetroCardProps) {
  const borderColors = {
    default: "border-slate-600",
    danger: "border-red-800",
    success: "border-green-800",
  };
  
  const titleColors = {
    default: "bg-slate-800 text-cyan-400",
    danger: "bg-red-900/80 text-red-200",
    success: "bg-green-900/80 text-green-200",
  };

  return (
    <div className={cn(
      "relative bg-slate-900/90 border-2 shadow-[4px_4px_0px_0px_rgba(0,0,0,0.5)] backdrop-blur-sm",
      borderColors[variant],
      className
    )}>
      {title && (
        <div className={cn(
          "absolute -top-4 left-4 px-3 py-1 text-xs font-bold border-2 tracking-wider uppercase font-display shadow-sm",
          borderColors[variant],
          titleColors[variant]
        )}>
          {title}
        </div>
      )}
      <div className="p-6">
        {children}
      </div>
      
      {/* Decorative corners */}
      <div className="absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 border-white/20"></div>
      <div className="absolute top-0 right-0 w-2 h-2 border-t-2 border-r-2 border-white/20"></div>
      <div className="absolute bottom-0 left-0 w-2 h-2 border-b-2 border-l-2 border-white/20"></div>
      <div className="absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2 border-white/20"></div>
    </div>
  );
}
