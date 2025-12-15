import { useState } from "react";
import type { Package } from "@shared/schema";
import { PACKAGING_MATERIALS } from "@shared/schema";
import { getRecommendedPackaging } from "@/lib/gameState";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Package as PackageIcon, Box, Sparkles, DollarSign } from "lucide-react";

interface MaterialSelectionProps {
  pkg: Package | null;
  open: boolean;
  onClose: () => void;
  onConfirm: (materials: string[]) => void;
}

export function MaterialSelection({ pkg, open, onClose, onConfirm }: MaterialSelectionProps) {
  const [selectedMaterials, setSelectedMaterials] = useState<string[]>([]);
  
  if (!pkg) return null;
  
  const recommended = getRecommendedPackaging(pkg);
  
  const toggleMaterial = (materialId: string) => {
    setSelectedMaterials(prev => 
      prev.includes(materialId) 
        ? prev.filter(m => m !== materialId)
        : [...prev, materialId]
    );
  };
  
  const totalCost = selectedMaterials.reduce((sum, id) => {
    const material = PACKAGING_MATERIALS.find(m => m.id === id);
    return sum + (material?.cost || 0);
  }, 0);
  
  const handleConfirm = () => {
    onConfirm(selectedMaterials);
    setSelectedMaterials([]);
  };
  
  const handleClose = () => {
    setSelectedMaterials([]);
    onClose();
  };
  
  const boxMaterials = PACKAGING_MATERIALS.filter(m => m.id.startsWith("box_"));
  const packingMaterials = PACKAGING_MATERIALS.filter(m => !m.id.startsWith("box_"));
  
  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <PackageIcon className="w-5 h-5" />
            Select Packaging Materials
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4" data-testid="material-selection">
          <div className="p-3 bg-muted/50 rounded-md text-sm">
            <div className="flex items-center gap-2 text-primary mb-1">
              <Sparkles className="w-4 h-4" />
              <span className="font-semibold">SYSTEM RECOMMENDATION</span>
            </div>
            <p className="text-muted-foreground text-xs">
              Based on package dimensions ({pkg.length}x{pkg.width}x{pkg.height} cm), 
              weight ({pkg.weight} kg){pkg.isFragile ? ", and FRAGILE contents" : ""}:
            </p>
            <div className="flex flex-wrap gap-1 mt-2">
              {recommended.map(id => {
                const mat = PACKAGING_MATERIALS.find(m => m.id === id);
                return (
                  <Badge key={id} variant="secondary" className="text-xs">
                    {mat?.name}
                  </Badge>
                );
              })}
            </div>
          </div>
          
          <div>
            <h4 className="text-sm font-semibold mb-2 flex items-center gap-2">
              <Box className="w-4 h-4" />
              Box Size
            </h4>
            <div className="grid grid-cols-2 gap-2">
              {boxMaterials.map(material => (
                <label
                  key={material.id}
                  className={`flex items-start gap-3 p-3 rounded-md border cursor-pointer transition-colors ${
                    selectedMaterials.includes(material.id)
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-muted-foreground"
                  }`}
                  data-testid={`material-${material.id}`}
                >
                  <Checkbox
                    checked={selectedMaterials.includes(material.id)}
                    onCheckedChange={() => toggleMaterial(material.id)}
                  />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">{material.name}</span>
                      {recommended.includes(material.id) && (
                        <Badge variant="outline" className="text-[10px] h-4 px-1 border-primary text-primary">
                          REC
                        </Badge>
                      )}
                    </div>
                    <div className="text-xs text-muted-foreground mt-0.5">
                      {material.dimensions} | Max {material.maxWeight}kg
                    </div>
                    <div className="text-xs text-chart-2 mt-0.5">
                      ${material.cost.toFixed(2)}
                    </div>
                  </div>
                </label>
              ))}
            </div>
          </div>
          
          <div>
            <h4 className="text-sm font-semibold mb-2 flex items-center gap-2">
              <Sparkles className="w-4 h-4" />
              Packing Materials
            </h4>
            <div className="grid grid-cols-2 gap-2">
              {packingMaterials.map(material => (
                <label
                  key={material.id}
                  className={`flex items-start gap-3 p-3 rounded-md border cursor-pointer transition-colors ${
                    selectedMaterials.includes(material.id)
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-muted-foreground"
                  }`}
                  data-testid={`material-${material.id}`}
                >
                  <Checkbox
                    checked={selectedMaterials.includes(material.id)}
                    onCheckedChange={() => toggleMaterial(material.id)}
                  />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">{material.name}</span>
                      {recommended.includes(material.id) && (
                        <Badge variant="outline" className="text-[10px] h-4 px-1 border-primary text-primary">
                          REC
                        </Badge>
                      )}
                    </div>
                    <div className="text-xs text-chart-2 mt-0.5">
                      ${material.cost.toFixed(2)}
                    </div>
                  </div>
                </label>
              ))}
            </div>
          </div>
        </div>
        
        <DialogFooter className="flex items-center justify-between sm:justify-between">
          <div className="flex items-center gap-2 text-sm">
            <DollarSign className="w-4 h-4 text-chart-2" />
            <span className="text-muted-foreground">Total Cost:</span>
            <span className="font-bold text-chart-2">${totalCost.toFixed(2)}</span>
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={handleClose}>
              Cancel
            </Button>
            <Button 
              onClick={handleConfirm} 
              disabled={selectedMaterials.length === 0}
              data-testid="button-confirm-materials"
            >
              Confirm Selection
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
