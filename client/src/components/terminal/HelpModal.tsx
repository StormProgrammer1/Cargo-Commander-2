import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Keyboard, Package, AlertTriangle, Award, Tag, Box } from "lucide-react";

interface HelpModalProps {
  open: boolean;
  onClose: () => void;
}

export function HelpModal({ open, onClose }: HelpModalProps) {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[80vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Keyboard className="w-5 h-5" />
            Terminal Guide
          </DialogTitle>
        </DialogHeader>
        
        <ScrollArea className="max-h-[60vh]">
          <div className="space-y-6 pr-4" data-testid="help-modal">
            <section>
              <h3 className="text-sm font-semibold flex items-center gap-2 mb-2">
                <Keyboard className="w-4 h-4 text-primary" />
                Keyboard Shortcuts
              </h3>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div className="flex items-center justify-between p-2 bg-muted/50 rounded">
                  <span>Sort Package</span>
                  <kbd className="px-2 py-0.5 bg-background rounded text-xs font-mono">S</kbd>
                </div>
                <div className="flex items-center justify-between p-2 bg-muted/50 rounded">
                  <span>Print Label</span>
                  <kbd className="px-2 py-0.5 bg-background rounded text-xs font-mono">P</kbd>
                </div>
                <div className="flex items-center justify-between p-2 bg-muted/50 rounded">
                  <span>Materials</span>
                  <kbd className="px-2 py-0.5 bg-background rounded text-xs font-mono">M</kbd>
                </div>
                <div className="flex items-center justify-between p-2 bg-muted/50 rounded">
                  <span>Next Package</span>
                  <kbd className="px-2 py-0.5 bg-background rounded text-xs font-mono">N</kbd>
                </div>
                <div className="flex items-center justify-between p-2 bg-muted/50 rounded">
                  <span>User Profile</span>
                  <kbd className="px-2 py-0.5 bg-background rounded text-xs font-mono">U</kbd>
                </div>
                <div className="flex items-center justify-between p-2 bg-muted/50 rounded">
                  <span>Help</span>
                  <kbd className="px-2 py-0.5 bg-background rounded text-xs font-mono">H</kbd>
                </div>
                <div className="flex items-center justify-between p-2 bg-muted/50 rounded col-span-2">
                  <span>Focus Command Line</span>
                  <kbd className="px-2 py-0.5 bg-background rounded text-xs font-mono">/</kbd>
                </div>
              </div>
            </section>
            
            <section>
              <h3 className="text-sm font-semibold flex items-center gap-2 mb-2">
                <Package className="w-4 h-4 text-primary" />
                Package Processing
              </h3>
              <div className="space-y-2 text-sm text-muted-foreground">
                <p>1. Select a package from the queue on the left</p>
                <p>2. Sort the package to the correct zone based on destination</p>
                <p>3. Print the shipping label</p>
                <p>4. Select appropriate packaging materials</p>
                <p>5. Package is marked complete and shipped</p>
              </div>
            </section>
            
            <section>
              <h3 className="text-sm font-semibold flex items-center gap-2 mb-2">
                <AlertTriangle className="w-4 h-4 text-destructive" />
                Problem Packages
              </h3>
              <div className="space-y-2 text-sm text-muted-foreground">
                <p>Some packages have issues that require resolution:</p>
                <ul className="list-disc list-inside space-y-1 pl-2">
                  <li>Damaged packaging</li>
                  <li>Incorrect labels</li>
                  <li>Wrong destination routing</li>
                  <li>Overweight shipments</li>
                  <li>Unmarked hazardous materials</li>
                  <li>Missing documentation</li>
                </ul>
                <p className="text-xs">Choose the correct solution quickly for bonus XP!</p>
              </div>
            </section>
            
            <section>
              <h3 className="text-sm font-semibold flex items-center gap-2 mb-2">
                <Award className="w-4 h-4 text-primary" />
                Scoring & Ranks
              </h3>
              <div className="space-y-2 text-sm text-muted-foreground">
                <p>Earn XP by processing packages correctly:</p>
                <ul className="list-disc list-inside space-y-1 pl-2">
                  <li>Correct sorting: +10 XP</li>
                  <li>Label printing: +5 XP</li>
                  <li>Proper packaging: +8 XP</li>
                  <li>Problem resolution: +10-20 XP</li>
                </ul>
                <p>Build streaks for combo bonuses. Incorrect actions reduce accuracy.</p>
              </div>
            </section>
            
            <section>
              <h3 className="text-sm font-semibold flex items-center gap-2 mb-2">
                <Tag className="w-4 h-4 text-primary" />
                Priority Levels
              </h3>
              <div className="space-y-1 text-sm">
                <div className="flex items-center gap-2">
                  <span className="priority-standard">█░░░</span>
                  <span>Standard - Normal delivery</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="priority-express">██░░</span>
                  <span>Express - 2-3 day delivery</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="priority-priority">███░</span>
                  <span>Priority - Next day delivery</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="priority-overnight">████</span>
                  <span>Overnight - Same day urgent</span>
                </div>
              </div>
            </section>
            
            <section>
              <h3 className="text-sm font-semibold flex items-center gap-2 mb-2">
                <Box className="w-4 h-4 text-primary" />
                Packaging Tips
              </h3>
              <div className="space-y-2 text-sm text-muted-foreground">
                <p>The system recommends materials based on:</p>
                <ul className="list-disc list-inside space-y-1 pl-2">
                  <li>Package dimensions - choose appropriate box size</li>
                  <li>Weight - heavy items need reinforced tape</li>
                  <li>Fragile contents - use bubble wrap and peanuts</li>
                </ul>
                <p className="text-xs">Following recommendations improves accuracy score.</p>
              </div>
            </section>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
