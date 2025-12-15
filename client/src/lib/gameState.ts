import { useState, useCallback } from "react";
import type { Package, PlayerStats, PriorityLevel, PackageStatus, ProblemType } from "@shared/schema";
import { DESTINATIONS, SORT_ZONES, PROBLEM_SCENARIOS, RANKS, PACKAGING_MATERIALS } from "@shared/schema";

// Generate random tracking number
export function generateTrackingNumber(): string {
  const prefix = "PKG";
  const year = new Date().getFullYear();
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `${prefix}-${year}-${random}`;
}

// Generate random package
export function generatePackage(hasProblem: boolean = false): Omit<Package, "id"> {
  const origins = ["Warehouse A", "Warehouse B", "Distribution Center", "Fulfillment Hub", "Regional Depot"];
  const priorities: PriorityLevel[] = ["standard", "express", "priority", "overnight"];
  const destination = DESTINATIONS[Math.floor(Math.random() * DESTINATIONS.length)];
  
  const problemTypes: ProblemType[] = ["damaged", "incorrect_label", "wrong_destination", "overweight", "hazardous_unmarked", "missing_documentation"];
  
  return {
    trackingNumber: generateTrackingNumber(),
    origin: origins[Math.floor(Math.random() * origins.length)],
    destination,
    weight: Math.round((Math.random() * 45 + 0.5) * 10) / 10,
    length: Math.floor(Math.random() * 80 + 10),
    width: Math.floor(Math.random() * 60 + 10),
    height: Math.floor(Math.random() * 50 + 5),
    priority: priorities[Math.floor(Math.random() * priorities.length)],
    status: "pending" as PackageStatus,
    isFragile: Math.random() > 0.7,
    hasProblem,
    problemType: hasProblem ? problemTypes[Math.floor(Math.random() * problemTypes.length)] : null,
    sortZone: null,
    packagingMaterials: null,
    labelPrinted: false,
  };
}

// Get sort zone for destination
export function getSortZoneForDestination(destination: string): string | null {
  for (const zone of SORT_ZONES) {
    if (zone.destinations.includes(destination as any)) {
      return zone.id;
    }
  }
  return null;
}

// Calculate XP for action
export function calculateXP(action: "sort" | "label" | "pack" | "problem", isCorrect: boolean): number {
  const baseXP = {
    sort: 10,
    label: 5,
    pack: 8,
    problem: 15,
  };
  
  return isCorrect ? baseXP[action] : Math.max(0, baseXP[action] - 5);
}

// Get rank info for level
export function getRankInfo(level: number) {
  return RANKS.find(r => r.level === level) || RANKS[0];
}

// Get next rank info
export function getNextRankInfo(currentLevel: number) {
  return RANKS.find(r => r.level === currentLevel + 1);
}

// Calculate XP progress to next level
export function getXPProgress(xp: number, currentLevel: number): number {
  const currentRank = getRankInfo(currentLevel);
  const nextRank = getNextRankInfo(currentLevel);
  
  if (!nextRank) return 100;
  
  const xpInCurrentLevel = xp - currentRank.xpRequired;
  const xpNeededForNext = nextRank.xpRequired - currentRank.xpRequired;
  
  return Math.min(100, Math.round((xpInCurrentLevel / xpNeededForNext) * 100));
}

// Check if player should level up
export function shouldLevelUp(xp: number, currentLevel: number): boolean {
  const nextRank = getNextRankInfo(currentLevel);
  if (!nextRank) return false;
  return xp >= nextRank.xpRequired;
}

// Get recommended packaging for package
export function getRecommendedPackaging(pkg: Package): string[] {
  const recommendations: string[] = [];
  
  // Box size based on dimensions
  const volume = pkg.length * pkg.width * pkg.height;
  if (volume <= 3000) {
    recommendations.push("box_small");
  } else if (volume <= 24000) {
    recommendations.push("box_medium");
  } else if (volume <= 72000) {
    recommendations.push("box_large");
  } else {
    recommendations.push("box_xl");
  }
  
  // Fragile items need extra protection
  if (pkg.isFragile) {
    recommendations.push("bubble_wrap");
    recommendations.push("fragile_sticker");
    recommendations.push("packing_peanuts");
  }
  
  // Heavy items need reinforced tape
  if (pkg.weight > 20) {
    recommendations.push("tape_reinforced");
  } else {
    recommendations.push("tape_standard");
  }
  
  return recommendations;
}

// Format time as HH:MM:SS
export function formatTime(date: Date): string {
  return date.toLocaleTimeString("en-US", { hour12: false });
}

// Format date as YYYY-MM-DD
export function formatDate(date: Date): string {
  return date.toISOString().split("T")[0];
}

// Priority display helpers
export function getPrioritySymbol(priority: PriorityLevel): string {
  switch (priority) {
    case "overnight": return "████";
    case "priority": return "███░";
    case "express": return "██░░";
    case "standard": return "█░░░";
    default: return "░░░░";
  }
}

export function getPriorityLabel(priority: PriorityLevel): string {
  return priority.toUpperCase();
}

// Status display helpers
export function getStatusSymbol(status: PackageStatus): string {
  switch (status) {
    case "pending": return "[○]";
    case "sorted": return "[◐]";
    case "labeled": return "[◑]";
    case "packed": return "[◕]";
    case "shipped": return "[●]";
    case "problem": return "[!]";
    default: return "[?]";
  }
}
