import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { SORT_ZONES, RANKS, PROBLEM_SCENARIOS } from "@shared/schema";
import type { ProblemType } from "@shared/schema";
import { z } from "zod";

function getSortZoneForDestination(destination: string): string | null {
  for (const zone of SORT_ZONES) {
    if ((zone.destinations as readonly string[]).includes(destination)) {
      return zone.id;
    }
  }
  return null;
}

function getRecommendedPackaging(weight: number, length: number, width: number, height: number, isFragile: boolean): string[] {
  const recommendations: string[] = [];
  const volume = length * width * height;
  
  if (volume <= 3000) recommendations.push("box_small");
  else if (volume <= 24000) recommendations.push("box_medium");
  else if (volume <= 72000) recommendations.push("box_large");
  else recommendations.push("box_xl");
  
  if (isFragile) {
    recommendations.push("bubble_wrap", "fragile_sticker", "packing_peanuts");
  }
  
  recommendations.push(weight > 20 ? "tape_reinforced" : "tape_standard");
  
  return recommendations;
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.get("/api/player", async (req, res) => {
    const player = await storage.getPlayer();
    if (!player) {
      return res.status(404).json({ message: "Player not found" });
    }
    res.json(player);
  });

  app.post("/api/player", async (req, res) => {
    const schema = z.object({
      name: z.string().min(1).max(50),
    });
    
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ message: "Invalid name" });
    }
    
    const existing = await storage.getPlayer();
    if (existing) {
      return res.status(400).json({ message: "Player already exists" });
    }
    
    const player = await storage.createPlayer({ name: result.data.name });
    res.json(player);
  });

  app.get("/api/packages", async (req, res) => {
    const packages = await storage.getPackages();
    res.json(packages);
  });

  app.get("/api/packages/:id", async (req, res) => {
    const pkg = await storage.getPackage(req.params.id);
    if (!pkg) {
      return res.status(404).json({ message: "Package not found" });
    }
    res.json(pkg);
  });

  app.post("/api/packages/:id/sort", async (req, res) => {
    const schema = z.object({
      zoneId: z.string(),
    });
    
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ message: "Invalid zone" });
    }
    
    const pkg = await storage.getPackage(req.params.id);
    if (!pkg) {
      return res.status(404).json({ message: "Package not found" });
    }
    
    const correctZone = getSortZoneForDestination(pkg.destination);
    const isCorrect = result.data.zoneId === correctZone;
    const xpGained = isCorrect ? 10 : 3;
    
    await storage.updatePackage(req.params.id, {
      sortZone: result.data.zoneId,
      status: "sorted",
    });
    
    const player = await storage.getPlayer();
    if (player) {
      const newStreak = isCorrect ? player.currentStreak + 1 : 0;
      const newBestStreak = Math.max(player.bestStreak, newStreak);
      const totalActions = player.packagesProcessed + 1;
      const correctActions = Math.round((player.accuracy / 100) * player.packagesProcessed) + (isCorrect ? 1 : 0);
      const newAccuracy = (correctActions / totalActions) * 100;
      
      const updatedPlayer = await storage.updatePlayer({
        xp: player.xp + xpGained,
        currentStreak: newStreak,
        bestStreak: newBestStreak,
        accuracy: Math.round(newAccuracy * 10) / 10,
        totalScore: player.totalScore + xpGained * 10,
      });
      
      res.json({
        correct: isCorrect,
        xpGained,
        newXP: updatedPlayer?.xp || 0,
        newRank: updatedPlayer?.rank || 1,
      });
    } else {
      res.json({ correct: isCorrect, xpGained, newXP: 0, newRank: 1 });
    }
  });

  app.post("/api/packages/:id/label", async (req, res) => {
    const pkg = await storage.getPackage(req.params.id);
    if (!pkg) {
      return res.status(404).json({ message: "Package not found" });
    }
    
    if (!pkg.sortZone) {
      return res.status(400).json({ message: "Package must be sorted first" });
    }
    
    await storage.updatePackage(req.params.id, {
      labelPrinted: true,
      status: "labeled",
    });
    
    const xpGained = 5;
    const player = await storage.getPlayer();
    
    if (player) {
      const updatedPlayer = await storage.updatePlayer({
        xp: player.xp + xpGained,
        labelsGenerated: player.labelsGenerated + 1,
        currentStreak: player.currentStreak + 1,
        bestStreak: Math.max(player.bestStreak, player.currentStreak + 1),
        totalScore: player.totalScore + xpGained * 10,
      });
      
      res.json({
        xpGained,
        newXP: updatedPlayer?.xp || 0,
        newRank: updatedPlayer?.rank || 1,
      });
    } else {
      res.json({ xpGained, newXP: 0, newRank: 1 });
    }
  });

  app.post("/api/packages/:id/pack", async (req, res) => {
    const schema = z.object({
      materials: z.array(z.string()),
    });
    
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ message: "Invalid materials" });
    }
    
    const pkg = await storage.getPackage(req.params.id);
    if (!pkg) {
      return res.status(404).json({ message: "Package not found" });
    }
    
    if (!pkg.labelPrinted) {
      return res.status(400).json({ message: "Label must be printed first" });
    }
    
    const recommended = getRecommendedPackaging(pkg.weight, pkg.length, pkg.width, pkg.height, pkg.isFragile);
    const matchedCount = result.data.materials.filter(m => recommended.includes(m)).length;
    const matchRatio = matchedCount / recommended.length;
    const isOptimal = matchRatio >= 0.7;
    
    const xpGained = isOptimal ? 8 : 4;
    
    await storage.updatePackage(req.params.id, {
      packagingMaterials: result.data.materials,
      status: "packed",
    });
    
    const player = await storage.getPlayer();
    
    if (player) {
      const newStreak = isOptimal ? player.currentStreak + 1 : 0;
      const totalActions = player.packagesProcessed + 1;
      const correctActions = Math.round((player.accuracy / 100) * player.packagesProcessed) + (isOptimal ? 1 : 0);
      const newAccuracy = (correctActions / totalActions) * 100;
      
      const updatedPlayer = await storage.updatePlayer({
        xp: player.xp + xpGained,
        packagesProcessed: player.packagesProcessed + 1,
        currentStreak: newStreak,
        bestStreak: Math.max(player.bestStreak, newStreak),
        accuracy: Math.round(newAccuracy * 10) / 10,
        totalScore: player.totalScore + xpGained * 10,
      });
      
      setTimeout(async () => {
        await storage.updatePackage(req.params.id, { status: "shipped" });
      }, 2000);
      
      res.json({
        optimal: isOptimal,
        xpGained,
        newXP: updatedPlayer?.xp || 0,
        newRank: updatedPlayer?.rank || 1,
      });
    } else {
      res.json({ optimal: isOptimal, xpGained, newXP: 0, newRank: 1 });
    }
  });

  app.post("/api/packages/:id/resolve", async (req, res) => {
    const schema = z.object({
      solution: z.string(),
      xpGained: z.number(),
      isCorrect: z.boolean(),
    });
    
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ message: "Invalid solution data" });
    }
    
    const pkg = await storage.getPackage(req.params.id);
    if (!pkg) {
      return res.status(404).json({ message: "Package not found" });
    }
    
    await storage.updatePackage(req.params.id, {
      hasProblem: false,
      problemType: null,
      status: "pending",
    });
    
    const player = await storage.getPlayer();
    
    if (player) {
      const newStreak = result.data.isCorrect ? player.currentStreak + 1 : 0;
      const totalActions = player.problemsSolved + 1;
      
      const updatedPlayer = await storage.updatePlayer({
        xp: Math.max(0, player.xp + result.data.xpGained),
        problemsSolved: player.problemsSolved + 1,
        currentStreak: newStreak,
        bestStreak: Math.max(player.bestStreak, newStreak),
        totalScore: player.totalScore + Math.max(0, result.data.xpGained * 10),
      });
      
      res.json({
        resolved: true,
        xpGained: result.data.xpGained,
        newXP: updatedPlayer?.xp || 0,
        newRank: updatedPlayer?.rank || 1,
      });
    } else {
      res.json({ resolved: true, xpGained: result.data.xpGained, newXP: 0, newRank: 1 });
    }
  });

  return httpServer;
}
