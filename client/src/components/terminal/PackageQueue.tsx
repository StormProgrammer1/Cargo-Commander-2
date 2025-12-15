import type { Package } from "@shared/schema";
import { getPrioritySymbol, getPriorityLabel, getStatusSymbol } from "@/lib/gameState";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, Package as PackageIcon, ArrowRight } from "lucide-react";

interface PackageQueueProps {
  packages: Package[];
  selectedId: string | null;
  onSelect: (pkg: Package) => void;
}

export function PackageQueue({ packages, selectedId, onSelect }: PackageQueueProps) {
  const pendingPackages = packages.filter(p => p.status === "pending" || p.status === "problem");
  
  return (
    <div className="flex flex-col h-full border-r border-border bg-card/50" data-testid="package-queue">
      <div className="p-3 border-b border-border bg-card">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <PackageIcon className="w-4 h-4 text-primary" />
            <span className="text-sm font-semibold uppercase tracking-wide">Incoming Queue</span>
          </div>
          <Badge variant="secondary" className="text-xs tabular-nums">
            {pendingPackages.length} PENDING
          </Badge>
        </div>
      </div>
      
      <ScrollArea className="flex-1 terminal-scroll">
        <div className="p-2 space-y-2">
          {pendingPackages.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground text-sm">
              <PackageIcon className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p>[NO PACKAGES IN QUEUE]</p>
              <p className="text-xs mt-1">Waiting for incoming shipments...</p>
            </div>
          ) : (
            pendingPackages.map((pkg) => (
              <button
                key={pkg.id}
                onClick={() => onSelect(pkg)}
                className={`w-full text-left p-3 rounded-md border transition-all package-item ${
                  selectedId === pkg.id 
                    ? "selected border-primary bg-primary/5" 
                    : "border-border bg-card"
                }`}
                data-testid={`package-item-${pkg.id}`}
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <span className={`text-xs ${pkg.hasProblem ? "text-destructive" : "text-muted-foreground"}`}>
                      {getStatusSymbol(pkg.status)}
                    </span>
                    <span className="text-sm font-bold tracking-tight">{pkg.trackingNumber}</span>
                  </div>
                  {pkg.hasProblem && (
                    <AlertTriangle className="w-4 h-4 text-destructive flex-shrink-0" />
                  )}
                </div>
                
                <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
                  <div className="flex items-center gap-1">
                    <span className="text-muted-foreground">TO:</span>
                    <span className="truncate">{pkg.destination.split(",")[0]}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-muted-foreground">WT:</span>
                    <span className="tabular-nums">{pkg.weight} kg</span>
                  </div>
                </div>
                
                <div className="flex items-center justify-between mt-2">
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] priority-${pkg.priority}`}>{getPrioritySymbol(pkg.priority)}</span>
                    <span className={`text-[10px] uppercase priority-${pkg.priority}`}>{getPriorityLabel(pkg.priority)}</span>
                  </div>
                  {pkg.isFragile && (
                    <Badge variant="outline" className="text-[10px] h-4 px-1 border-chart-2 text-chart-2">
                      FRAGILE
                    </Badge>
                  )}
                </div>
              </button>
            ))
          )}
        </div>
      </ScrollArea>
      
      <div className="p-3 border-t border-border bg-card text-xs">
        <div className="flex items-center gap-2 text-muted-foreground">
          <ArrowRight className="w-3 h-3" />
          <span>Click package to process</span>
        </div>
      </div>
    </div>
  );
}
