import type { Package } from "@shared/schema";
import { SORT_ZONES } from "@shared/schema";
import { getPriorityLabel } from "@/lib/gameState";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Printer, CheckCircle } from "lucide-react";

interface LabelPreviewProps {
  pkg: Package | null;
  open: boolean;
  onClose: () => void;
  onConfirmPrint: () => void;
}

function generateBarcodePattern(): string {
  let pattern = "";
  for (let i = 0; i < 40; i++) {
    pattern += Math.random() > 0.5 ? "█" : "│";
  }
  return pattern;
}

export function LabelPreview({ pkg, open, onClose, onConfirmPrint }: LabelPreviewProps) {
  if (!pkg) return null;
  
  const zone = SORT_ZONES.find(z => z.id === pkg.sortZone);
  const barcode = generateBarcodePattern();
  const dateString = new Date().toISOString().split("T")[0];
  
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Printer className="w-5 h-5" />
            Label Preview
          </DialogTitle>
        </DialogHeader>
        
        <div className="bg-white text-black p-4 rounded-md font-mono text-sm border-2 border-black" data-testid="label-preview">
          <div className="border-2 border-black p-3 space-y-2">
            <div className="text-center border-b-2 border-black pb-2">
              <p className="text-xs">PACKAGE_TERMINAL LOGISTICS</p>
              <p className="text-[10px]">PRIORITY SHIPPING SERVICE</p>
            </div>
            
            <div className="grid grid-cols-2 gap-2 text-xs py-2">
              <div>
                <p className="text-[10px] text-gray-500">FROM:</p>
                <p className="font-bold">{pkg.origin}</p>
              </div>
              <div>
                <p className="text-[10px] text-gray-500">DATE:</p>
                <p className="font-bold">{dateString}</p>
              </div>
            </div>
            
            <div className="border-2 border-black p-2 bg-gray-100">
              <p className="text-[10px] text-gray-500">SHIP TO:</p>
              <p className="font-bold text-lg">{pkg.destination}</p>
            </div>
            
            <div className="grid grid-cols-3 gap-2 text-xs py-2">
              <div>
                <p className="text-[10px] text-gray-500">WEIGHT:</p>
                <p className="font-bold">{pkg.weight} kg</p>
              </div>
              <div>
                <p className="text-[10px] text-gray-500">PRIORITY:</p>
                <p className="font-bold">{getPriorityLabel(pkg.priority)}</p>
              </div>
              <div>
                <p className="text-[10px] text-gray-500">ZONE:</p>
                <p className="font-bold">{zone?.id.toUpperCase() || "N/A"}</p>
              </div>
            </div>
            
            {pkg.isFragile && (
              <div className="border-2 border-black p-1 text-center bg-yellow-100">
                <p className="font-bold text-sm">*** FRAGILE - HANDLE WITH CARE ***</p>
              </div>
            )}
            
            <div className="pt-2 border-t-2 border-black">
              <p className="text-center text-xs tracking-widest">{barcode}</p>
              <p className="text-center text-xs mt-1 font-bold">{pkg.trackingNumber}</p>
            </div>
          </div>
        </div>
        
        <div className="flex gap-2 mt-2">
          <Button variant="secondary" onClick={onClose} className="flex-1">
            Cancel
          </Button>
          <Button onClick={onConfirmPrint} className="flex-1" data-testid="button-confirm-print">
            <CheckCircle className="w-4 h-4 mr-2" />
            Confirm Print
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
