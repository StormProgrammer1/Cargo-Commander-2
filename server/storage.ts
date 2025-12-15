import type { Package, InsertPackage, PlayerStats, InsertPlayerStats } from "@shared/schema";
import { RANKS, DESTINATIONS } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getPlayer(): Promise<PlayerStats | undefined>;
  createPlayer(player: InsertPlayerStats): Promise<PlayerStats>;
  updatePlayer(updates: Partial<PlayerStats>): Promise<PlayerStats | undefined>;
  
  getPackages(): Promise<Package[]>;
  getPackage(id: string): Promise<Package | undefined>;
  createPackage(pkg: InsertPackage): Promise<Package>;
  updatePackage(id: string, updates: Partial<Package>): Promise<Package | undefined>;
  deletePackage(id: string): Promise<boolean>;
}

function generateTrackingNumber(): string {
  const prefix = "PKG";
  const year = new Date().getFullYear();
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `${prefix}-${year}-${random}`;
}

function generateRandomPackage(hasProblem: boolean = false): InsertPackage {
  const origins = ["Warehouse A", "Warehouse B", "Distribution Center", "Fulfillment Hub", "Regional Depot"];
  const priorities = ["standard", "express", "priority", "overnight"] as const;
  const problemTypes = ["damaged", "incorrect_label", "wrong_destination", "overweight", "hazardous_unmarked", "missing_documentation"] as const;
  
  return {
    trackingNumber: generateTrackingNumber(),
    origin: origins[Math.floor(Math.random() * origins.length)],
    destination: DESTINATIONS[Math.floor(Math.random() * DESTINATIONS.length)],
    weight: Math.round((Math.random() * 45 + 0.5) * 10) / 10,
    length: Math.floor(Math.random() * 80 + 10),
    width: Math.floor(Math.random() * 60 + 10),
    height: Math.floor(Math.random() * 50 + 5),
    priority: priorities[Math.floor(Math.random() * priorities.length)],
    status: "pending",
    isFragile: Math.random() > 0.7,
    hasProblem,
    problemType: hasProblem ? problemTypes[Math.floor(Math.random() * problemTypes.length)] : null,
    sortZone: null,
    packagingMaterials: null,
    labelPrinted: false,
  };
}

export class MemStorage implements IStorage {
  private player: PlayerStats | undefined;
  private packages: Map<string, Package>;
  private packageSpawnInterval: NodeJS.Timeout | null = null;

  constructor() {
    this.packages = new Map();
    this.initializePackages();
  }

  private initializePackages() {
    for (let i = 0; i < 5; i++) {
      const hasProblem = Math.random() > 0.7;
      const pkg = generateRandomPackage(hasProblem);
      const id = randomUUID();
      this.packages.set(id, { ...pkg, id });
    }
  }

  private startPackageSpawning() {
    if (this.packageSpawnInterval) return;
    
    this.packageSpawnInterval = setInterval(() => {
      const pendingCount = Array.from(this.packages.values()).filter(
        p => p.status === "pending" || p.status === "problem"
      ).length;
      
      if (pendingCount < 10) {
        const hasProblem = Math.random() > 0.75;
        const pkg = generateRandomPackage(hasProblem);
        const id = randomUUID();
        this.packages.set(id, { ...pkg, id });
      }
    }, 8000);
  }

  async getPlayer(): Promise<PlayerStats | undefined> {
    return this.player;
  }

  async createPlayer(insertPlayer: InsertPlayerStats): Promise<PlayerStats> {
    const id = randomUUID();
    this.player = {
      id,
      name: insertPlayer.name,
      rank: 1,
      xp: 0,
      packagesProcessed: 0,
      accuracy: 100,
      currentStreak: 0,
      bestStreak: 0,
      problemsSolved: 0,
      labelsGenerated: 0,
      totalScore: 0,
      shiftStartTime: new Date().toISOString(),
    };
    
    this.startPackageSpawning();
    
    return this.player;
  }

  async updatePlayer(updates: Partial<PlayerStats>): Promise<PlayerStats | undefined> {
    if (!this.player) return undefined;
    
    this.player = { ...this.player, ...updates };
    
    const currentRank = RANKS.find(r => r.level === this.player!.rank);
    const nextRank = RANKS.find(r => r.level === this.player!.rank + 1);
    
    if (nextRank && this.player.xp >= nextRank.xpRequired) {
      this.player.rank = nextRank.level;
    }
    
    return this.player;
  }

  async getPackages(): Promise<Package[]> {
    return Array.from(this.packages.values());
  }

  async getPackage(id: string): Promise<Package | undefined> {
    return this.packages.get(id);
  }

  async createPackage(insertPkg: InsertPackage): Promise<Package> {
    const id = randomUUID();
    const pkg: Package = { ...insertPkg, id };
    this.packages.set(id, pkg);
    return pkg;
  }

  async updatePackage(id: string, updates: Partial<Package>): Promise<Package | undefined> {
    const pkg = this.packages.get(id);
    if (!pkg) return undefined;
    
    const updated = { ...pkg, ...updates };
    this.packages.set(id, updated);
    return updated;
  }

  async deletePackage(id: string): Promise<boolean> {
    return this.packages.delete(id);
  }
}

export const storage = new MemStorage();
