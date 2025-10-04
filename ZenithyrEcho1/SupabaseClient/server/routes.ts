import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserSchema, insertActivitySchema, insertJournalEntrySchema, insertDailySpoonAllocationSchema, insertTrustedContactSchema } from "@shared/schema";
import { z } from "zod";

const authMiddleware = (req: any, res: any, next: any) => {
  const userId = req.headers['x-user-id'];
  if (!userId) {
    return res.status(401).json({ message: 'Unauthorized' });
  }
  req.userId = userId;
  next();
};

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Auth routes
  app.post("/api/auth/signup", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      const existingUser = await storage.getUserByEmail(userData.email);
      
      if (existingUser) {
        return res.status(400).json({ message: "User already exists" });
      }
      
      const user = await storage.createUser(userData);
      res.json({ user: { id: user.id, email: user.email, dailySpoons: user.dailySpoons } });
    } catch (error) {
      res.status(400).json({ message: "Invalid input", error: error instanceof Error ? error.message : String(error) });
    }
  });

  app.post("/api/auth/signin", async (req, res) => {
    try {
      const { email, password } = req.body;
      const user = await storage.getUserByEmail(email);
      
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }
      
      // In a real app, you'd verify the password here
      res.json({ user: { id: user.id, email: user.email, dailySpoons: user.dailySpoons } });
    } catch (error) {
      res.status(400).json({ message: "Invalid input", error: error instanceof Error ? error.message : String(error) });
    }
  });

  // User routes
  app.get("/api/user/profile", authMiddleware, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json({ id: user.id, email: user.email, dailySpoons: user.dailySpoons });
    } catch (error) {
      res.status(500).json({ message: "Server error", error: error instanceof Error ? error.message : String(error) });
    }
  });

  app.put("/api/user/daily-spoons", authMiddleware, async (req: any, res) => {
    try {
      const { dailySpoons } = req.body;
      if (typeof dailySpoons !== 'number' || dailySpoons < 1 || dailySpoons > 50) {
        return res.status(400).json({ message: "Daily spoons must be between 1 and 50" });
      }
      
      await storage.updateUserDailySpoons(req.userId, dailySpoons);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ message: "Server error", error: error instanceof Error ? error.message : String(error) });
    }
  });

  // Activity routes
  app.get("/api/activities", authMiddleware, async (req: any, res) => {
    try {
      const { date } = req.query;
      const activities = await storage.getActivitiesByUserId(req.userId, date as string);
      res.json(activities);
    } catch (error) {
      res.status(500).json({ message: "Server error", error: error instanceof Error ? error.message : String(error) });
    }
  });

  app.post("/api/activities", authMiddleware, async (req: any, res) => {
    try {
      const activityData = insertActivitySchema.parse({
        ...req.body,
        userId: req.userId,
      });
      const activity = await storage.createActivity(activityData);
      res.json(activity);
    } catch (error) {
      res.status(400).json({ message: "Invalid input", error: error instanceof Error ? error.message : String(error) });
    }
  });

  app.delete("/api/activities/:id", authMiddleware, async (req: any, res) => {
    try {
      await storage.deleteActivity(req.params.id, req.userId);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ message: "Server error", error: error instanceof Error ? error.message : String(error) });
    }
  });

  // Journal routes
  app.get("/api/journal", authMiddleware, async (req: any, res) => {
    try {
      const { date } = req.query;
      const entries = await storage.getJournalEntriesByUserId(req.userId, date as string);
      res.json(entries);
    } catch (error) {
      res.status(500).json({ message: "Server error", error: error instanceof Error ? error.message : String(error) });
    }
  });

  app.post("/api/journal", authMiddleware, async (req: any, res) => {
    try {
      const entryData = insertJournalEntrySchema.parse({
        ...req.body,
        userId: req.userId,
      });
      const entry = await storage.createJournalEntry(entryData);
      res.json(entry);
    } catch (error) {
      res.status(400).json({ message: "Invalid input", error: error instanceof Error ? error.message : String(error) });
    }
  });

  // Daily spoon allocation routes
  app.get("/api/daily-allocation/:date", authMiddleware, async (req: any, res) => {
    try {
      const allocation = await storage.getDailySpoonAllocation(req.userId, req.params.date);
      res.json(allocation);
    } catch (error) {
      res.status(500).json({ message: "Server error", error: error instanceof Error ? error.message : String(error) });
    }
  });

  app.post("/api/daily-allocation", authMiddleware, async (req: any, res) => {
    try {
      const allocationData = insertDailySpoonAllocationSchema.parse({
        ...req.body,
        userId: req.userId,
      });
      const allocation = await storage.createDailySpoonAllocation(allocationData);
      res.json(allocation);
    } catch (error) {
      res.status(400).json({ message: "Invalid input", error: error instanceof Error ? error.message : String(error) });
    }
  });

  // Analytics routes
  app.get("/api/analytics/weekly", authMiddleware, async (req: any, res) => {
    try {
      const { startDate, endDate } = req.query;
      if (!startDate || !endDate) {
        return res.status(400).json({ message: "Start date and end date are required" });
      }
      
      const weeklyData = await storage.getWeeklyActivitySummary(req.userId, startDate as string, endDate as string);
      res.json(weeklyData);
    } catch (error) {
      res.status(500).json({ message: "Server error", error: error instanceof Error ? error.message : String(error) });
    }
  });

  // Trusted Contacts routes
  app.get("/api/trusted-contacts", authMiddleware, async (req: any, res) => {
    try {
      const contacts = await storage.getTrustedContactsByUserId(req.userId);
      res.json(contacts);
    } catch (error) {
      res.status(500).json({ message: "Server error", error: error instanceof Error ? error.message : String(error) });
    }
  });

  app.post("/api/trusted-contacts", authMiddleware, async (req: any, res) => {
    try {
      const contactData = insertTrustedContactSchema.parse({
        ...req.body,
        userId: req.userId,
      });
      const contact = await storage.createTrustedContact(contactData);
      res.json(contact);
    } catch (error) {
      res.status(400).json({ message: "Invalid input", error: error instanceof Error ? error.message : String(error) });
    }
  });

  app.delete("/api/trusted-contacts/:id", authMiddleware, async (req: any, res) => {
    try {
      await storage.deleteTrustedContact(req.params.id, req.userId);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ message: "Server error", error: error instanceof Error ? error.message : String(error) });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
