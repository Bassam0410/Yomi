import { Plus, MapPin, Calendar, Clock, Navigation } from "lucide-react";

export type TaskStatus = "pending" | "completed" | "late";

export interface Task {
  id: string;
  title: string;
  date: string; // ISO date string
  time: string;
  location: string;
  notes?: string;
  status: TaskStatus;
  travelTime?: string;
  distance?: string;
  transportMode?: "drive" | "walk" | "transit";
}

export interface SavedPlace {
  id: string;
  name: string;
  address: string;
  notes?: string;
  type: "home" | "work" | "other";
}

export const MOCK_TASKS: Task[] = [
  {
    id: "1",
    title: "Dentist Appointment",
    date: new Date(Date.now() + 86400000).toISOString(), // Tomorrow
    time: "10:30 AM",
    location: "123 Smile St, Dental City",
    notes: "Bring insurance card",
    status: "pending",
    travelTime: "25 min",
    distance: "5.2 km",
    transportMode: "drive",
  },
  {
    id: "2",
    title: "Team Lunch",
    date: new Date(Date.now() + 172800000).toISOString(), // Day after tomorrow
    time: "1:00 PM",
    location: "Burger Joint, Downtown",
    status: "pending",
  },
  {
    id: "3",
    title: "Client Meeting",
    date: new Date(Date.now() - 86400000).toISOString(), // Yesterday
    time: "2:00 PM",
    location: "Tech Park, Block B",
    status: "completed",
    travelTime: "45 min",
  },
  {
    id: "4",
    title: "Gym Session",
    date: new Date(Date.now() - 172800000).toISOString(), // 2 days ago
    time: "6:00 PM",
    location: "FitZone",
    status: "late",
    travelTime: "15 min",
  },
];

export const MOCK_PLACES: SavedPlace[] = [
  {
    id: "1",
    name: "Home",
    address: "42 Residence Ave, Suburbia",
    type: "home",
  },
  {
    id: "2",
    name: "Office",
    address: "Tech Hub, Floor 4",
    type: "work",
  },
  {
    id: "3",
    name: "Mom's House",
    address: "88 Garden Lane",
    type: "other",
  },
];
