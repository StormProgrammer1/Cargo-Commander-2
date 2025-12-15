import type { Package } from "@shared/schema";
import { SORT_ZONES } from "@shared/schema";
import { getSortZoneForDestination, getPriorityLabel, getPrioritySymbol } from "@/lib/gameState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MapPin, Package as PackageIcon, Scale, Ruler, AlertTriangle, ArrowRight, Tag } from "lucide-react";

interface PackageDetailsProps {
  pkg: Package | null;
  onSort: (zoneId: string) => void;
  onPrintLabel: () => void;
  onOpenPacking: () => void;
  onResolveProblem: () => void;
}

export function PackageDetails({ pkg, onSort, onPrintLabel, onOpenPacking, onResolveProblem }: PackageDetailsProps) {
  if (!pkg) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="text-center text-muted-foreground">
          <PackageIcon className="w-16 h-16 mx-auto mb-4 opacity-30" />
          <p className="text-lg">[SELECT PACKAGE TO BEGIN]</p>
          <p className="text-sm mt-2">Choose a package from the queue to view details and process</p>
        </div>
      </div>
    );
  }
  
  const correctZone = getSortZoneForDestination(pkg.destination);
  const dimensions = `${pkg.length} x ${pkg.width} x ${pkg.height} cm`;
  
  return (
    <div className="flex-1 p-4 overflow-auto terminal-scroll" data-testid="package-details">
      <div className="max-w-3xl mx-auto space-y-4">
        {pkg.hasProblem && (
          <Card className="border-destructive bg-destructive/5">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <AlertTriangle className="w-6 h-6 text-destructive" />
                <div>
                  <p className="font-semibold text-destructive">[PROBLEM DETECTED]</p>
                  <p className="text-sm text-muted-foreground">This package requires attention before processing</p>
                </div>
                <Button 
                  variant="destructive" 
                  className="ml-auto"
                  onClick={onResolveProblem}
                  data-testid="button-resolve-problem"
                >
                  RESOLVE ISSUE
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
        
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between gap-4">
              <div>
                <CardTitle className="text-2xl tracking-tight text-glow" data-testid="text-tracking-number">
                  {pkg.trackingNumber}
                </CardTitle>
                <p className="text-sm text-muted-foreground mt-1">Package Manifest</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge 
                  variant={pkg.status === "problem" ? "destructive" : "secondary"}
                  className="uppercase text-xs"
                >
                  {pkg.status}
                </Badge>
                {pkg.isFragile && (
                  <Badge variant="outline" className="border-chart-2 text-chart-2 text-xs">
                    FRAGILE
                  </Badge>
                )}
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4 text-sm font-mono">
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-xs text-muted-foreground uppercase">Origin</p>
                    <p className="font-semibold">{pkg.origin}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <ArrowRight className="w-4 h-4 text-primary mt-0.5" />
                  <div>
                    <p className="text-xs text-muted-foreground uppercase">Destination</p>
                    <p className="font-semibold">{pkg.destination}</p>
                  </div>
                </div>
              </div>
              
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <Scale className="w-4 h-4 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-xs text-muted-foreground uppercase">Weight</p>
                    <p className="font-semibold tabular-nums">{pkg.weight} kg</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Ruler className="w-4 h-4 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-xs text-muted-foreground uppercase">Dimensions</p>
                    <p className="font-semibold tabular-nums">{dimensions}</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="mt-4 pt-4 border-t border-border">
              <div className="flex items-center gap-3">
                <span className="text-xs text-muted-foreground uppercase">Priority:</span>
                <span className={`priority-${pkg.priority}`}>{getPrioritySymbol(pkg.priority)}</span>
                <span className={`text-sm font-semibold uppercase priority-${pkg.priority}`}>
                  {getPriorityLabel(pkg.priority)}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
        
        {!pkg.hasProblem && (
          <>
            {!pkg.sortZone && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-primary" />
                    SORT TO ZONE
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-xs text-muted-foreground mb-3">
                    {'>'} SYSTEM RECOMMENDS: <span className="text-primary font-semibold">
                      {SORT_ZONES.find(z => z.id === correctZone)?.name || "Unknown Zone"}
                    </span>
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {SORT_ZONES.map((zone) => (
                      <Button
                        key={zone.id}
                        variant={zone.id === correctZone ? "default" : "secondary"}
                        className="justify-start text-left h-auto py-2"
                        onClick={() => onSort(zone.id)}
                        data-testid={`button-sort-${zone.id}`}
                      >
                        <div>
                          <div className="font-semibold text-xs">{zone.name}</div>
                          <div className="text-[10px] opacity-70 truncate max-w-[180px]">
                            {zone.destinations.slice(0, 2).join(", ")}...
                          </div>
                        </div>
                      </Button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
            
            {pkg.sortZone && !pkg.labelPrinted && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Tag className="w-4 h-4 text-primary" />
                    GENERATE LABEL
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Button 
                    onClick={onPrintLabel} 
                    className="w-full"
                    data-testid="button-print-label"
                  >
                    [P] PRINT SHIPPING LABEL
                  </Button>
                </CardContent>
              </Card>
            )}
            
            {pkg.labelPrinted && !pkg.packagingMaterials && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <PackageIcon className="w-4 h-4 text-primary" />
                    SELECT PACKAGING
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Button 
                    onClick={onOpenPacking} 
                    className="w-full"
                    data-testid="button-open-packing"
                  >
                    [M] CHOOSE MATERIALS
                  </Button>
                </CardContent>
              </Card>
            )}
            
            {pkg.packagingMaterials && pkg.packagingMaterials.length > 0 && (
              <Card className="border-primary">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3 text-primary">
                    <PackageIcon className="w-6 h-6" />
                    <div>
                      <p className="font-semibold">[PACKAGE COMPLETE]</p>
                      <p className="text-sm text-muted-foreground">Ready for shipment</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </>
        )}
      </div>
    </div>
  );
}
