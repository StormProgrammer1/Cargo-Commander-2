import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Package, Terminal, ArrowRight } from "lucide-react";

interface OnboardingModalProps {
  open: boolean;
  onComplete: (name: string) => void;
}

export function OnboardingModal({ open, onComplete }: OnboardingModalProps) {
  const [name, setName] = useState("");
  const [step, setStep] = useState(0);
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onComplete(name.trim());
    }
  };
  
  return (
    <Dialog open={open}>
      <DialogContent className="max-w-md" onPointerDownOutside={(e) => e.preventDefault()}>
        {step === 0 ? (
          <div className="text-center py-4" data-testid="onboarding-intro">
            <div className="relative inline-block mb-4">
              <Package className="w-16 h-16 text-primary" />
              <Terminal className="w-8 h-8 text-chart-2 absolute -bottom-1 -right-1" />
            </div>
            
            <pre className="ascii-box text-primary text-xs mb-4 mx-auto">
{`╔═══════════════════════════════════╗
║                                   ║
║   PACKAGE_TERMINAL v2.4.1         ║
║   LOGISTICS OPERATIONS SYSTEM     ║
║                                   ║
╚═══════════════════════════════════╝`}
            </pre>
            
            <DialogHeader className="text-center">
              <DialogTitle className="text-xl">Welcome, Operator</DialogTitle>
              <DialogDescription className="text-sm">
                You have been assigned to the central package processing facility. 
                Your duties include sorting, labeling, and packaging incoming shipments.
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-2 text-sm text-left mt-4 p-4 bg-muted/50 rounded-md">
              <p className="text-muted-foreground">{'>'} Your objectives:</p>
              <ul className="space-y-1 pl-4">
                <li className="flex items-center gap-2">
                  <span className="text-primary">1.</span>
                  <span>Process packages efficiently and accurately</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-primary">2.</span>
                  <span>Resolve problems with damaged or mislabeled items</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-primary">3.</span>
                  <span>Build streaks and earn XP to advance in rank</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-primary">4.</span>
                  <span>Rise through the logistics career ladder</span>
                </li>
              </ul>
            </div>
            
            <Button 
              className="w-full mt-4" 
              onClick={() => setStep(1)}
              data-testid="button-continue-onboarding"
            >
              Begin Orientation
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4" data-testid="onboarding-form">
            <DialogHeader>
              <DialogTitle>Operator Registration</DialogTitle>
              <DialogDescription>
                Enter your operator ID to access the terminal
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-2">
              <Label htmlFor="operator-name" className="text-sm font-mono">
                {'>'} ENTER OPERATOR NAME:
              </Label>
              <Input
                id="operator-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name..."
                className="font-mono"
                autoFocus
                data-testid="input-operator-name"
              />
            </div>
            
            <div className="text-xs text-muted-foreground p-3 bg-muted/50 rounded-md">
              <p>[NOTICE] Your progress will be saved automatically.</p>
              <p>Starting rank: Trainee Sorter (Level 1)</p>
            </div>
            
            <Button 
              type="submit" 
              className="w-full" 
              disabled={!name.trim()}
              data-testid="button-start-shift"
            >
              Start Shift
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
