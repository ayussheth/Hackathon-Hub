import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.get(api.projects.list.path, async (req, res) => {
    const projects = await storage.getProjects();
    res.json(projects);
  });

  app.get(api.projects.get.path, async (req, res) => {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(404).json({ message: "Project not found" });
    }
    const project = await storage.getProject(id);
    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }
    res.json(project);
  });

  app.post(api.projects.create.path, async (req, res) => {
    try {
      const input = api.projects.create.input.parse(req.body);
      const project = await storage.createProject(input);
      res.status(201).json(project);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join("."),
        });
      }
      throw err;
    }
  });

  // Seed data function
  async function seedDatabase() {
    const existing = await storage.getProjects();
    if (existing.length === 0) {
      await storage.createProject({
        title: "Hackathon Organizer",
        description: "A platform to organize hackathons and manage submissions.",
        teamName: "Team Alpha",
        repositoryUrl: "https://github.com/example/hackathon-organizer",
        demoUrl: "https://example.com/demo",
      });
      await storage.createProject({
        title: "AI Code Assistant",
        description: "An AI-powered code assistant that helps you write better code.",
        teamName: "Neural Coders",
        repositoryUrl: "https://github.com/example/ai-assistant",
      });
      await storage.createProject({
        title: "Smart Home Dashboard",
        description: "Control all your smart devices from a single dashboard.",
        teamName: "IoT Wizards",
        demoUrl: "https://example.com/smart-home",
      });
    }
  }

  // Run seed
  seedDatabase().catch(console.error);

  return httpServer;
}
