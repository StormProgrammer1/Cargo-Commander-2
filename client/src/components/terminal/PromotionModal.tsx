import { useEffect, useState } from "react";
import { RANKS } from "@shared/schema";
import { getRankInfo } from "@/lib/gameState";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Award, Star, Sparkles } from "lucide-react";

interface PromotionModalProps {
  newRank: number;
  open: boolean;
  onClose: () => void;
}

const RANK_PERKS: Record<number, string[]> = {
  2: ["Faster package scanning", "Access to express queue"],
  3: ["Priority zone shortcuts", "Extended break time"],
  4: ["Supervisory tools unlocked", "Bonus XP multiplier"],
  5: ["Shift scheduling options", "Team coordination access"],
  6: ["Quality control overrides", "Performance dashboard"],
  7: ["Full floor access", "Emergency protocols"],
  8: ["Regional reporting", "Budget allocation"],
  9: ["Multi-site coordination", "Executive briefings"],
  10: ["Full system access", "Strategic planning tools"],
};

export function PromotionModal({ newRank, open, onClose }: PromotionModalProps) {
  const [showContent, setShowContent] = useState(false);
  
  useEffect(() => {
    if (open) {
      setShowContent(false);
      setTimeout(() => setShowContent(true), 300);
    }
  }, [open]);
  
  const rankInfo = getRankInfo(newRank);
  const perks = RANK_PERKS[newRank] || [];
  
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md border-primary">
        <div className="text-center py-4" data-testid="promotion-modal">
          <div className="relative inline-block mb-4">
            <Award className="w-20 h-20 text-primary" />
            <Sparkles className="w-6 h-6 text-chart-2 absolute -top-1 -right-1 animate-pulse" />
          </div>
          
          {showContent && (
            <>
              <pre className="ascii-box text-primary text-xs mb-4">
{`╔═════════════════════════════════════╗
║                                     ║
║      ★ ★ ★  PROMOTION  ★ ★ ★       ║
║                                     ║
╚═════════════════════════════════════╝`}
              </pre>
              
              <h2 className="text-2xl font-bold mb-2">Congratulations!</h2>
              <p className="text-muted-foreground mb-4">
                You have been promoted to
              </p>
              
              <div className="bg-primary/10 border border-primary/30 rounded-md p-4 mb-4">
                <p className="text-xl font-bold text-primary uppercase tracking-wide">
                  {rankInfo.title}
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  Level {newRank}
                </p>
              </div>
              
              {perks.length > 0 && (
                <div className="text-left bg-muted/50 rounded-md p-4 mb-4">
                  <p className="text-xs text-muted-foreground uppercase tracking-wide mb-2">
                    New Perks Unlocked:
                  </p>
                  <ul className="space-y-1">
                    {perks.map((perk, index) => (
                      <li key={index} className="flex items-center gap-2 text-sm">
                        <Star className="w-3 h-3 text-chart-2" />
                        <span>{perk}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              
              <Button onClick={onClose} className="w-full" data-testid="button-close-promotion">
                Continue Working
              </Button>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
