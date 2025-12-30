import { db } from "./db";
import { cases, gameSessions, users, type User, type Case, type GameSession, type InsertSession } from "@shared/schema";
import { eq, and, notInArray, asc } from "drizzle-orm";
import { cases as casesJson } from "../docs/cases.json"; // We will read this file in routes to seed

export interface IStorage {
  // Cases
  getCases(phase?: number): Promise<Case[]>;
  getCase(id: number): Promise<Case | undefined>;
  getCaseBySlug(slug: string): Promise<Case | undefined>;
  seedCases(casesData: any[]): Promise<void>;

  // Sessions
  createSession(userId: string): Promise<GameSession>;
  getSession(id: number): Promise<GameSession | undefined>;
  getActiveSession(userId: string): Promise<GameSession | undefined>;
  updateSession(id: number, updates: Partial<GameSession>): Promise<GameSession>;
  
  // Users (extending auth storage somewhat or just for scoring)
  updateUserScore(userId: string, scoreDelta: number): Promise<User>;
}

export class DatabaseStorage implements IStorage {
  async getCases(phase?: number): Promise<Case[]> {
    if (phase) {
      return await db.select().from(cases).where(eq(cases.phase, phase));
    }
    return await db.select().from(cases);
  }

  async getCase(id: number): Promise<Case | undefined> {
    const [c] = await db.select().from(cases).where(eq(cases.id, id));
    return c;
  }

  async getCaseBySlug(slug: string): Promise<Case | undefined> {
    const [c] = await db.select().from(cases).where(eq(cases.slug, slug));
    return c;
  }

  async seedCases(casesData: any[]): Promise<void> {
    const count = await db.select().from(cases);
    if (count.length === 0) {
      console.log("Seeding cases...");
      for (const c of casesData) {
        // Map JSON fields to match schema if needed, but schema matches JSON structure mostly
        await db.insert(cases).values({
          slug: c.id,
          phase: c.phase,
          title: c.title,
          description: c.description,
          correctActionId: c.correct_action,
          options: c.options,
          findings: c.findings,
          diagnosis: c.diagnosis,
          conduct: c.conduct,
          explanation: c.explanation,
        });
      }
      console.log("Cases seeded.");
    }
  }

  async createSession(userId: string): Promise<GameSession> {
    // Deactivate old active sessions
    await db.update(gameSessions)
      .set({ isActive: false, endTime: new Date() })
      .where(and(eq(gameSessions.userId, userId), eq(gameSessions.isActive, true)));

    const [session] = await db.insert(gameSessions).values({
      userId,
      currentPhase: 1,
      score: 0,
      completedCaseIds: [],
      isActive: true,
    }).returning();
    return session;
  }

  async getSession(id: number): Promise<GameSession | undefined> {
    const [session] = await db.select().from(gameSessions).where(eq(gameSessions.id, id));
    return session;
  }

  async getActiveSession(userId: string): Promise<GameSession | undefined> {
    const [session] = await db.select().from(gameSessions)
      .where(and(eq(gameSessions.userId, userId), eq(gameSessions.isActive, true)))
      .orderBy(asc(gameSessions.startTime)); // Should be only one
    return session;
  }

  async updateSession(id: number, updates: Partial<GameSession>): Promise<GameSession> {
    const [session] = await db.update(gameSessions)
      .set(updates)
      .where(eq(gameSessions.id, id))
      .returning();
    return session;
  }

  async updateUserScore(userId: string, scoreDelta: number): Promise<User> {
    const [user] = await db.select().from(users).where(eq(users.id, userId));
    if (!user) throw new Error("User not found");

    const [updatedUser] = await db.update(users)
      .set({ 
        totalScore: (user.totalScore || 0) + scoreDelta,
        gamesPlayed: (user.gamesPlayed || 0) + 1 
      })
      .where(eq(users.id, userId))
      .returning();
    return updatedUser;
  }
}

export const storage = new DatabaseStorage();
