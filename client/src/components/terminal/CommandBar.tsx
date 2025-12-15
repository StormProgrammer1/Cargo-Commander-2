import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  ArrowRightLeft, 
  Tag, 
  Package, 
  SkipForward, 
  User, 
  HelpCircle,
  Terminal
} from "lucide-react";

interface CommandBarProps {
  onSort: () => void;
  onLabel: () => void;
  onPack: () => void;
  onNext: () => void;
  onProfile: () => void;
  onHelp: () => void;
  hasPackage: boolean;
  canSort: boolean;
  canLabel: boolean;
  canPack: boolean;
}

export function CommandBar({
  onSort,
  onLabel,
  onPack,
  onNext,
  onProfile,
  onHelp,
  hasPackage,
  canSort,
  canLabel,
  canPack,
}: CommandBarProps) {
  const [command, setCommand] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      
      switch (e.key.toLowerCase()) {
        case "s":
          if (canSort) onSort();
          break;
        case "p":
          if (canLabel) onLabel();
          break;
        case "m":
          if (canPack) onPack();
          break;
        case "n":
          onNext();
          break;
        case "u":
          onProfile();
          break;
        case "h":
        case "?":
          onHelp();
          break;
        case "/":
          e.preventDefault();
          inputRef.current?.focus();
          break;
      }
    };
    
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onSort, onLabel, onPack, onNext, onProfile, onHelp, canSort, canLabel, canPack]);
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cmd = command.toLowerCase().trim();
    
    switch (cmd) {
      case "sort":
      case "s":
        if (canSort) onSort();
        break;
      case "label":
      case "print":
      case "p":
        if (canLabel) onLabel();
        break;
      case "pack":
      case "materials":
      case "m":
        if (canPack) onPack();
        break;
      case "next":
      case "n":
        onNext();
        break;
      case "profile":
      case "user":
      case "u":
        onProfile();
        break;
      case "help":
      case "h":
      case "?":
        onHelp();
        break;
    }
    
    setCommand("");
  };
  
  return (
    <div className="p-3 border-t border-border bg-card" data-testid="command-bar">
      <form onSubmit={handleSubmit} className="flex items-center gap-3 mb-3">
        <div className="flex items-center gap-2 text-primary">
          <Terminal className="w-4 h-4" />
          <span className="text-sm font-bold">{'>'}</span>
        </div>
        <Input
          ref={inputRef}
          value={command}
          onChange={(e) => setCommand(e.target.value)}
          placeholder="Enter command (or use shortcuts below)..."
          className="flex-1 font-mono text-sm bg-background"
          data-testid="input-command"
        />
        <span className="text-xs text-muted-foreground hidden sm:block">Press / to focus</span>
      </form>
      
      <div className="flex flex-wrap items-center gap-2">
        <Button
          size="sm"
          variant="secondary"
          onClick={onSort}
          disabled={!canSort}
          className="text-xs"
          data-testid="button-cmd-sort"
        >
          <ArrowRightLeft className="w-3 h-3 mr-1" />
          [S]ort
        </Button>
        
        <Button
          size="sm"
          variant="secondary"
          onClick={onLabel}
          disabled={!canLabel}
          className="text-xs"
          data-testid="button-cmd-label"
        >
          <Tag className="w-3 h-3 mr-1" />
          [P]rint Label
        </Button>
        
        <Button
          size="sm"
          variant="secondary"
          onClick={onPack}
          disabled={!canPack}
          className="text-xs"
          data-testid="button-cmd-pack"
        >
          <Package className="w-3 h-3 mr-1" />
          [M]aterials
        </Button>
        
        <div className="h-4 w-px bg-border mx-1" />
        
        <Button
          size="sm"
          variant="secondary"
          onClick={onNext}
          className="text-xs"
          data-testid="button-cmd-next"
        >
          <SkipForward className="w-3 h-3 mr-1" />
          [N]ext
        </Button>
        
        <div className="flex-1" />
        
        <Button
          size="sm"
          variant="ghost"
          onClick={onProfile}
          className="text-xs"
          data-testid="button-cmd-profile"
        >
          <User className="w-3 h-3 mr-1" />
          [U]ser
        </Button>
        
        <Button
          size="sm"
          variant="ghost"
          onClick={onHelp}
          className="text-xs"
          data-testid="button-cmd-help"
        >
          <HelpCircle className="w-3 h-3 mr-1" />
          [H]elp
        </Button>
      </div>
    </div>
  );
}
