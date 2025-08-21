import OpenAI from "openai";
import { type ProverbData } from "./proverbs.js";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "default_key"
});

export async function generateDistortedProverbImage(proverbData: ProverbData): Promise<{ url: string; prompt: string }> {
  try {
    // Генерируем изображение на основе искаженной пословицы (Шаг 5 из правил)
    const imagePrompt = `Создай художественную визуализацию фразы "${proverbData.distorted}". Изображение должно буквально отображать элементы из этой искаженной фразы: ${proverbData.gamedevPosition} и ${proverbData.randomObject}. Стиль: цифровое искусство, красочное, для образовательной викторины. Изображение должно показывать именно то, что говорится в искаженной фразе, а не смысл оригинальной пословицы.`;
    
    const response = await openai.images.generate({
      model: "dall-e-3",
      prompt: imagePrompt,
      n: 1,
      size: "1024x1024",
      quality: "standard",
    });

    return { 
      url: response.data?.[0]?.url || '',
      prompt: imagePrompt
    };
  } catch (error: any) {
    console.error("Error generating distorted proverb image:", error);
    throw new Error(`Failed to generate image for distorted proverb: ${error.message}`);
  }
}

export async function generateProverbExplanation(originalProverb: string, userAnswer: string): Promise<string> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "Ты эксперт по русским пословицам и поговоркам. Объясняй их смысл понятно и интересно для разработчиков игр."
        },
        {
          role: "user",
          content: `Пользователь попытался угадать пословицу "${originalProverb}" и ответил: "${userAnswer}". Объясни смысл оригинальной пословицы и почему ответ пользователя близок или далек от правильного. Ответ дай на русском языке.`
        }
      ],
    });

    return response.choices[0].message.content!;
  } catch (error: any) {
    console.error("Error generating proverb explanation:", error);
    throw new Error(`Failed to generate explanation: ${error.message}`);
  }
}

export function calculateSimilarity(userAnswer: string, correctAnswer: string): number {
  // Normalize both strings - remove punctuation, convert to lowercase, trim whitespace
  // Use Unicode-aware regex to preserve Cyrillic characters
  const normalize = (str: string) => str.toLowerCase().trim().replace(/[^\u0400-\u04FF\w\s]/g, '').replace(/\s+/g, ' ');
  const normalizedUser = normalize(userAnswer);
  const normalizedCorrect = normalize(correctAnswer);
  
  // console.log("=== SIMILARITY DEBUG ===");
  // console.log("User answer (normalized):", normalizedUser);
  // console.log("Correct answer (normalized):", normalizedCorrect);
  
  // Check for empty answers
  if (!normalizedUser || !normalizedCorrect) {
    return 0;
  }
  
  // Exact match
  if (normalizedUser === normalizedCorrect) {
    return 100;
  }
  
  // Split into words and filter out empty strings
  const userWords = normalizedUser.split(/\s+/).filter(word => word.length > 0);
  const correctWords = normalizedCorrect.split(/\s+/).filter(word => word.length > 0);
  
  // console.log("User words:", userWords, "length:", userWords.length);
  // console.log("Correct words:", correctWords, "length:", correctWords.length);
  
  // If no words, return 0
  if (userWords.length === 0 || correctWords.length === 0) {
    return 0;
  }
  
  // Calculate word overlap using Jaccard similarity
  const userWordSet = new Set(userWords);
  const correctWordSet = new Set(correctWords);
  const intersection = new Set(Array.from(userWordSet).filter(x => correctWordSet.has(x)));
  const union = new Set([...Array.from(userWordSet), ...Array.from(correctWordSet)]);
  
  const wordSimilarity = intersection.size / union.size;
  
  // Length similarity penalty - penalize for missing or extra words
  const lengthRatio = Math.min(userWords.length, correctWords.length) / Math.max(userWords.length, correctWords.length);
  
  // console.log("Word similarity (Jaccard):", wordSimilarity);
  // console.log("Length ratio:", lengthRatio);
  // console.log("Intersection size:", intersection.size);
  // console.log("Union size:", union.size);
  
  // Sequence bonus for correct word order
  let sequenceBonus = 0;
  const minLength = Math.min(userWords.length, correctWords.length);
  for (let i = 0; i < minLength; i++) {
    if (userWords[i] === correctWords[i]) {
      sequenceBonus += 1 / correctWords.length; // Normalize by correct answer length
    }
  }
  
  // Very strict formula with harsh penalties for incomplete answers
  let totalSimilarity = Math.round((wordSimilarity * 0.4 + lengthRatio * 0.5 + sequenceBonus * 0.1) * 100);
  
  // console.log("Base similarity before penalties:", totalSimilarity);
  
  // Harsh penalty for missing words - each missing word reduces score significantly
  const missingWords = correctWords.length - userWords.length;
  if (missingWords > 0) {
    const missingPenalty = (missingWords / correctWords.length) * 50; // Up to 50% penalty
    totalSimilarity = Math.round(totalSimilarity * (1 - missingPenalty / 100));
    // console.log("After missing words penalty:", totalSimilarity, "missing:", missingWords);
  }
  
  // Additional penalty for incomplete answers 
  if (userWords.length < correctWords.length) {
    const incompletePenalty = 1 - (userWords.length / correctWords.length);
    totalSimilarity = Math.round(totalSimilarity * (1 - incompletePenalty * 0.4)); // Up to 40% additional penalty
    // console.log("After incomplete penalty:", totalSimilarity);
  }
  
  // Very strict: Reserve 100% ONLY for exact matches
  if (userWords.length === correctWords.length && wordSimilarity === 1.0 && sequenceBonus === 1.0) {
    totalSimilarity = 100;
    // console.log("Perfect match detected: 100%");
  } else if (totalSimilarity >= 90) {
    // Cap anything above 90% to maximum 85% if not perfect
    totalSimilarity = Math.min(85, totalSimilarity);
    // console.log("Capped high score to:", totalSimilarity);
  }
  
  // console.log("Final similarity:", totalSimilarity);
  // console.log("=== END DEBUG ===");
  
  return Math.max(0, Math.min(100, totalSimilarity));
}
