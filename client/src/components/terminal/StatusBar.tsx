import type { PlayerStats } from "@shared/schema";
import { getRankInfo, getXPProgress, getNextRankInfo } from "@/lib/gameState";
import { TrendingUp, Target, Zap, Award, Package } from "lucide-react";
import { Progress } from "@/components/ui/progress";

interface StatusBarProps {
  player: PlayerStats | null;
  queueCount: number;
}

export function StatusBar({ player, queueCount }: StatusBarProps) {
  if (!player) return null;
  
  const rankInfo = getRankInfo(player.rank);
  const nextRank = getNextRankInfo(player.rank);
  const xpProgress = getXPProgress(player.xp, player.rank);
  
  return (
    <footer className="h-10 border-t border-border bg-card flex items-center justify-between px-4" data-testid="status-bar">
      <div className="flex items-center gap-6 text-xs">
        <div className="flex items-center gap-2" data-testid="status-rank">
          <Award className="w-3.5 h-3.5 text-primary" />
          <span className="text-muted-foreground">LVL {player.rank}</span>
          <div className="w-24 h-1.5 bg-muted rounded-full overflow-hidden">
            <div 
              className="h-full bg-primary transition-all duration-300"
              style={{ width: `${xpProgress}%` }}
            />
          </div>
          <span className="text-muted-foreground tabular-nums">{player.xp} XP</span>
        </div>
        
        <div className="h-4 w-px bg-border" />
        
        <div className="flex items-center gap-2" data-testid="status-processed">
          <Package className="w-3.5 h-3.5 text-chart-3" />
          <span className="text-muted-foreground">PROCESSED:</span>
          <span className="text-foreground tabular-nums font-semibold count-animate">{player.packagesProcessed}</span>
        </div>
        
        <div className="h-4 w-px bg-border" />
        
        <div className="flex items-center gap-2" data-testid="status-accuracy">
          <Target className="w-3.5 h-3.5 text-chart-2" />
          <span className="text-muted-foreground">ACCURACY:</span>
          <span className={`tabular-nums font-semibold ${player.accuracy >= 90 ? "text-primary" : player.accuracy >= 70 ? "text-chart-2" : "text-destructive"}`}>
            {player.accuracy.toFixed(1)}%
          </span>
        </div>
        
        <div className="h-4 w-px bg-border" />
        
        <div className="flex items-center gap-2" data-testid="status-streak">
          <Zap className="w-3.5 h-3.5 text-chart-5" />
          <span className="text-muted-foreground">STREAK:</span>
          <span className="text-chart-5 tabular-nums font-semibold">{player.currentStreak}</span>
          {player.currentStreak >= 5 && (
            <span className="text-[10px] text-chart-5 animate-pulse">COMBO</span>
          )}
        </div>
      </div>
      
      <div className="flex items-center gap-4 text-xs">
        <div className="flex items-center gap-2" data-testid="status-score">
          <TrendingUp className="w-3.5 h-3.5 text-primary" />
          <span className="text-muted-foreground">SCORE:</span>
          <span className="text-primary tabular-nums font-bold text-sm">{player.totalScore.toLocaleString()}</span>
        </div>
        
        <div className="h-4 w-px bg-border" />
        
        <div className="flex items-center gap-2" data-testid="status-queue">
          <span className="text-muted-foreground">QUEUE:</span>
          <span className={`tabular-nums font-semibold ${queueCount > 10 ? "text-destructive" : queueCount > 5 ? "text-chart-2" : "text-foreground"}`}>
            {queueCount}
          </span>
          <span className="text-muted-foreground">PKG</span>
        </div>
      </div>
    </footer>
  );
}
