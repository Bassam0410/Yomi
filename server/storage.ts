import { 
  type User, 
  type InsertUser,
  type Task,
  type InsertTask,
  type SavedPlace,
  type InsertSavedPlace,
  type Settings,
  type InsertSettings,
  users,
  tasks,
  savedPlaces,
  settings
} from "@shared/schema";
import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import { eq, desc } from "drizzle-orm";

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
});

export const db = drizzle({ client: pool });

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getTasks(): Promise<Task[]>;
  getTask(id: number): Promise<Task | undefined>;
  createTask(task: InsertTask): Promise<Task>;
  updateTask(id: number, task: Partial<InsertTask>): Promise<Task | undefined>;
  deleteTask(id: number): Promise<void>;
  
  getSavedPlaces(): Promise<SavedPlace[]>;
  getSavedPlace(id: number): Promise<SavedPlace | undefined>;
  createSavedPlace(place: InsertSavedPlace): Promise<SavedPlace>;
  updateSavedPlace(id: number, place: Partial<InsertSavedPlace>): Promise<SavedPlace | undefined>;
  deleteSavedPlace(id: number): Promise<void>;
  
  getSettings(): Promise<Settings | undefined>;
  updateSettings(settingsData: Partial<InsertSettings>): Promise<Settings>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id));
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.username, username));
    return result[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const result = await db.insert(users).values(insertUser).returning();
    return result[0];
  }

  async getTasks(): Promise<Task[]> {
    return await db.select().from(tasks).orderBy(desc(tasks.date));
  }

  async getTask(id: number): Promise<Task | undefined> {
    const result = await db.select().from(tasks).where(eq(tasks.id, id));
    return result[0];
  }

  async createTask(task: InsertTask): Promise<Task> {
    const result = await db.insert(tasks).values(task).returning();
    return result[0];
  }

  async updateTask(id: number, task: Partial<InsertTask>): Promise<Task | undefined> {
    const result = await db.update(tasks).set(task).where(eq(tasks.id, id)).returning();
    return result[0];
  }

  async deleteTask(id: number): Promise<void> {
    await db.delete(tasks).where(eq(tasks.id, id));
  }

  async getSavedPlaces(): Promise<SavedPlace[]> {
    return await db.select().from(savedPlaces).orderBy(desc(savedPlaces.createdAt));
  }

  async getSavedPlace(id: number): Promise<SavedPlace | undefined> {
    const result = await db.select().from(savedPlaces).where(eq(savedPlaces.id, id));
    return result[0];
  }

  async createSavedPlace(place: InsertSavedPlace): Promise<SavedPlace> {
    const result = await db.insert(savedPlaces).values(place).returning();
    return result[0];
  }

  async updateSavedPlace(id: number, place: Partial<InsertSavedPlace>): Promise<SavedPlace | undefined> {
    const result = await db.update(savedPlaces).set(place).where(eq(savedPlaces.id, id)).returning();
    return result[0];
  }

  async deleteSavedPlace(id: number): Promise<void> {
    await db.delete(savedPlaces).where(eq(savedPlaces.id, id));
  }

  async getSettings(): Promise<Settings | undefined> {
    const result = await db.select().from(settings).limit(1);
    if (result.length === 0) {
      const defaultSettings = await db.insert(settings).values({}).returning();
      return defaultSettings[0];
    }
    return result[0];
  }

  async updateSettings(settingsData: Partial<InsertSettings>): Promise<Settings> {
    const existing = await this.getSettings();
    if (!existing) {
      const result = await db.insert(settings).values(settingsData).returning();
      return result[0];
    }
    const result = await db.update(settings).set(settingsData).where(eq(settings.id, existing.id)).returning();
    return result[0];
  }
}

export const storage = new DatabaseStorage();
