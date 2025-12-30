import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, registerAuthRoutes } from "./replit_integrations/auth";
import { api } from "@shared/routes";
import { z } from "zod";
import fs from "fs";
import path from "path";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Setup Auth
  await setupAuth(app);
  registerAuthRoutes(app);

  // Seed Data
  try {
    const casesPath = path.join(process.cwd(), "docs", "cases.json");
    if (fs.existsSync(casesPath)) {
      const casesData = JSON.parse(fs.readFileSync(casesPath, "utf-8"));
      await storage.seedCases(casesData);
    }
  } catch (e) {
    console.error("Failed to seed cases:", e);
  }

  // --- API Routes ---

  // List Cases (for debug or catalog)
  app.get(api.cases.list.path, async (req, res) => {
    const cases = await storage.getCases();
    res.json(cases);
  });

  // Get Next Case
  app.get(api.cases.next.path, async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    const userId = (req.user as any).claims.sub;
    let session = await storage.getActiveSession(userId);
    
    // Auto-create session if none active
    if (!session) {
      session = await storage.createSession(userId);
    }

    const currentPhase = session.currentPhase || 1;
    const completedIds = (session.completedCaseIds as string[]) || [];

    // Get all cases for current phase
    const phaseCases = await storage.getCases(currentPhase);
    const availableCases = phaseCases.filter(c => !completedIds.includes(c.slug));

    if (availableCases.length > 0) {
      // Pick random
      const randomCase = availableCases[Math.floor(Math.random() * availableCases.length)];
      res.json(randomCase);
    } else {
      // Phase complete or game complete
      if (currentPhase < 3) {
        // Advance phase
        await storage.updateSession(session.id, { currentPhase: currentPhase + 1 });
        // Recursively get next case from new phase
        // For simplicity, just return null and frontend handles "Phase Complete, Click Continue" which calls this again
        // Or redirect logic here. Let's return a specific status or just null to indicate "Done with this phase".
        // Actually, let's just do the recursion logic here for smoother UX
        const nextPhaseCases = await storage.getCases(currentPhase + 1);
        if (nextPhaseCases.length > 0) {
           const nextCase = nextPhaseCases[Math.floor(Math.random() * nextPhaseCases.length)];
           res.json(nextCase);
           return;
        }
      }
      // No more cases
      res.json(null);
    }
  });

  // Get Single Case
  app.get(api.cases.get.path, async (req, res) => {
    const id = parseInt(req.params.id);
    const c = await storage.getCase(id);
    if (!c) return res.status(404).json({ message: "Case not found" });
    res.json(c);
  });

  // Start Session
  app.post(api.session.start.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
    const userId = (req.user as any).claims.sub;
    const session = await storage.createSession(userId);
    res.status(201).json(session);
  });

  // Get Current Session
  app.get(api.session.current.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.json(null); // Or 401
    const userId = (req.user as any).claims.sub;
    const session = await storage.getActiveSession(userId);
    res.json(session || null);
  });

  // Evaluate
  app.post(api.game.evaluate.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
    const userId = (req.user as any).claims.sub;
    
    const input = api.game.evaluate.input.parse(req.body);
    const c = await storage.getCase(input.caseId);
    if (!c) return res.status(404).json({ message: "Case not found" });

    // AI Evaluation
    const systemPrompt = `Você é o Dr. AI, um preceptor experiente de medicina de emergência e POCUS.
    Avalie a resposta do aluno com base no gabarito.
    Retorne APENAS um JSON: { "score": 0-100, "feedback_short": "...", "feedback_detailed": "...", "is_correct": boolean }`;

    const userPrompt = `
    CASO: ${c.title} - ${c.description}
    ACHADOS POCUS: ${JSON.stringify(c.findings)}
    
    GABARITO:
    Ação: ${c.correctActionId}
    Diagnóstico: ${c.diagnosis}
    Explicação: ${c.explanation}
    
    ALUNO:
    Ação: ${input.actionId}
    Diagnóstico: ${input.diagnosis}
    Notas: ${input.notes}
    `;

    try {
      const completion = await openai.chat.completions.create({
        model: "gpt-5.1",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt }
        ],
        response_format: { type: "json_object" }
      });

      const result = JSON.parse(completion.choices[0].message.content || "{}");
      
      // Update Session
      const session = await storage.getActiveSession(userId);
      if (session) {
        const completed = (session.completedCaseIds as string[]) || [];
        if (!completed.includes(c.slug)) {
          completed.push(c.slug);
          await storage.updateSession(session.id, {
            completedCaseIds: completed,
            score: (session.score || 0) + (result.score || 0)
          });
          await storage.updateUserScore(userId, result.score || 0);
        }
      }

      res.json({
        score: result.score || 0,
        feedbackShort: result.feedback_short || "Avaliação concluída.",
        feedbackDetailed: result.feedback_detailed || "Sem detalhes.",
        isCorrect: result.is_correct || false
      });

    } catch (e) {
      console.error("AI Error:", e);
      // Fallback if AI fails
      const isCorrectAction = input.actionId === c.correctActionId;
      res.json({
        score: isCorrectAction ? 50 : 0,
        feedbackShort: isCorrectAction ? "Ação correta (IA indisponível)" : "Ação incorreta",
        feedbackDetailed: "Houve um erro ao conectar com o preceptor virtual. Pontuação estimada.",
        isCorrect: isCorrectAction
      });
    }
  });

  return httpServer;
}
