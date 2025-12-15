import { Task, SavedPlace, Settings, InsertTask, InsertSavedPlace } from "@shared/schema";

const API_BASE = "/api";

export const api = {
  tasks: {
    getAll: async (): Promise<Task[]> => {
      const res = await fetch(`${API_BASE}/tasks`);
      if (!res.ok) throw new Error("Failed to fetch tasks");
      return res.json();
    },
    
    getOne: async (id: number): Promise<Task> => {
      const res = await fetch(`${API_BASE}/tasks/${id}`);
      if (!res.ok) throw new Error("Failed to fetch task");
      return res.json();
    },
    
    create: async (task: InsertTask): Promise<Task> => {
      const res = await fetch(`${API_BASE}/tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(task),
      });
      if (!res.ok) throw new Error("Failed to create task");
      return res.json();
    },
    
    update: async (id: number, task: Partial<InsertTask>): Promise<Task> => {
      const res = await fetch(`${API_BASE}/tasks/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(task),
      });
      if (!res.ok) throw new Error("Failed to update task");
      return res.json();
    },
    
    delete: async (id: number): Promise<void> => {
      const res = await fetch(`${API_BASE}/tasks/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete task");
    },
  },
  
  places: {
    getAll: async (): Promise<SavedPlace[]> => {
      const res = await fetch(`${API_BASE}/places`);
      if (!res.ok) throw new Error("Failed to fetch places");
      return res.json();
    },
    
    create: async (place: InsertSavedPlace): Promise<SavedPlace> => {
      const res = await fetch(`${API_BASE}/places`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(place),
      });
      if (!res.ok) throw new Error("Failed to create place");
      return res.json();
    },
    
    update: async (id: number, place: Partial<InsertSavedPlace>): Promise<SavedPlace> => {
      const res = await fetch(`${API_BASE}/places/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(place),
      });
      if (!res.ok) throw new Error("Failed to update place");
      return res.json();
    },
    
    delete: async (id: number): Promise<void> => {
      const res = await fetch(`${API_BASE}/places/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete place");
    },
  },
  
  settings: {
    get: async (): Promise<Settings> => {
      const res = await fetch(`${API_BASE}/settings`);
      if (!res.ok) throw new Error("Failed to fetch settings");
      return res.json();
    },
    
    update: async (settings: Partial<Settings>): Promise<Settings> => {
      const res = await fetch(`${API_BASE}/settings`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      if (!res.ok) throw new Error("Failed to update settings");
      return res.json();
    },
  },
};
