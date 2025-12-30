import { Card, CardContent } from "@/components/ui/card";
import { AlertTriangle } from "lucide-react";
import { Link } from "wouter";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-slate-950 text-cyan-500 font-mono">
      <Card className="w-full max-w-md mx-4 bg-slate-900 border-2 border-slate-700 shadow-xl">
        <CardContent className="pt-6 text-center space-y-4">
          <AlertTriangle className="h-16 w-16 text-red-500 mx-auto animate-pulse" />
          <h1 className="text-2xl font-display font-bold text-red-400">404 ERROR</h1>
          <p className="text-sm text-slate-400">
            FILE NOT FOUND. THE RESOURCE YOU ARE LOOKING FOR HAS BEEN MOVED OR DELETED.
          </p>
          <div className="mt-8">
            <Link href="/" className="inline-block px-6 py-3 bg-slate-800 border border-cyan-500/50 text-cyan-400 hover:bg-cyan-900/20 hover:text-cyan-300 font-display text-xs uppercase transition-colors">
              Return to System Root
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
