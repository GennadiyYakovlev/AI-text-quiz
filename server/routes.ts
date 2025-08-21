import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { generateProverbImage, generateProverbExplanation, calculateSimilarity } from "./services/openai";
import { getRandomProverbs } from "./services/proverbs";
import { insertQuizSessionSchema, answerQuestionSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Create a new quiz session
  app.post("/api/quiz/start", async (req, res) => {
    try {
      const { totalQuestions = 10 } = req.body;
      const userId = req.body.userId || null; // Optional user association
      
      const proverbs = getRandomProverbs(totalQuestions);
      
      const session = await storage.createQuizSession({
        userId,
        currentQuestion: 1,
        totalQuestions,
        currentScore: 0,
        correctAnswers: 0,
        isCompleted: false,
        questions: proverbs
      });

      // Generate first question
      await generateAndStoreQuestion(session.id, proverbs[0], 1);

      res.json({ sessionId: session.id, session });
    } catch (error: any) {
      console.error("Error starting quiz:", error);
      res.status(500).json({ message: "Failed to start quiz", error: error.message });
    }
  });

  // Get current quiz session
  app.get("/api/quiz/:sessionId", async (req, res) => {
    try {
      const { sessionId } = req.params;
      const session = await storage.getQuizSession(sessionId);
      
      if (!session) {
        return res.status(404).json({ message: "Quiz session not found" });
      }

      const questions = await storage.getQuizQuestions(sessionId);
      const currentQuestion = questions.find(q => q.questionNumber === session.currentQuestion);

      res.json({
        session,
        currentQuestion,
        questions
      });
    } catch (error: any) {
      console.error("Error getting quiz:", error);
      res.status(500).json({ message: "Failed to get quiz", error: error.message });
    }
  });

  // Answer a question
  app.post("/api/quiz/:sessionId/answer/:questionId", async (req, res) => {
    try {
      const { sessionId, questionId } = req.params;
      const { userAnswer } = answerQuestionSchema.parse(req.body);
      
      const session = await storage.getQuizSession(sessionId);
      const question = await storage.getQuizQuestion(questionId);
      
      if (!session || !question) {
        return res.status(404).json({ message: "Session or question not found" });
      }

      if (question.isAnswered) {
        return res.status(400).json({ message: "Question already answered" });
      }

      // Calculate similarity score
      const similarityScore = calculateSimilarity(userAnswer, question.correctAnswer);
      
      // Calculate points based on similarity (0-3 points based on similarity ranges)
      let pointsEarned = 0;
      if (similarityScore >= 90) pointsEarned = 3;        // Excellent
      else if (similarityScore >= 70) pointsEarned = 2;   // Good  
      else if (similarityScore >= 50) pointsEarned = 1;   // Partial
      else pointsEarned = 0;                              // Poor

      // Update question
      await storage.updateQuizQuestion(questionId, {
        isAnswered: true,
        userAnswer,
        similarityScore,
        pointsEarned
      });

      // Update session
      const newScore = session.currentScore + pointsEarned;
      const newCorrectAnswers = session.correctAnswers + (similarityScore >= 70 ? 1 : 0);
      
      await storage.updateQuizSession(sessionId, {
        currentScore: newScore,
        correctAnswers: newCorrectAnswers
      });

      res.json({
        similarityScore,
        correctAnswer: question.correctAnswer,
        explanation: question.explanation,
        pointsEarned,
        newScore,
        userAnswer
      });
    } catch (error: any) {
      console.error("Error answering question:", error);
      res.status(500).json({ message: "Failed to answer question", error: error.message });
    }
  });

  // Move to next question
  app.post("/api/quiz/:sessionId/next", async (req, res) => {
    try {
      const { sessionId } = req.params;
      const session = await storage.getQuizSession(sessionId);
      
      if (!session) {
        return res.status(404).json({ message: "Quiz session not found" });
      }

      const nextQuestionNumber = session.currentQuestion + 1;
      
      if (nextQuestionNumber > session.totalQuestions) {
        // Quiz completed
        await storage.updateQuizSession(sessionId, {
          isCompleted: true
        });
        
        return res.json({
          completed: true,
          finalScore: session.currentScore,
          correctAnswers: session.correctAnswers,
          accuracy: Math.round((session.correctAnswers / session.totalQuestions) * 100)
        });
      }

      // Generate next question
      const proverbs = session.questions as string[];
      const nextProverb = proverbs[nextQuestionNumber - 1];
      
      await generateAndStoreQuestion(sessionId, nextProverb, nextQuestionNumber);
      
      // Update session
      await storage.updateQuizSession(sessionId, {
        currentQuestion: nextQuestionNumber
      });

      const questions = await storage.getQuizQuestions(sessionId);
      const currentQuestion = questions.find(q => q.questionNumber === nextQuestionNumber);

      res.json({
        completed: false,
        currentQuestion,
        session: await storage.getQuizSession(sessionId)
      });
    } catch (error: any) {
      console.error("Error moving to next question:", error);
      res.status(500).json({ message: "Failed to move to next question", error: error.message });
    }
  });

  // Get quiz results
  app.get("/api/quiz/:sessionId/results", async (req, res) => {
    try {
      const { sessionId } = req.params;
      const session = await storage.getQuizSession(sessionId);
      const questions = await storage.getQuizQuestions(sessionId);
      
      if (!session) {
        return res.status(404).json({ message: "Quiz session not found" });
      }

      const results = {
        session,
        questions,
        finalScore: session.currentScore,
        correctAnswers: session.correctAnswers,
        accuracy: Math.round((session.correctAnswers / session.totalQuestions) * 100),
        totalQuestions: session.totalQuestions
      };

      res.json(results);
    } catch (error: any) {
      console.error("Error getting results:", error);
      res.status(500).json({ message: "Failed to get results", error: error.message });
    }
  });

  async function generateAndStoreQuestion(sessionId: string, proverb: string, questionNumber: number) {
    try {
      // Generate image and explanation in parallel
      const [imageResult, explanation] = await Promise.all([
        generateProverbImage(proverb),
        generateProverbExplanation(proverb)
      ]);

      await storage.createQuizQuestion({
        sessionId,
        questionNumber,
        proverb,
        imageUrl: imageResult.url,
        imagePrompt: imageResult.prompt,
        correctAnswer: proverb,
        explanation: explanation,
        isAnswered: false,
        userAnswer: null,
        similarityScore: null,
        pointsEarned: 0
      });
    } catch (error: any) {
      console.error(`Error generating question for ${proverb}:`, error);
      // Store question without image as fallback
      await storage.createQuizQuestion({
        sessionId,
        questionNumber,
        proverb,
        imageUrl: null,
        imagePrompt: null,
        correctAnswer: proverb,
        explanation: `This question represents the proverb: ${proverb}`,
        isAnswered: false,
        userAnswer: null,
        similarityScore: null,
        pointsEarned: 0
      });
    }
  }

  const httpServer = createServer(app);
  return httpServer;
}
