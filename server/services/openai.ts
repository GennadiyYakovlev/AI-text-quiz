import OpenAI from "openai";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "default_key"
});

export async function generateProverbImage(proverb: string): Promise<{ url: string; prompt: string }> {
  try {
    const imagePrompt = `Create a beautiful, artistic visual representation of the proverb "${proverb}". The image should be symbolic, meaningful, and clearly illustrate the concept behind this proverb. Use rich colors and engaging composition suitable for an educational quiz about proverbs. Style: digital art, professional, clean.`;
    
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
    console.error("Error generating proverb image:", error);
    throw new Error(`Failed to generate image for proverb: ${error.message}`);
  }
}

export async function generateProverbExplanation(proverb: string): Promise<string> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are an expert in proverbs and sayings. Provide clear, concise explanations of what proverbs mean and their wisdom."
        },
        {
          role: "user",
          content: `Explain the meaning and wisdom behind the proverb "${proverb}". Keep the explanation educational and engaging for game developers.`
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
  // Simple similarity calculation based on word matching and order
  const normalize = (str: string) => str.toLowerCase().trim().replace(/[^\w\s]/g, '');
  const normalizedUser = normalize(userAnswer);
  const normalizedCorrect = normalize(correctAnswer);
  
  // Exact match
  if (normalizedUser === normalizedCorrect) {
    return 100;
  }
  
  // Split into words
  const userWords = normalizedUser.split(/\s+/);
  const correctWords = normalizedCorrect.split(/\s+/);
  
  // Calculate word overlap
  const userWordSet = new Set(userWords);
  const correctWordSet = new Set(correctWords);
  const intersection = new Set([...userWordSet].filter(x => correctWordSet.has(x)));
  const union = new Set([...userWordSet, ...correctWordSet]);
  
  // Jaccard similarity for word overlap
  const wordSimilarity = intersection.size / union.size;
  
  // Bonus for correct word order (partial sequence matching)
  let sequenceBonus = 0;
  for (let i = 0; i < Math.min(userWords.length, correctWords.length); i++) {
    if (userWords[i] === correctWords[i]) {
      sequenceBonus += 0.1;
    }
  }
  
  // Combine similarities and cap at 100
  const totalSimilarity = Math.min(100, Math.round((wordSimilarity * 80 + sequenceBonus * 20) * 100));
  
  return Math.max(0, totalSimilarity);
}
