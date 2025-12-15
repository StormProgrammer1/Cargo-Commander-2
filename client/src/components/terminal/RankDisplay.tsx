import type { PlayerStats } from "@shared/schema";
import { RANKS } from "@shared/schema";
import { getRankInfo, getXPProgress, getNextRankInfo } from "@/lib/gameState";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { Award, TrendingUp, Target, Zap, Package, Tag, AlertTriangle } from "lucide-react";

interface RankDisplayProps {
  player: PlayerStats | null;
  open: boolean;
  onClose: () => void;
}

function generateProgressBar(percent: number): string {
  const filled = Math.floor(percent / 10);
  const empty = 10 - filled;
  return "█".repeat(filled) + "░".repeat(empty);
}

export function RankDisplay({ player, open, onClose }: RankDisplayProps) {
  if (!player) return null;
  
  const currentRank = getRankInfo(player.rank);
  const nextRank = getNextRankInfo(player.rank);
  const xpProgress = getXPProgress(player.xp, player.rank);
  
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Award className="w-5 h-5 text-primary" />
            Operator Profile
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4" data-testid="rank-display">
          <div className="ascii-box text-center p-4 bg-card rounded-md border border-primary/30">
            <pre className="text-primary text-xs leading-tight">
{`╔═══════════════════════════════╗
║                               ║
║   ${currentRank.title.toUpperCase().padStart(13).padEnd(26)}║
║          LEVEL ${String(player.rank).padStart(2, "0")}             ║
║   ${generateProgressBar(xpProgress)} ${String(xpProgress).padStart(3)}%   ║
║                               ║
╚═══════════════════════════════╝`}
            </pre>
          </div>
          
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Experience</span>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold">{player.xp} XP</span>
                {nextRank && (
                  <span className="text-xs text-muted-foreground">
                    / {nextRank.xpRequired} XP
                  </span>
                )}
              </div>
            </div>
            
            <Progress value={xpProgress} className="h-2" />
            
            {nextRank && (
              <p className="text-xs text-muted-foreground text-center">
                {nextRank.xpRequired - player.xp} XP until {nextRank.title}
              </p>
            )}
          </div>
          
          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="p-3 bg-muted/50 rounded-md">
              <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
                <Package className="w-3.5 h-3.5" />
                <span>Packages Processed</span>
              </div>
              <p className="text-lg font-bold tabular-nums">{player.packagesProcessed}</p>
            </div>
            
            <div className="p-3 bg-muted/50 rounded-md">
              <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
                <Target className="w-3.5 h-3.5" />
                <span>Accuracy Rate</span>
              </div>
              <p className="text-lg font-bold tabular-nums">{player.accuracy.toFixed(1)}%</p>
            </div>
            
            <div className="p-3 bg-muted/50 rounded-md">
              <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
                <Zap className="w-3.5 h-3.5" />
                <span>Best Streak</span>
              </div>
              <p className="text-lg font-bold tabular-nums">{player.bestStreak}</p>
            </div>
            
            <div className="p-3 bg-muted/50 rounded-md">
              <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Problems Solved</span>
              </div>
              <p className="text-lg font-bold tabular-nums">{player.problemsSolved}</p>
            </div>
            
            <div className="p-3 bg-muted/50 rounded-md">
              <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
                <Tag className="w-3.5 h-3.5" />
                <span>Labels Generated</span>
              </div>
              <p className="text-lg font-bold tabular-nums">{player.labelsGenerated}</p>
            </div>
            
            <div className="p-3 bg-primary/10 rounded-md border border-primary/30">
              <div className="flex items-center gap-2 text-xs text-primary mb-1">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>Total Score</span>
              </div>
              <p className="text-lg font-bold tabular-nums text-primary">{player.totalScore.toLocaleString()}</p>
            </div>
          </div>
          
          <div className="pt-2">
            <p className="text-xs text-muted-foreground text-center uppercase tracking-wide">
              Career Progression
            </p>
            <div className="flex items-center justify-between gap-1 mt-2">
              {RANKS.map((rank, index) => (
                <div
                  key={rank.level}
                  className={`h-2 flex-1 rounded-full ${
                    rank.level <= player.rank
                      ? "bg-primary"
                      : "bg-muted"
                  }`}
                  title={rank.title}
                />
              ))}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
