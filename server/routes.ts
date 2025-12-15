import type { Express } from "express";
import { type Server } from "http";
import { storage } from "./storage";
import { insertTaskSchema, insertSavedPlaceSchema, insertSettingsSchema } from "@shared/schema";
import { fromError } from "zod-validation-error";

function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

function parseCoordinates(location: string): { lat: number, lon: number } | null {
  const coordMatch = location.match(/(-?\d+\.?\d*),\s*(-?\d+\.?\d*)/);
  if (coordMatch) {
    return { lat: parseFloat(coordMatch[1]), lon: parseFloat(coordMatch[2]) };
  }
  return null;
}

function estimateTravelTime(distanceKm: number, mode: string = "drive"): number {
  const speeds: Record<string, number> = {
    drive: 40,
    walk: 5,
    transit: 25,
  };
  const speed = speeds[mode] || speeds.drive;
  return Math.ceil((distanceKm / speed) * 60);
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Tasks routes
  app.get("/api/tasks", async (req, res) => {
    try {
      const tasks = await storage.getTasks();
      res.json(tasks);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch tasks" });
    }
  });

  app.get("/api/tasks/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const task = await storage.getTask(id);
      if (!task) {
        return res.status(404).json({ error: "Task not found" });
      }
      res.json(task);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch task" });
    }
  });

  app.post("/api/tasks", async (req, res) => {
    try {
      const parsed = insertTaskSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: fromError(parsed.error).toString() });
      }
      const task = await storage.createTask(parsed.data);
      res.status(201).json(task);
    } catch (error) {
      res.status(500).json({ error: "Failed to create task" });
    }
  });

  app.patch("/api/tasks/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const task = await storage.updateTask(id, req.body);
      if (!task) {
        return res.status(404).json({ error: "Task not found" });
      }
      res.json(task);
    } catch (error) {
      res.status(500).json({ error: "Failed to update task" });
    }
  });

  app.delete("/api/tasks/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteTask(id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete task" });
    }
  });

  app.post("/api/tasks/:id/calculate-travel", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { origin, destination, mode = "drive" } = req.body;
      
      if (!origin || !destination) {
        return res.status(400).json({ error: "Origin and destination required" });
      }

      const originCoords = parseCoordinates(origin);
      const destCoords = parseCoordinates(destination);

      if (!originCoords || !destCoords) {
        return res.status(400).json({ 
          error: "Locations must be in coordinate format (lat, lon). Use current location button to get coordinates." 
        });
      }

      const distanceKm = calculateDistance(
        originCoords.lat, originCoords.lon,
        destCoords.lat, destCoords.lon
      );
      const travelMinutes = estimateTravelTime(distanceKm, mode);

      const task = await storage.updateTask(id, {
        distance: `${distanceKm.toFixed(1)} km`,
        travelTime: `${travelMinutes} min`,
        transportMode: mode,
      });

      res.json(task);
    } catch (error) {
      res.status(500).json({ error: "Failed to calculate travel" });
    }
  });

  // Saved Places routes
  app.get("/api/places", async (req, res) => {
    try {
      const places = await storage.getSavedPlaces();
      res.json(places);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch places" });
    }
  });

  app.get("/api/places/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const place = await storage.getSavedPlace(id);
      if (!place) {
        return res.status(404).json({ error: "Place not found" });
      }
      res.json(place);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch place" });
    }
  });

  app.post("/api/places", async (req, res) => {
    try {
      const parsed = insertSavedPlaceSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: fromError(parsed.error).toString() });
      }
      const place = await storage.createSavedPlace(parsed.data);
      res.status(201).json(place);
    } catch (error) {
      res.status(500).json({ error: "Failed to create place" });
    }
  });

  app.patch("/api/places/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const place = await storage.updateSavedPlace(id, req.body);
      if (!place) {
        return res.status(404).json({ error: "Place not found" });
      }
      res.json(place);
    } catch (error) {
      res.status(500).json({ error: "Failed to update place" });
    }
  });

  app.delete("/api/places/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteSavedPlace(id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete place" });
    }
  });

  // Settings routes
  app.get("/api/settings", async (req, res) => {
    try {
      const settingsData = await storage.getSettings();
      res.json(settingsData);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch settings" });
    }
  });

  app.patch("/api/settings", async (req, res) => {
    try {
      const settingsData = await storage.updateSettings(req.body);
      res.json(settingsData);
    } catch (error) {
      res.status(500).json({ error: "Failed to update settings" });
    }
  });

  return httpServer;
}
