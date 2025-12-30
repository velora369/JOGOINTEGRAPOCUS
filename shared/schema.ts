import { pgTable, text, serial, integer, boolean, timestamp, jsonb, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { users } from "./models/auth";

// Export everything from auth and chat models
export * from "./models/auth";
export * from "./models/chat";

// === TABLE DEFINITIONS ===

// Cases table
export const cases = pgTable("cases", {
  id: serial("id").primaryKey(),
  slug: text("slug").unique().notNull(), // e.g., 'case_001'
  phase: integer("phase").notNull(), // 1, 2, or 3
  title: text("title").notNull(),
  description: text("description").notNull(),
  correctActionId: text("correct_action_id").notNull(),
  options: jsonb("options").notNull(), // Array of {id, label}
  findings: jsonb("findings").notNull(), // Object mapping action_id -> text description
  diagnosis: text("diagnosis").notNull(),
  conduct: text("conduct").notNull(),
  explanation: text("explanation").notNull(),
});

// Game Sessions
export const gameSessions = pgTable("game_sessions", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id), // Changed to varchar to match users.id from Auth
  startTime: timestamp("start_time").defaultNow(),
  endTime: timestamp("end_time"),
  currentPhase: integer("current_phase").default(1),
  score: integer("score").default(0),
  completedCaseIds: jsonb("completed_case_ids").default([]), // Array of case slugs
  isActive: boolean("is_active").default(true),
});

// === SCHEMAS ===

export const insertCaseSchema = createInsertSchema(cases).omit({ id: true });
export const insertSessionSchema = createInsertSchema(gameSessions).omit({ id: true, startTime: true, endTime: true, score: true, completedCaseIds: true, isActive: true });

// === TYPES ===

export type Case = typeof cases.$inferSelect;
export type InsertCase = z.infer<typeof insertCaseSchema>;

export type GameSession = typeof gameSessions.$inferSelect;
export type InsertSession = z.infer<typeof insertSessionSchema>;

// Aux types for JSON fields
export const CaseOptionSchema = z.object({
  id: z.string(),
  label: z.string(),
});
export type CaseOption = z.infer<typeof CaseOptionSchema>;

export const EvaluateRequestSchema = z.object({
  caseId: z.number(),
  actionId: z.string(),
  diagnosis: z.string(),
  notes: z.string(),
});
export type EvaluateRequest = z.infer<typeof EvaluateRequestSchema>;

export const EvaluateResponseSchema = z.object({
  score: z.number(),
  feedbackShort: z.string(),
  feedbackDetailed: z.string(),
  isCorrect: z.boolean(),
});
export type EvaluateResponse = z.infer<typeof EvaluateResponseSchema>;
