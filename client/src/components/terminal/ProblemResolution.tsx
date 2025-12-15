import { useState, useEffect } from "react";
import type { Package, ProblemType } from "@shared/schema";
import { PROBLEM_SCENARIOS } from "@shared/schema";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { AlertTriangle, Clock, Zap, CheckCircle, XCircle } from "lucide-react";

interface ProblemResolutionProps {
  pkg: Package | null;
  open: boolean;
  onClose: () => void;
  onResolve: (solution: string, xpGained: number, isCorrect: boolean) => void;
}

export function ProblemResolution({ pkg, open, onClose, onResolve }: ProblemResolutionProps) {
  const [timeLeft, setTimeLeft] = useState(30);
  const [selectedSolution, setSelectedSolution] = useState<string | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [resultData, setResultData] = useState<{ correct: boolean; xp: number } | null>(null);
  
  useEffect(() => {
    if (open && !showResult) {
      setTimeLeft(30);
      setSelectedSolution(null);
      const timer = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [open, showResult]);
  
  if (!pkg || !pkg.problemType) return null;
  
  const scenario = PROBLEM_SCENARIOS[pkg.problemType as ProblemType];
  if (!scenario) return null;
  
  const handleSubmit = () => {
    if (!selectedSolution) return;
    
    const solution = scenario.solutions.find(s => s.id === selectedSolution);
    if (solution) {
      const timeBonus = Math.floor(timeLeft / 3);
      const totalXP = solution.xp + (solution.correct ? timeBonus : 0);
      
      setResultData({ correct: solution.correct, xp: totalXP });
      setShowResult(true);
      
      setTimeout(() => {
        onResolve(selectedSolution, totalXP, solution.correct);
        setShowResult(false);
        setResultData(null);
        onClose();
      }, 2000);
    }
  };
  
  const handleClose = () => {
    if (!showResult) {
      setSelectedSolution(null);
      setShowResult(false);
      setResultData(null);
      onClose();
    }
  };
  
  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-destructive">
            <AlertTriangle className="w-5 h-5" />
            {scenario.title}
          </DialogTitle>
        </DialogHeader>
        
        {showResult && resultData ? (
          <div className="py-8 text-center" data-testid="problem-result">
            {resultData.correct ? (
              <>
                <CheckCircle className="w-16 h-16 text-primary mx-auto mb-4" />
                <p className="text-xl font-bold text-primary">CORRECT SOLUTION</p>
                <div className="flex items-center justify-center gap-2 mt-2">
                  <Zap className="w-5 h-5 text-chart-2" />
                  <span className="text-lg font-bold text-chart-2">+{resultData.xp} XP</span>
                </div>
              </>
            ) : (
              <>
                <XCircle className="w-16 h-16 text-destructive mx-auto mb-4" />
                <p className="text-xl font-bold text-destructive">SUBOPTIMAL SOLUTION</p>
                <div className="flex items-center justify-center gap-2 mt-2">
                  <span className="text-lg text-muted-foreground">
                    {resultData.xp > 0 ? `+${resultData.xp} XP` : `${resultData.xp} XP`}
                  </span>
                </div>
              </>
            )}
          </div>
        ) : (
          <div className="space-y-4" data-testid="problem-resolution">
            <div className="flex items-center justify-between">
              <Badge variant="outline" className="text-xs">
                PKG: {pkg.trackingNumber}
              </Badge>
              <div className={`flex items-center gap-2 ${timeLeft < 10 ? "text-destructive" : "text-muted-foreground"}`}>
                <Clock className="w-4 h-4" />
                <span className="tabular-nums font-bold">{timeLeft}s</span>
              </div>
            </div>
            
            <Card>
              <CardContent className="p-4">
                <p className="text-sm">{scenario.description}</p>
              </CardContent>
            </Card>
            
            <div className="space-y-2">
              <p className="text-sm font-semibold text-muted-foreground">SELECT RESOLUTION:</p>
              {scenario.solutions.map((solution, index) => (
                <button
                  key={solution.id}
                  onClick={() => setSelectedSolution(solution.id)}
                  className={`w-full text-left p-3 rounded-md border transition-all ${
                    selectedSolution === solution.id
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-muted-foreground"
                  }`}
                  data-testid={`solution-${solution.id}`}
                >
                  <div className="flex items-start gap-3">
                    <span className="text-sm font-bold text-muted-foreground">[{index + 1}]</span>
                    <span className="text-sm">{solution.text}</span>
                  </div>
                </button>
              ))}
            </div>
            
            <div className="flex gap-2 pt-2">
              <Button variant="secondary" onClick={handleClose} className="flex-1">
                Cancel
              </Button>
              <Button 
                onClick={handleSubmit} 
                disabled={!selectedSolution}
                className="flex-1"
                data-testid="button-submit-solution"
              >
                Submit Solution
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
