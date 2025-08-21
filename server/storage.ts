import { type User, type InsertUser, type QuizSession, type InsertQuizSession, type QuizQuestion, type InsertQuizQuestion } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserStats(userId: string, totalQuizzes: number, bestScore: number, averageScore: number): Promise<void>;
  
  // Quiz session methods
  createQuizSession(session: InsertQuizSession): Promise<QuizSession>;
  getQuizSession(id: string): Promise<QuizSession | undefined>;
  updateQuizSession(id: string, updates: Partial<QuizSession>): Promise<QuizSession | undefined>;
  
  // Quiz question methods
  createQuizQuestion(question: InsertQuizQuestion): Promise<QuizQuestion>;
  getQuizQuestions(sessionId: string): Promise<QuizQuestion[]>;
  updateQuizQuestion(id: string, updates: Partial<QuizQuestion>): Promise<QuizQuestion | undefined>;
  getQuizQuestion(id: string): Promise<QuizQuestion | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private quizSessions: Map<string, QuizSession>;
  private quizQuestions: Map<string, QuizQuestion>;

  constructor() {
    this.users = new Map();
    this.quizSessions = new Map();
    this.quizQuestions = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id, 
      totalQuizzes: 0, 
      bestScore: 0, 
      averageScore: 0 
    };
    this.users.set(id, user);
    return user;
  }

  async updateUserStats(userId: string, totalQuizzes: number, bestScore: number, averageScore: number): Promise<void> {
    const user = this.users.get(userId);
    if (user) {
      const updatedUser = { ...user, totalQuizzes, bestScore, averageScore };
      this.users.set(userId, updatedUser);
    }
  }

  async createQuizSession(insertSession: InsertQuizSession): Promise<QuizSession> {
    const id = randomUUID();
    const session: QuizSession = {
      ...insertSession,
      id,
      userId: insertSession.userId || null,
      currentQuestion: insertSession.currentQuestion || 1,
      totalQuestions: insertSession.totalQuestions || 1,
      currentScore: insertSession.currentScore || 0,
      correctAnswers: insertSession.correctAnswers || 0,
      isCompleted: insertSession.isCompleted || false,
      createdAt: new Date(),
    };
    this.quizSessions.set(id, session);
    return session;
  }

  async getQuizSession(id: string): Promise<QuizSession | undefined> {
    return this.quizSessions.get(id);
  }

  async updateQuizSession(id: string, updates: Partial<QuizSession>): Promise<QuizSession | undefined> {
    const session = this.quizSessions.get(id);
    if (session) {
      const updatedSession = { ...session, ...updates };
      this.quizSessions.set(id, updatedSession);
      return updatedSession;
    }
    return undefined;
  }

  async createQuizQuestion(insertQuestion: InsertQuizQuestion): Promise<QuizQuestion> {
    const id = randomUUID();
    const question: QuizQuestion = { 
      ...insertQuestion, 
      id,
      imageUrl: insertQuestion.imageUrl || null,
      imagePrompt: insertQuestion.imagePrompt || null,
      userAnswer: insertQuestion.userAnswer || null,
      similarityScore: insertQuestion.similarityScore || null,
      isAnswered: insertQuestion.isAnswered || false,
      pointsEarned: insertQuestion.pointsEarned || 0
    };
    this.quizQuestions.set(id, question);
    return question;
  }

  async getQuizQuestions(sessionId: string): Promise<QuizQuestion[]> {
    return Array.from(this.quizQuestions.values()).filter(
      (question) => question.sessionId === sessionId,
    );
  }

  async updateQuizQuestion(id: string, updates: Partial<QuizQuestion>): Promise<QuizQuestion | undefined> {
    const question = this.quizQuestions.get(id);
    if (question) {
      const updatedQuestion = { ...question, ...updates };
      this.quizQuestions.set(id, updatedQuestion);
      return updatedQuestion;
    }
    return undefined;
  }

  async getQuizQuestion(id: string): Promise<QuizQuestion | undefined> {
    return this.quizQuestions.get(id);
  }
}

export const storage = new MemStorage();
