import { useState, useEffect } from "react";
import type { PlayerStats } from "@shared/schema";
import { getRankInfo } from "@/lib/gameState";
import { Package, Activity } from "lucide-react";

interface TerminalHeaderProps {
  player: PlayerStats | null;
}

export function TerminalHeader({ player }: TerminalHeaderProps) {
  const [currentTime, setCurrentTime] = useState(new Date());
  
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);
  
  const rankInfo = player ? getRankInfo(player.rank) : null;
  
  const timeString = currentTime.toLocaleTimeString("en-US", { hour12: false });
  const dateString = currentTime.toLocaleDateString("en-US", { 
    weekday: "short", 
    year: "numeric", 
    month: "short", 
    day: "numeric" 
  });
  
  return (
    <header className="h-12 border-b border-border bg-card flex items-center justify-between px-4 gap-4" data-testid="terminal-header">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 text-primary">
          <Package className="w-5 h-5" />
          <span className="text-lg font-bold tracking-tight text-glow">PACKAGE_TERMINAL</span>
        </div>
        <span className="text-xs text-muted-foreground">v2.4.1</span>
      </div>
      
      <div className="flex items-center gap-2 text-sm">
        <Activity className="w-4 h-4 text-primary animate-pulse" />
        <span className="text-muted-foreground">{dateString}</span>
        <span className="text-foreground font-semibold tabular-nums">{timeString}</span>
        <span className="cursor-blink text-primary">_</span>
      </div>
      
      <div className="flex items-center gap-4">
        {player && (
          <>
            <div className="flex items-center gap-2 text-sm">
              <span className="text-muted-foreground">OPERATOR:</span>
              <span className="text-foreground font-semibold uppercase">{player.name}</span>
            </div>
            <div className="h-4 w-px bg-border" />
            <div className="flex items-center gap-2 text-sm">
              <span className="text-muted-foreground">RANK:</span>
              <span className="text-primary font-semibold">{rankInfo?.title || "UNKNOWN"}</span>
            </div>
          </>
        )}
      </div>
    </header>
  );
}
