import { pgTable, text, varchar, integer, boolean, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Rank progression levels
export const RANKS = [
  { level: 1, title: "Trainee Sorter", xpRequired: 0 },
  { level: 2, title: "Package Handler", xpRequired: 100 },
  { level: 3, title: "Logistics Sorter", xpRequired: 300 },
  { level: 4, title: "Senior Sorter", xpRequired: 600 },
  { level: 5, title: "Shift Specialist", xpRequired: 1000 },
  { level: 6, title: "Operations Lead", xpRequired: 1500 },
  { level: 7, title: "Floor Supervisor", xpRequired: 2200 },
  { level: 8, title: "Logistics Manager", xpRequired: 3000 },
  { level: 9, title: "Regional Director", xpRequired: 4000 },
  { level: 10, title: "VP of Operations", xpRequired: 5500 },
] as const;

// Priority levels for packages
export const PRIORITY_LEVELS = ["standard", "express", "priority", "overnight"] as const;
export type PriorityLevel = typeof PRIORITY_LEVELS[number];

// Package status
export const PACKAGE_STATUSES = ["pending", "sorted", "labeled", "packed", "shipped", "problem"] as const;
export type PackageStatus = typeof PACKAGE_STATUSES[number];

// Problem types
export const PROBLEM_TYPES = [
  "damaged",
  "incorrect_label",
  "wrong_destination",
  "overweight",
  "hazardous_unmarked",
  "missing_documentation",
] as const;
export type ProblemType = typeof PROBLEM_TYPES[number];

// Packaging materials
export const PACKAGING_MATERIALS = [
  { id: "box_small", name: "Small Box", cost: 2, maxWeight: 5, dimensions: "20x15x10" },
  { id: "box_medium", name: "Medium Box", cost: 4, maxWeight: 15, dimensions: "40x30x20" },
  { id: "box_large", name: "Large Box", cost: 6, maxWeight: 30, dimensions: "60x40x30" },
  { id: "box_xl", name: "XL Box", cost: 8, maxWeight: 50, dimensions: "80x60x40" },
  { id: "bubble_wrap", name: "Bubble Wrap", cost: 1.5, maxWeight: 0, dimensions: "N/A" },
  { id: "fragile_sticker", name: "Fragile Sticker", cost: 0.5, maxWeight: 0, dimensions: "N/A" },
  { id: "packing_peanuts", name: "Packing Peanuts", cost: 2, maxWeight: 0, dimensions: "N/A" },
  { id: "tape_standard", name: "Standard Tape", cost: 0.5, maxWeight: 0, dimensions: "N/A" },
  { id: "tape_reinforced", name: "Reinforced Tape", cost: 1, maxWeight: 0, dimensions: "N/A" },
] as const;

// Destinations
export const DESTINATIONS = [
  "New York, NY",
  "Los Angeles, CA",
  "Chicago, IL",
  "Houston, TX",
  "Phoenix, AZ",
  "Philadelphia, PA",
  "San Antonio, TX",
  "San Diego, CA",
  "Dallas, TX",
  "San Jose, CA",
  "Austin, TX",
  "Jacksonville, FL",
  "Fort Worth, TX",
  "Columbus, OH",
  "Charlotte, NC",
  "Seattle, WA",
  "Denver, CO",
  "Boston, MA",
  "Detroit, MI",
  "Portland, OR",
] as const;

// Sort zones
export const SORT_ZONES = [
  { id: "zone_a", name: "Zone A - East Coast", destinations: ["New York, NY", "Philadelphia, PA", "Boston, MA", "Charlotte, NC", "Jacksonville, FL"] },
  { id: "zone_b", name: "Zone B - West Coast", destinations: ["Los Angeles, CA", "San Diego, CA", "San Jose, CA", "Seattle, WA", "Portland, OR"] },
  { id: "zone_c", name: "Zone C - Central", destinations: ["Chicago, IL", "Houston, TX", "Dallas, TX", "Austin, TX", "San Antonio, TX", "Fort Worth, TX"] },
  { id: "zone_d", name: "Zone D - Mountain", destinations: ["Phoenix, AZ", "Denver, CO", "Columbus, OH", "Detroit, MI"] },
] as const;

// Package table
export const packages = pgTable("packages", {
  id: varchar("id").primaryKey(),
  trackingNumber: text("tracking_number").notNull().unique(),
  origin: text("origin").notNull(),
  destination: text("destination").notNull(),
  weight: real("weight").notNull(),
  length: integer("length").notNull(),
  width: integer("width").notNull(),
  height: integer("height").notNull(),
  priority: text("priority").notNull(),
  status: text("status").notNull().default("pending"),
  isFragile: boolean("is_fragile").notNull().default(false),
  hasProblem: boolean("has_problem").notNull().default(false),
  problemType: text("problem_type"),
  sortZone: text("sort_zone"),
  packagingMaterials: text("packaging_materials").array(),
  labelPrinted: boolean("label_printed").notNull().default(false),
});

// Player stats table
export const playerStats = pgTable("player_stats", {
  id: varchar("id").primaryKey(),
  name: text("name").notNull(),
  rank: integer("rank").notNull().default(1),
  xp: integer("xp").notNull().default(0),
  packagesProcessed: integer("packages_processed").notNull().default(0),
  accuracy: real("accuracy").notNull().default(100),
  currentStreak: integer("current_streak").notNull().default(0),
  bestStreak: integer("best_streak").notNull().default(0),
  problemsSolved: integer("problems_solved").notNull().default(0),
  labelsGenerated: integer("labels_generated").notNull().default(0),
  totalScore: integer("total_score").notNull().default(0),
  shiftStartTime: text("shift_start_time"),
});

// Insert schemas
export const insertPackageSchema = createInsertSchema(packages).omit({ id: true });
export const insertPlayerStatsSchema = createInsertSchema(playerStats).omit({ id: true });

// Types
export type Package = typeof packages.$inferSelect;
export type InsertPackage = z.infer<typeof insertPackageSchema>;
export type PlayerStats = typeof playerStats.$inferSelect;
export type InsertPlayerStats = z.infer<typeof insertPlayerStatsSchema>;

// Game action types
export type SortAction = {
  packageId: string;
  zoneId: string;
};

export type LabelAction = {
  packageId: string;
};

export type PackAction = {
  packageId: string;
  materials: string[];
};

export type ProblemResolution = {
  packageId: string;
  solution: string;
};

// Problem scenarios with solutions
export const PROBLEM_SCENARIOS = {
  damaged: {
    title: "DAMAGED PACKAGE DETECTED",
    description: "Package shows signs of physical damage. Contents may be compromised.",
    solutions: [
      { id: "repack", text: "Repackage contents with protective materials", correct: true, xp: 15 },
      { id: "return", text: "Return to sender for repackaging", correct: false, xp: 5 },
      { id: "ship_anyway", text: "Ship as-is with damage notation", correct: false, xp: -10 },
    ],
  },
  incorrect_label: {
    title: "LABEL MISMATCH ERROR",
    description: "Package label does not match manifest data. Verification required.",
    solutions: [
      { id: "regenerate", text: "Generate new label from manifest", correct: true, xp: 10 },
      { id: "manual_fix", text: "Manually correct label information", correct: false, xp: 5 },
      { id: "ignore", text: "Process with existing label", correct: false, xp: -15 },
    ],
  },
  wrong_destination: {
    title: "ROUTING ERROR DETECTED",
    description: "Package routed to incorrect sorting zone. Rerouting required.",
    solutions: [
      { id: "reroute", text: "Reroute to correct zone immediately", correct: true, xp: 12 },
      { id: "hold", text: "Hold for supervisor review", correct: false, xp: 3 },
      { id: "continue", text: "Continue with current routing", correct: false, xp: -20 },
    ],
  },
  overweight: {
    title: "WEIGHT LIMIT EXCEEDED",
    description: "Package exceeds weight limit for selected shipping method.",
    solutions: [
      { id: "upgrade", text: "Upgrade to freight shipping class", correct: true, xp: 10 },
      { id: "split", text: "Split into multiple packages", correct: true, xp: 15 },
      { id: "reject", text: "Reject package for return", correct: false, xp: 0 },
    ],
  },
  hazardous_unmarked: {
    title: "HAZMAT VIOLATION",
    description: "Package contains unmarked hazardous materials.",
    solutions: [
      { id: "quarantine", text: "Quarantine and apply HAZMAT labels", correct: true, xp: 20 },
      { id: "notify", text: "Notify safety team immediately", correct: true, xp: 15 },
      { id: "process", text: "Process normally", correct: false, xp: -25 },
    ],
  },
  missing_documentation: {
    title: "DOCUMENTATION MISSING",
    description: "Required shipping documentation not found with package.",
    solutions: [
      { id: "request", text: "Request documentation from sender", correct: true, xp: 10 },
      { id: "hold", text: "Hold in pending dock", correct: false, xp: 5 },
      { id: "ship", text: "Ship without documentation", correct: false, xp: -15 },
    ],
  },
} as const;

// Users table (keep existing)
export const users = pgTable("users", {
  id: varchar("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
