import { type User, type InsertUser, type Activity, type InsertActivity, type JournalEntry, type InsertJournalEntry, type DailySpoonAllocation, type InsertDailySpoonAllocation, type TrustedContact, type InsertTrustedContact } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserDailySpoons(userId: string, dailySpoons: number): Promise<void>;

  // Activities
  getActivitiesByUserId(userId: string, date?: string): Promise<Activity[]>;
  createActivity(activity: InsertActivity): Promise<Activity>;
  deleteActivity(id: string, userId: string): Promise<void>;

  // Journal Entries
  getJournalEntriesByUserId(userId: string, date?: string): Promise<JournalEntry[]>;
  createJournalEntry(entry: InsertJournalEntry): Promise<JournalEntry>;
  updateJournalEntry(id: string, entry: Partial<InsertJournalEntry>, userId: string): Promise<void>;

  // Daily Spoon Allocations
  getDailySpoonAllocation(userId: string, date: string): Promise<DailySpoonAllocation | undefined>;
  createDailySpoonAllocation(allocation: InsertDailySpoonAllocation): Promise<DailySpoonAllocation>;
  updateDailySpoonAllocation(userId: string, date: string, allocatedSpoons: number): Promise<void>;

  // Analytics
  getWeeklyActivitySummary(userId: string, startDate: string, endDate: string): Promise<any[]>;

  // Trusted Contacts
  getTrustedContactsByUserId(userId: string): Promise<TrustedContact[]>;
  createTrustedContact(contact: InsertTrustedContact): Promise<TrustedContact>;
  deleteTrustedContact(id: string, userId: string): Promise<void>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private activities: Map<string, Activity>;
  private journalEntries: Map<string, JournalEntry>;
  private dailySpoonAllocations: Map<string, DailySpoonAllocation>;
  private trustedContacts: Map<string, TrustedContact>;

  constructor() {
    this.users = new Map();
    this.activities = new Map();
    this.journalEntries = new Map();
    this.dailySpoonAllocations = new Map();
    this.trustedContacts = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = {
      email: insertUser.email,
      dailySpoons: insertUser.dailySpoons ?? 12,
      id,
      createdAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  async updateUserDailySpoons(userId: string, dailySpoons: number): Promise<void> {
    const user = this.users.get(userId);
    if (user) {
      user.dailySpoons = dailySpoons;
      this.users.set(userId, user);
    }
  }

  async getActivitiesByUserId(userId: string, date?: string): Promise<Activity[]> {
    const activities = Array.from(this.activities.values()).filter(activity => {
      if (activity.userId !== userId) return false;
      if (date) {
        const activityDate = new Date(activity.activityTime).toISOString().split('T')[0];
        return activityDate === date;
      }
      return true;
    });
    return activities.sort((a, b) => new Date(b.activityTime).getTime() - new Date(a.activityTime).getTime());
  }

  async createActivity(insertActivity: InsertActivity): Promise<Activity> {
    const id = randomUUID();
    const activity: Activity = {
      userId: insertActivity.userId,
      name: insertActivity.name,
      spoonsUsed: insertActivity.spoonsUsed,
      category: insertActivity.category ?? null,
      activityTime: insertActivity.activityTime,
      id,
      createdAt: new Date(),
    };
    this.activities.set(id, activity);
    return activity;
  }

  async deleteActivity(id: string, userId: string): Promise<void> {
    const activity = this.activities.get(id);
    if (activity && activity.userId === userId) {
      this.activities.delete(id);
    }
  }

  async getJournalEntriesByUserId(userId: string, date?: string): Promise<JournalEntry[]> {
    const entries = Array.from(this.journalEntries.values()).filter(entry => {
      if (entry.userId !== userId) return false;
      if (date) {
        return entry.date === date;
      }
      return true;
    });
    return entries.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async createJournalEntry(insertEntry: InsertJournalEntry): Promise<JournalEntry> {
    const id = randomUUID();
    const entry: JournalEntry = {
      userId: insertEntry.userId,
      date: insertEntry.date,
      mood: insertEntry.mood ?? null,
      notes: insertEntry.notes ?? null,
      id,
      createdAt: new Date(),
    };
    this.journalEntries.set(id, entry);
    return entry;
  }

  async updateJournalEntry(id: string, updateEntry: Partial<InsertJournalEntry>, userId: string): Promise<void> {
    const entry = this.journalEntries.get(id);
    if (entry && entry.userId === userId) {
      Object.assign(entry, updateEntry);
      this.journalEntries.set(id, entry);
    }
  }

  async getDailySpoonAllocation(userId: string, date: string): Promise<DailySpoonAllocation | undefined> {
    return Array.from(this.dailySpoonAllocations.values()).find(
      allocation => allocation.userId === userId && allocation.date === date
    );
  }

  async createDailySpoonAllocation(insertAllocation: InsertDailySpoonAllocation): Promise<DailySpoonAllocation> {
    const id = randomUUID();
    const allocation: DailySpoonAllocation = {
      ...insertAllocation,
      id,
      createdAt: new Date(),
    };
    this.dailySpoonAllocations.set(id, allocation);
    return allocation;
  }

  async updateDailySpoonAllocation(userId: string, date: string, allocatedSpoons: number): Promise<void> {
    const allocation = Array.from(this.dailySpoonAllocations.values()).find(
      a => a.userId === userId && a.date === date
    );
    if (allocation) {
      allocation.allocatedSpoons = allocatedSpoons;
      this.dailySpoonAllocations.set(allocation.id, allocation);
    }
  }

  async getWeeklyActivitySummary(userId: string, startDate: string, endDate: string): Promise<any[]> {
    const activities = await this.getActivitiesByUserId(userId);
    const weeklyData = [];
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    for (let date = new Date(start); date <= end; date.setDate(date.getDate() + 1)) {
      const dateString = date.toISOString().split('T')[0];
      const dayActivities = activities.filter(activity => {
        const activityDate = new Date(activity.activityTime).toISOString().split('T')[0];
        return activityDate === dateString;
      });
      
      const totalSpoons = dayActivities.reduce((sum, activity) => sum + activity.spoonsUsed, 0);
      weeklyData.push({
        date: dateString,
        day: date.toLocaleDateString('en-US', { weekday: 'short' }),
        totalSpoons,
        activityCount: dayActivities.length,
      });
    }
    
    return weeklyData;
  }

  async getTrustedContactsByUserId(userId: string): Promise<TrustedContact[]> {
    const contacts = Array.from(this.trustedContacts.values()).filter(contact => contact.userId === userId);
    return contacts.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  }

  async createTrustedContact(insertContact: InsertTrustedContact): Promise<TrustedContact> {
    const id = randomUUID();
    const contact: TrustedContact = {
      ...insertContact,
      phone: insertContact.phone ?? null,
      relationship: insertContact.relationship ?? null,
      id,
      createdAt: new Date(),
    };
    this.trustedContacts.set(id, contact);
    return contact;
  }

  async deleteTrustedContact(id: string, userId: string): Promise<void> {
    const contact = this.trustedContacts.get(id);
    if (contact && contact.userId === userId) {
      this.trustedContacts.delete(id);
    }
  }
}

export const storage = new MemStorage();
