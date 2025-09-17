import type { Express } from "express";
import { createServer, type Server } from "http";
import express from "express";
import { storage } from "./storage";
import { insertUserSchema } from "@shared/schema";
import { z } from "zod";
import { randomUUID, createHash } from "crypto";

export async function registerRoutes(app: Express): Promise<Server> {
  // put application routes here
  // prefix all routes with /api

  const router = express.Router();

  // Simple in-memory password hashing (SHA-256). For production, replace with bcrypt/scrypt/argon2.
  function hashPassword(pw: string) {
    return createHash("sha256").update(pw).digest("hex");
  }

  // Health check endpoint
  router.get("/health", async (req, res) => {
    const ollamaHealthy = await checkOllamaHealth();
    res.json({
      status: "ok",
      timestamp: new Date().toISOString(),
      services: {
        server: "running",
        ollama: ollamaHealthy ? "connected" : "offline",
        database: "in-memory",
      },
      version: "1.0.0",
    });
  });

  // Helper function to check Ollama status
  async function checkOllamaHealth(): Promise<boolean> {
    try {
      const response = await fetch('http://localhost:11434/api/tags', {
        signal: AbortSignal.timeout(2000)
      });
      return response.ok;
    } catch {
      return false;
    }
  }

  // Create user
  router.post("/users", async (req, res, next) => {
    try {
      const parsed = insertUserSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid body", issues: parsed.error.flatten() });
      }

      const existing = await storage.getUserByUsername(parsed.data.username);
      if (existing) {
        return res.status(409).json({ message: "Username already exists" });
      }

      const user = await storage.createUser({
        username: parsed.data.username,
        password: hashPassword(parsed.data.password),
      });

      return res.status(201).json({ id: user.id, username: user.username });
    } catch (err) {
      next(err);
    }
  });

  // Get user by id
  router.get("/users/:id", async (req, res, next) => {
    try {
      const user = await storage.getUser(req.params.id);
      if (!user) return res.status(404).json({ message: "Not found" });
      return res.json({ id: user.id, username: user.username });
    } catch (err) {
      next(err);
    }
  });

  // Get user by username
  router.get("/users/username/:username", async (req, res, next) => {
    try {
      const user = await storage.getUserByUsername(req.params.username);
      if (!user) return res.status(404).json({ message: "Not found" });
      return res.json({ id: user.id, username: user.username });
    } catch (err) {
      next(err);
    }
  });

  // Lightweight offline AI analysis endpoint replicating client fallback logic
  const aiRequestSchema = z.object({
    topic: z.string().min(1),
    preferredLibrary: z.string().optional(),
  });

  router.post("/ai/analyze", async (req, res, next) => {
    try {
      const parsed = aiRequestSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid body", issues: parsed.error.flatten() });
      }
      const { topic, preferredLibrary } = parsed.data;
      const topicLower = topic.toLowerCase();

      type LibraryType = "threejs" | "babylonjs" | "matterjs" | "phaserjs" | "visjs" | "aframe";
      let suggestedLibraries: LibraryType[] = ["threejs"];
      let complexity: "basic" | "intermediate" | "advanced" = "basic";
      let visualizationConcepts: string[] = [];
      let gameElements: string[] = [];

      if (topicLower.match(/physics|force|motion/)) {
        suggestedLibraries = ["matterjs", "threejs"]; visualizationConcepts = ["Force vectors", "Collision simulation", "Pendulum motion"]; gameElements = ["Drag and drop physics", "Force prediction game"]; complexity = "intermediate";
      } else if (topicLower.match(/molecular|atom|chemistry/)) {
        suggestedLibraries = ["babylonjs", "threejs"]; visualizationConcepts = ["3D molecular structure", "Atomic bonds", "Electron clouds"]; gameElements = ["Molecule building game", "Chemical reaction puzzle"]; complexity = "intermediate";
      } else if (topicLower.match(/solar|planet|space/)) {
        suggestedLibraries = ["threejs", "babylonjs"]; visualizationConcepts = ["Orbital mechanics", "Scale comparison", "Gravitational effects"]; gameElements = ["Planet exploration", "Orbit calculation challenge"]; complexity = "advanced";
      } else if (topicLower.match(/dna|biology|cell/)) {
        suggestedLibraries = ["threejs", "visjs"]; visualizationConcepts = ["DNA helix structure", "Cell division", "Protein folding"]; gameElements = ["Sequence matching game", "Cell structure puzzle"]; complexity = "intermediate";
      } else if (topicLower.match(/network|connection|relationship/)) {
        suggestedLibraries = ["visjs", "threejs"]; visualizationConcepts = ["Node relationships", "Network topology", "Data flow"]; gameElements = ["Connection puzzle", "Network building game"]; complexity = "basic";
      }

      if (preferredLibrary && !suggestedLibraries.includes(preferredLibrary as any)) {
        suggestedLibraries.unshift(preferredLibrary as any);
      }

      return res.json({ topic, suggestedLibraries, visualizationConcepts, complexity, gameElements });
    } catch (err) {
      next(err);
    }
  });

  app.use("/api", router);

  const httpServer = createServer(app);
  return httpServer;
}
