import { useState, useEffect, useCallback } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { Package, PlayerStats } from "@shared/schema";
import { getSortZoneForDestination, shouldLevelUp, getRecommendedPackaging } from "@/lib/gameState";
import { useToast } from "@/hooks/use-toast";
import { TerminalHeader } from "@/components/terminal/TerminalHeader";
import { StatusBar } from "@/components/terminal/StatusBar";
import { PackageQueue } from "@/components/terminal/PackageQueue";
import { PackageDetails } from "@/components/terminal/PackageDetails";
import { LabelPreview } from "@/components/terminal/LabelPreview";
import { MaterialSelection } from "@/components/terminal/MaterialSelection";
import { ProblemResolution } from "@/components/terminal/ProblemResolution";
import { RankDisplay } from "@/components/terminal/RankDisplay";
import { PromotionModal } from "@/components/terminal/PromotionModal";
import { CommandBar } from "@/components/terminal/CommandBar";
import { HelpModal } from "@/components/terminal/HelpModal";
import { OnboardingModal } from "@/components/terminal/OnboardingModal";

export default function TerminalPage() {
  const { toast } = useToast();
  const [selectedPackageId, setSelectedPackageId] = useState<string | null>(null);
  const [showLabelPreview, setShowLabelPreview] = useState(false);
  const [showMaterialSelection, setShowMaterialSelection] = useState(false);
  const [showProblemResolution, setShowProblemResolution] = useState(false);
  const [showRankDisplay, setShowRankDisplay] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [showPromotion, setShowPromotion] = useState(false);
  const [newRank, setNewRank] = useState(0);
  const [showOnboarding, setShowOnboarding] = useState(false);

  const { data: player, isLoading: playerLoading } = useQuery<PlayerStats>({
    queryKey: ["/api/player"],
  });

  const { data: packages = [], isLoading: packagesLoading } = useQuery<Package[]>({
    queryKey: ["/api/packages"],
  });

  useEffect(() => {
    if (!playerLoading && !player) {
      setShowOnboarding(true);
    }
  }, [player, playerLoading]);

  const selectedPackage = packages.find(p => p.id === selectedPackageId) || null;

  const createPlayerMutation = useMutation({
    mutationFn: async (name: string) => {
      const res = await apiRequest("POST", "/api/player", { name });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/player"] });
      setShowOnboarding(false);
      toast({
        title: "[SYSTEM] Operator registered",
        description: "Welcome to PackageTerminal. Your shift has begun.",
      });
    },
  });

  const sortPackageMutation = useMutation({
    mutationFn: async ({ packageId, zoneId }: { packageId: string; zoneId: string }) => {
      const res = await apiRequest("POST", `/api/packages/${packageId}/sort`, { zoneId });
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/packages"] });
      queryClient.invalidateQueries({ queryKey: ["/api/player"] });
      
      if (data.correct) {
        toast({
          title: "[SUCCESS] Package sorted",
          description: `+${data.xpGained} XP - Correct zone assignment`,
        });
      } else {
        toast({
          title: "[WARNING] Suboptimal routing",
          description: `Package sorted, but not to recommended zone`,
          variant: "destructive",
        });
      }
      
      checkForPromotion(data.newXP, data.newRank);
    },
  });

  const printLabelMutation = useMutation({
    mutationFn: async (packageId: string) => {
      const res = await apiRequest("POST", `/api/packages/${packageId}/label`);
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/packages"] });
      queryClient.invalidateQueries({ queryKey: ["/api/player"] });
      setShowLabelPreview(false);
      
      toast({
        title: "[SUCCESS] Label printed",
        description: `+${data.xpGained} XP`,
      });
      
      checkForPromotion(data.newXP, data.newRank);
    },
  });

  const packPackageMutation = useMutation({
    mutationFn: async ({ packageId, materials }: { packageId: string; materials: string[] }) => {
      const res = await apiRequest("POST", `/api/packages/${packageId}/pack`, { materials });
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/packages"] });
      queryClient.invalidateQueries({ queryKey: ["/api/player"] });
      setShowMaterialSelection(false);
      
      toast({
        title: "[SUCCESS] Package complete",
        description: `+${data.xpGained} XP - Ready for shipment`,
      });
      
      checkForPromotion(data.newXP, data.newRank);
      
      setTimeout(() => {
        setSelectedPackageId(null);
      }, 1500);
    },
  });

  const resolveProblemMutation = useMutation({
    mutationFn: async ({ packageId, solution, xpGained, isCorrect }: { 
      packageId: string; 
      solution: string; 
      xpGained: number;
      isCorrect: boolean;
    }) => {
      const res = await apiRequest("POST", `/api/packages/${packageId}/resolve`, { 
        solution, 
        xpGained,
        isCorrect 
      });
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/packages"] });
      queryClient.invalidateQueries({ queryKey: ["/api/player"] });
      setShowProblemResolution(false);
      
      checkForPromotion(data.newXP, data.newRank);
    },
  });

  const checkForPromotion = (newXP: number, currentRank: number) => {
    if (player && shouldLevelUp(newXP, player.rank) && currentRank > player.rank) {
      setNewRank(currentRank);
      setShowPromotion(true);
    }
  };

  const handleSelectPackage = (pkg: Package) => {
    setSelectedPackageId(pkg.id);
  };

  const handleSort = (zoneId: string) => {
    if (selectedPackage) {
      sortPackageMutation.mutate({ packageId: selectedPackage.id, zoneId });
    }
  };

  const handlePrintLabel = () => {
    setShowLabelPreview(true);
  };

  const handleConfirmPrint = () => {
    if (selectedPackage) {
      printLabelMutation.mutate(selectedPackage.id);
    }
  };

  const handleOpenPacking = () => {
    setShowMaterialSelection(true);
  };

  const handleConfirmMaterials = (materials: string[]) => {
    if (selectedPackage) {
      packPackageMutation.mutate({ packageId: selectedPackage.id, materials });
    }
  };

  const handleResolveProblem = () => {
    setShowProblemResolution(true);
  };

  const handleProblemResolved = (solution: string, xpGained: number, isCorrect: boolean) => {
    if (selectedPackage) {
      resolveProblemMutation.mutate({ 
        packageId: selectedPackage.id, 
        solution, 
        xpGained,
        isCorrect 
      });
    }
  };

  const handleNextPackage = () => {
    const pending = packages.filter(p => p.status === "pending" || p.status === "problem");
    if (pending.length > 0) {
      const current = pending.findIndex(p => p.id === selectedPackageId);
      const next = (current + 1) % pending.length;
      setSelectedPackageId(pending[next].id);
    }
  };

  const canSort = selectedPackage && !selectedPackage.hasProblem && !selectedPackage.sortZone;
  const canLabel = selectedPackage && selectedPackage.sortZone && !selectedPackage.labelPrinted && !selectedPackage.hasProblem;
  const canPack = selectedPackage && selectedPackage.labelPrinted && !selectedPackage.packagingMaterials && !selectedPackage.hasProblem;

  const pendingCount = packages.filter(p => p.status === "pending" || p.status === "problem").length;

  if (playerLoading || packagesLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="text-4xl font-bold text-primary text-glow mb-2">PACKAGE_TERMINAL</div>
          <div className="text-sm text-muted-foreground">
            Initializing systems<span className="cursor-blink">_</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-background scanlines crt-glow relative" data-testid="terminal-page">
      <TerminalHeader player={player || null} />
      
      <div className="flex-1 flex overflow-hidden">
        <div className="w-72 flex-shrink-0">
          <PackageQueue
            packages={packages}
            selectedId={selectedPackageId}
            onSelect={handleSelectPackage}
          />
        </div>
        
        <PackageDetails
          pkg={selectedPackage}
          onSort={handleSort}
          onPrintLabel={handlePrintLabel}
          onOpenPacking={handleOpenPacking}
          onResolveProblem={handleResolveProblem}
        />
      </div>
      
      <CommandBar
        onSort={() => {
          if (canSort) {
            toast({ 
              title: "[INFO] Select a zone", 
              description: "Click a zone button in the package details to sort" 
            });
          }
        }}
        onLabel={handlePrintLabel}
        onPack={handleOpenPacking}
        onNext={handleNextPackage}
        onProfile={() => setShowRankDisplay(true)}
        onHelp={() => setShowHelpModal(true)}
        hasPackage={!!selectedPackage}
        canSort={!!canSort}
        canLabel={!!canLabel}
        canPack={!!canPack}
      />
      
      <StatusBar player={player || null} queueCount={pendingCount} />
      
      <OnboardingModal
        open={showOnboarding}
        onComplete={(name) => createPlayerMutation.mutate(name)}
      />
      
      <LabelPreview
        pkg={selectedPackage}
        open={showLabelPreview}
        onClose={() => setShowLabelPreview(false)}
        onConfirmPrint={handleConfirmPrint}
      />
      
      <MaterialSelection
        pkg={selectedPackage}
        open={showMaterialSelection}
        onClose={() => setShowMaterialSelection(false)}
        onConfirm={handleConfirmMaterials}
      />
      
      <ProblemResolution
        pkg={selectedPackage}
        open={showProblemResolution}
        onClose={() => setShowProblemResolution(false)}
        onResolve={handleProblemResolved}
      />
      
      <RankDisplay
        player={player || null}
        open={showRankDisplay}
        onClose={() => setShowRankDisplay(false)}
      />
      
      <PromotionModal
        newRank={newRank}
        open={showPromotion}
        onClose={() => setShowPromotion(false)}
      />
      
      <HelpModal
        open={showHelpModal}
        onClose={() => setShowHelpModal(false)}
      />
    </div>
  );
}
