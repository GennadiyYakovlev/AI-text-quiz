import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { generateDistortedProverbImage, generateProverbExplanation, calculateSimilarity } from "./services/openai";
import { generateDistortedProverbImageGiga, generateAnswerExplanationGiga } from "./services/gigachat";
import { generateDistortedProverb } from "./services/proverbs";
import { insertQuizSessionSchema, answerQuestionSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Create a new quiz session
  app.post("/api/quiz/start", async (req, res) => {
    try {
      const { totalQuestions = 1 } = req.body;
      const userId = req.body.userId || null; // Optional user association
      
      // Генерируем искаженную пословицу по правилам
      const proverbData = generateDistortedProverb();
      
      const session = await storage.createQuizSession({
        userId,
        currentQuestion: 1,
        totalQuestions,
        currentScore: 0,
        correctAnswers: 0,
        isCompleted: false,
        questions: [proverbData.original] // Сохраняем оригинальную пословицу в сессии
      });

      // Generate first question with distorted proverb
      await generateAndStoreDistortedQuestion(session.id, proverbData, 1);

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
      
      // Calculate points based on similarity (0-100+ points, scaled dynamically)
      let pointsEarned = Math.round(similarityScore);  // Direct mapping: similarity% = points
      
      // Bonus points for excellent answers
      if (similarityScore >= 95) pointsEarned += 10;      // Perfect: 105-110 points
      else if (similarityScore >= 90) pointsEarned += 5;   // Excellent: 95-99 points
      else if (similarityScore >= 80) pointsEarned += 2;   // Very good: 82-89 points
      
      // Minimum threshold - no points for very poor answers
      if (similarityScore < 20) pointsEarned = 0;

      // Try GigaChat first, then OpenAI fallback for explanations
      let explanation = "";
      try {
        explanation = await generateAnswerExplanationGiga(question.originalProverb, question.correctAnswer, userAnswer);
      } catch (error: any) {
        console.log("GigaChat explanation failed, trying OpenAI:", error.message);
        try {
          explanation = await generateProverbExplanation(question.correctAnswer, userAnswer);
        } catch (openaiError: any) {
          console.log("Both AI services failed, using fallback:", openaiError.message);
          explanation = `Правильный ответ: "${question.correctAnswer}". Ваш ответ: "${userAnswer}". Попробуйте снова!`;
        }
      }

      // Update question
      await storage.updateQuizQuestion(questionId, {
        isAnswered: true,
        userAnswer,
        similarityScore,
        pointsEarned,
        explanation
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
        originalProverb: question.originalProverb,
        explanation: explanation,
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

      // For single question quiz, this shouldn't happen since we only have 1 question
      // But if somehow we reach here, generate a new distorted proverb
      const proverbData = generateDistortedProverb();
      await generateAndStoreDistortedQuestion(sessionId, proverbData, nextQuestionNumber);
      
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

  async function generateAndStoreDistortedQuestion(sessionId: string, proverbData: any, questionNumber: number) {
    try {
      // Try GigaChat first, fallback to OpenAI if needed (Step 5 from rules)
      let imageResult;
      try {
        const imageUrl = await generateDistortedProverbImageGiga(proverbData.distorted);
        console.log('GigaChat success! Image URL length:', imageUrl.length);
        imageResult = { url: imageUrl, prompt: proverbData.distorted };
      } catch (error) {
        console.log('GigaChat failed, trying OpenAI fallback');
        imageResult = await generateDistortedProverbImage(proverbData);
      }

      console.log('Storing question with imageUrl:', imageResult.url?.substring(0, 50) + '...');
      
      await storage.createQuizQuestion({
        sessionId,
        questionNumber,
        originalProverb: proverbData.original,
        distortedProverb: proverbData.distorted,
        gamedevPosition: proverbData.gamedevPosition,
        randomObject: proverbData.randomObject,
        imageUrl: imageResult.url,
        imagePrompt: imageResult.prompt,
        correctAnswer: proverbData.distorted, // User should guess the DISTORTED proverb from the image
        explanation: "", // Will be generated when answered
        isAnswered: false,
        userAnswer: null,
        similarityScore: null,
        pointsEarned: 0
      });
      
      console.log('Question stored successfully!');
    } catch (error: any) {
      console.error(`Error generating distorted question:`, error);
      // Store question without image as fallback
      await storage.createQuizQuestion({
        sessionId,
        questionNumber,
        originalProverb: proverbData.original,
        distortedProverb: proverbData.distorted,
        gamedevPosition: proverbData.gamedevPosition,
        randomObject: proverbData.randomObject,
        imageUrl: null,
        imagePrompt: null,
        correctAnswer: proverbData.distorted, // User should guess the DISTORTED proverb
        explanation: `Правильный ответ: ${proverbData.distorted}`,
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
