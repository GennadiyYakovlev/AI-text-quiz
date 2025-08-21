import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  totalQuizzes: integer("total_quizzes").notNull().default(0),
  bestScore: integer("best_score").notNull().default(0),
  averageScore: integer("average_score").notNull().default(0),
});

export const quizSessions = pgTable("quiz_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id"),
  currentQuestion: integer("current_question").notNull().default(1),
  totalQuestions: integer("total_questions").notNull().default(10),
  currentScore: integer("current_score").notNull().default(0),
  correctAnswers: integer("correct_answers").notNull().default(0),
  isCompleted: boolean("is_completed").notNull().default(false),
  questions: jsonb("questions").notNull(),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const quizQuestions = pgTable("quiz_questions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: varchar("session_id").notNull(),
  questionNumber: integer("question_number").notNull(),
  originalProverb: text("original_proverb").notNull(), // Оригинальная пословица
  distortedProverb: text("distorted_proverb").notNull(), // Искаженная пословица для изображения
  gamedevPosition: text("gamedev_position").notNull(), // Должность из геймдева
  randomObject: text("random_object").notNull(), // Случайный предмет
  imageUrl: text("image_url"),
  imagePrompt: text("image_prompt"),
  correctAnswer: text("correct_answer").notNull(),
  explanation: text("explanation").notNull(),
  isAnswered: boolean("is_answered").notNull().default(false),
  userAnswer: text("user_answer"),
  similarityScore: integer("similarity_score"), // 0-100 percentage
  pointsEarned: integer("points_earned").notNull().default(0),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertQuizSessionSchema = createInsertSchema(quizSessions).omit({
  id: true,
  createdAt: true,
});

export const insertQuizQuestionSchema = createInsertSchema(quizQuestions).omit({
  id: true,
});

export const answerQuestionSchema = z.object({
  userAnswer: z.string().min(1, "Please enter your answer"),
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type QuizSession = typeof quizSessions.$inferSelect;
export type InsertQuizSession = z.infer<typeof insertQuizSessionSchema>;
export type QuizQuestion = typeof quizQuestions.$inferSelect;
export type InsertQuizQuestion = z.infer<typeof insertQuizQuestionSchema>;
export type AnswerQuestion = z.infer<typeof answerQuestionSchema>;
